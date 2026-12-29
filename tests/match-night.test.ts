import { test } from "node:test"
import assert from "node:assert/strict"
import { hitAt } from "../lib/board-geometry.ts"
import { config, dart } from "./helpers.ts"
import { replay } from "../lib/game/engine.ts"
import { offerPlayer, resolveLineup } from "../lib/game/lineup.ts"
import { newPlayerRecord } from "../lib/storage/players.ts"
import { broadcastPoint, broadcastVisit } from "../lib/game/broadcast.ts"
import { initialNavState, makeEntry, navReducer } from "../lib/shell/nav.ts"
import { tabOn } from "../lib/shell/features.ts"

test("all three reconstructed throws land on the recorded bed, including both bulls", () => {
  for (const segment of [...Array.from({ length: 20 }, (_, i) => i + 1), 25]) {
    for (const multiplier of [1, 2, 3] as const) {
      if (segment === 25 && multiplier === 3) continue
      for (let i = 0; i < 3; i++) {
        const point = broadcastPoint({ segment, multiplier }, i)
        assert.ok(point)
        const hit = hitAt((point.left - 50) * 4.915, (point.top - 50) * 4.915)
        assert.equal(hit.score, segment * multiplier)
        assert.equal(hit.number, segment === 25 ? null : segment)
      }
    }
  }
  assert.equal(broadcastPoint({ segment: 0, multiplier: 1 }, 0), null)
})

test("Players sections retain independent histories on navigation and deep links", () => {
  let state = initialNavState("friends")
  state = navReducer(state, { type: "push", entry: makeEntry("profile.public") })
  state = navReducer(state, { type: "push", tab: "clubs", entry: makeEntry("club.invite") })
  state = navReducer(state, { type: "push", tab: "tournaments", entry: makeEntry("tournament.view") })
  state = navReducer(state, { type: "select", tab: "friends" })
  assert.equal(state.stacks.friends[0].screen, "profile.public")
  state = navReducer(state, { type: "select", tab: "friends" })
  assert.equal(state.stacks.friends.length, 0)
  assert.equal(state.stacks.clubs.length, 1)
  assert.equal(state.stacks.tournaments.length, 1)
  assert.equal(tabOn("friends", "profile,sync,devices"), false)
  assert.equal(tabOn("friends", "profile,friends"), false)
  assert.equal(tabOn("friends", "profile,sync,friends"), true)
})

test("a profile can join a namesake, even before the directory has loaded", () => {
  const first = { key: "first", name: "Mia", from: "local" }
  const offer = { key: "new", name: "mia", pubkey: "a".repeat(64) }
  const seats = offerPlayer([first], offer)
  assert.equal(seats.length, 2)
  assert.equal(seats[1].name, "mia aaaaaaaa")
  assert.equal(seats[1].pubkey, offer.pubkey)
  const record = { ...newPlayerRecord("Mia", new Date().toISOString(), "local"), pubkey: offer.pubkey }
  const resolved = resolveLineup(seats, [record])
  assert.deepEqual(resolved, [{ key: "first", name: "Mia", pubkey: offer.pubkey }])
  assert.equal(offerPlayer(resolved, offer), resolved)
})

test("a profile without a display name fills a guest seat, never displacing a full lineup", () => {
  const full = Array.from({ length: 6 }, (_, index) => ({ key: String(index), name: "Guest " + index }))
  const offer = { key: "new", name: "", pubkey: "b".repeat(64) }
  assert.equal(offerPlayer(full, offer), full)
  const players = offerPlayer([...full.slice(0, 5), { key: "6", name: "Spieler 6" }], offer)
  assert.equal(players.length, 6)
  assert.equal(players[5].name, "bbbbbbbb")
  assert.equal(players[5].pubkey, offer.pubkey)
})

test("live board keeps the right thrower and clears markers for totals and leg changes", () => {
  const throws = [dart(20, 3), dart(20), dart(19)]
  const completed = broadcastVisit(replay(config(), throws))
  assert.equal(completed.previous?.player, 0)
  assert.equal(completed.points.length, 3)
  const next = broadcastVisit(replay(config(), [...throws, dart(3)]))
  assert.equal(next.previous, undefined)
  assert.equal(next.points.length, 1)
  const total = broadcastVisit(replay(config(), [...throws, { kind: "visit", total: 140, darts: 3 }]))
  assert.equal(total.previous?.total, 140)
  assert.deepEqual(total.points, [])
  assert.equal(total.focus, undefined)
  const nextLeg = broadcastVisit(replay(config({ startScore: 40, legsToWin: 2 }), [dart(20, 2)]))
  assert.deepEqual(nextLeg.darts, [])
  assert.equal(nextLeg.previous, undefined)
})
