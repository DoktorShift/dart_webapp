import { test } from "node:test"
import assert from "node:assert/strict"
import { hitAt } from "../lib/board-geometry.ts"
import { broadcastPoint } from "../lib/game/broadcast.ts"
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
