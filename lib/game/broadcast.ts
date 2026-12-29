import { BOARD_NUMBERS, RADIUS, polar } from "../board-geometry.ts"
import type { MatchState } from "./engine.ts"
import type { Dart } from "./types.ts"

// Hold a completed visit until the next player throws, but never carry it
// into the next leg. A total-only visit has no recorded dart locations.
export function broadcastVisit(state: MatchState) {
  const previous = state.visitDarts.length === 0 ? state.legVisits.at(-1) : undefined
  const darts = previous?.darts ?? state.visitDarts
  const points = darts.map(broadcastPoint)
  return { previous, darts, points, focus: points.findLast((point) => point !== null) }
}

const MM_PER_PERCENT = (9.83 * 50) / 100
const OFFSETS = [0, -5, 5]

// Score data identifies a bed, never a camera coordinate. Place a marker in
// that bed, spreading doubles and trebles slightly so repeated hits are visible.
// The orthographic Blender scene spans 9.83 units at 50 mm per unit.
export function broadcastPoint({ segment, multiplier }: Dart, index: number) {
  if (!Number.isInteger(index) || index < 0 || index >= OFFSETS.length || (segment === 25 && multiplier === 3)) return null
  const sector = BOARD_NUMBERS.indexOf(segment)
  if (segment !== 25 && sector < 0) return null
  const bull = segment === 25
  const radius = bull
    ? multiplier === 2
      ? RADIUS.bull / 2
      : (RADIUS.bull + RADIUS.outerBull) / 2
    : multiplier === 3
      ? (RADIUS.trebleInner + RADIUS.trebleOuter) / 2
      : multiplier === 2
        ? (RADIUS.doubleInner + RADIUS.doubleOuter) / 2
        : (RADIUS.trebleOuter + RADIUS.doubleInner) / 2
  const [x, y] = polar(radius, bull ? index * 120 : sector * 18 + OFFSETS[index])
  return { left: 50 + x / MM_PER_PERCENT, top: 50 + y / MM_PER_PERCENT }
}
