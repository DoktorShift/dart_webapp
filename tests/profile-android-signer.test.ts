import { before, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { EventEmitter, once } from "node:events"
import { resetStorage } from "./storage-helpers.ts"
import { loadCore, type Core } from "../lib/nostr/core.ts"
import { androidSigner, completeAnswer, preparePublicKeyRequest } from "../lib/profile/android-signer.ts"
import { dbKeys } from "../lib/storage/db.ts"

// The Android signer path (NIP-55 from a web page): every request is stored before the page is
// left, its answer comes back as /#signer-return=<id>.<result> and is matched to it, once. A
// signature asked for in one page reaches it through the database, wherever the answer arrived.

let core: Core
let secret: Uint8Array
let pubkey: string
// Wait for the actual navigation. Under load, the async database write and
// dynamic import can take longer than a fixed delay.
const navigation = new EventEmitter()
const nextUrl = async (): Promise<string> => {
  const [url] = await once(navigation, "open", { signal: AbortSignal.timeout(5000) })
  return url
}

before(async () => {
  core = await loadCore()
  secret = core.generateSecretKey()
  pubkey = core.getPublicKey(secret)
  Object.assign(globalThis.window, { location: { origin: "https://blueline.example", assign: (url: string) => navigation.emit("open", url) } })
})
beforeEach(async () => {
  await resetStorage()
})

// The request id and callback the signer app would read from the link.
function request(url: string) {
  const callback = decodeURIComponent(/callbackUrl=([^&]+)/.exec(url)![1])
  const id = /=([0-9a-f]{32})\.$/.exec(callback)![1]
  return { id, callback }
}

// The link payload (lib/shell/links.ts) after the signer app opened the callback with its result
// appended: everything after "#signer-return=".
const answer = (id: string, result: string) => `${id}.${result}`

test("sign-in: the key comes back once, and only to the request that asked for it", async () => {
  const url = await preparePublicKeyRequest()
  assert.match(url, /^nostrsigner:\?type=get_public_key/)
  const { id, callback } = request(url)
  assert.equal(callback, `https://blueline.example/#signer-return=${id}.`, "the answer stays in the fragment, the id in front of it")
  assert.deepEqual(await dbKeys("pending"), [`signer:${id}`])
  assert.deepEqual(await completeAnswer(answer(id, core.nip19.npubEncode(pubkey))), { type: "pubkey", pubkey })
  assert.deepEqual(await dbKeys("pending"), [])
  // The same link again (browser history) and an unknown request change nothing.
  assert.equal(await completeAnswer(answer(id, pubkey)), null)
  assert.equal(await completeAnswer(answer("0".repeat(32), pubkey)), null)
  assert.equal(await completeAnswer("garbage"), null)
})

test("signing: the page that asked gets the checked event from the answer", async () => {
  const signer = await androidSigner(pubkey)
  assert.equal(signer.nip44, undefined, "never decryption through the page address")
  const template = { kind: 0, tags: [], content: '{"name":"Lena"}', created_at: 1_790_000_000 }
  const opening = nextUrl()
  const signing = signer.signEvent(template)
  const url = await opening
  assert.match(url, /^nostrsigner:/)
  const { id } = request(url)
  const signed = core.finalizeEvent({ ...template }, secret)
  const result = await completeAnswer(answer(id, signed.sig))
  assert.equal(result?.type, "signed")
  assert.equal(result?.type === "signed" && result.awaited, true)
  const event = await signing
  assert.equal(event.id, signed.id)
  assert.equal(event.pubkey, pubkey)
  assert.deepEqual(await dbKeys("pending"), [], "the request is gone once taken")
})

test("a refusal or a signature for something else never counts as signed", async () => {
  const signer = await androidSigner(pubkey)
  const template = { kind: 0, tags: [], content: "{}", created_at: 1_790_000_000 }
  const first = nextUrl()
  const refused = signer.signEvent(template)
  assert.deepEqual(await completeAnswer(answer(request(await first).id, "")), { type: "refused" })
  await assert.rejects(refused, { name: "SignerError", code: "rejected" })

  const second = nextUrl()
  const changed = signer.signEvent(template)
  const other = core.finalizeEvent({ ...template, content: '{"name":"Mallory"}' }, secret)
  assert.equal(await completeAnswer(answer(request(await second).id, other.sig)), null)
  await assert.rejects(changed, { name: "SignerError", code: "mismatch" })
  assert.deepEqual(await dbKeys("pending"), [], "a wrong answer ends the request")
})
