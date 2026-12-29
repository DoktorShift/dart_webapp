import { BOARD_NUMBERS, RADIUS, polar } from "../board-geometry.ts"
import type { Dart } from "./types.ts"

// Score data identifies a bed, never a camera coordinate. Place a marker in
// that bed, spreading doubles and trebles slightly so repeated hits are visible.
// The orthographic Blender scene spans 9.83 units at 50 mm per unit.
export function broadcastPoint({ segment, multiplier }: Dart, index: number) {
  const sector = BOARD_NUMBERS.indexOf(segment)
  if (segment !== 25 && sector < 0) return null
  const bull = segment === 25
  const radius = bull
    ? multiplier === 2 ? RADIUS.bull / 2 : (RADIUS.bull + RADIUS.outerBull) / 2
    : multiplier === 3 ? (RADIUS.trebleInner + RADIUS.trebleOuter) / 2
    : multiplier === 2 ? (RADIUS.doubleInner + RADIUS.doubleOuter) / 2
    : (RADIUS.trebleOuter + RADIUS.doubleInner) / 2
  const [x, y] = polar(radius, bull ? index * 120 : sector * 18 + [0, -5, 5][index])
  return { left: 50 + x / 4.915, top: 50 + y / 4.915 }
}
