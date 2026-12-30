import { test } from "node:test"
import assert from "node:assert/strict"
import { hitAt } from "../lib/board-geometry.ts"
import { soloPreset } from "../lib/game/lineup.ts"
import { aimPoint, currentVisit, initialAim, initialPractice, moveAim, practiceReducer, practiceStats } from "../lib/game/practice.ts"

const treble = { type: "throw", x: 0, y: -103 } as const
const bull = { type: "throw", x: 0, y: 0 } as const

test("the opening animation never scores, visits roll over on dart four, undo restores all three", () => {
  let s = initialPractice
  assert.deepEqual(currentVisit(s.throws.free), [])
  for (let i = 0; i < 3; i++) s = practiceReducer(s, treble)
  s = practiceReducer(s, bull)
  assert.deepEqual(
    currentVisit(s.throws.free).map((d) => d.hit.label),
    ["Bull"],
  )
  assert.deepEqual(practiceStats(s.throws.free, "free"), { totals: [180], best: 180, average: 180, hits: 0 })
  s = practiceReducer(s, { type: "undo" })
  assert.equal(currentVisit(s.throws.free).length, 3)
  s = practiceReducer(s, { type: "undo" })
  assert.equal(practiceStats(s.throws.free, "free").average, null)
  assert.equal(practiceReducer(s, { type: "throw", x: 300, y: 0 }), s)
})

test("target drills keep distinct visits, count misses and clear independently", () => {
  let s = practiceReducer(initialPractice, treble)
  s = practiceReducer(s, { type: "choose", drill: "bull" })
  for (const y of [0, 10, 205]) s = practiceReducer(s, { type: "throw", x: 0, y })
  assert.deepEqual(practiceStats(s.throws.bull, "bull"), { totals: [75], best: 75, average: 75, hits: 1 })
  s = practiceReducer(s, { type: "clear" })
  assert.equal(s.throws.bull.length, 0)
  assert.equal(s.throws.free.length, 1)
  assert.equal(initialPractice.throws.free.length, 0)
})

test("keyboard reaches every scoring bed and wraps at the 20", () => {
  let aim = initialAim
  assert.equal(hitAt(...aimPoint(aim)).label, "T20")
  for (let i = 0; i < 4; i++) aim = moveAim(aim, "ArrowDown")
  const labels = new Set()
  for (let i = 0; i < 7; i++) {
    for (let n = 0; n < 20; n++) {
      labels.add(hitAt(...aimPoint(aim)).label)
      aim = moveAim(aim, "ArrowLeft")
    }
    assert.equal(aim.sector, 0)
    aim = moveAim(aim, "ArrowUp")
  }
  assert.equal(labels.size, 63)
})

test("training always supplies exactly one seat, even with no local player record", () => {
  const session = { pubkey: "a".repeat(64) }
  assert.deepEqual(soloPreset(null).players, [{ name: "" }])
  assert.deepEqual(soloPreset({ session, player: null, name: "Mia" }).players, [{ name: "Mia", pubkey: session.pubkey }])
  assert.equal(soloPreset({ session, player: null, name: null }).players[0].name, "aaaaaaaa")
  assert.equal(soloPreset({ session, player: { name: "Leo" }, name: "Leon" }).players[0].name, "Leo")
})
