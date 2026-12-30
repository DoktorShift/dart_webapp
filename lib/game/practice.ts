import { BOARD_NUMBERS, RADIUS, hitAt, polar, type Hit } from "../board-geometry.ts"

export const DRILLS = ["free", "double", "triple", "bull"] as const
export type Drill = (typeof DRILLS)[number]
export interface PracticeDart {
  id: number
  x: number
  y: number
  hit: Hit
}

// A warm-up stays in memory. It never writes to the match log or the player's stats.
export interface PracticeState {
  drill: Drill
  nextId: number
  throws: Record<Drill, PracticeDart[]>
}

export const initialPractice: PracticeState = {
  drill: "free",
  nextId: 1,
  throws: { free: [], double: [], triple: [], bull: [] },
}

type Action = { type: "choose"; drill: Drill } | { type: "throw"; x: number; y: number } | { type: "undo" | "clear" }

export function practiceReducer(state: PracticeState, action: Action): PracticeState {
  if (action.type === "choose") return { ...state, drill: action.drill }
  const darts = state.throws[state.drill]
  let nextId = state.nextId
  let next: PracticeDart[]
  if (action.type === "throw") {
    const { x, y } = action
    if (!(Math.hypot(x, y) <= RADIUS.rim)) return state
    next = [...darts, { id: nextId++, x, y, hit: hitAt(x, y) }]
  } else {
    next = action.type === "undo" ? darts.slice(0, -1) : []
  }
  return { ...state, nextId, throws: { ...state.throws, [state.drill]: next } }
}

export function currentVisit(darts: PracticeDart[]) {
  // Keep the third dart on the board until the first throw of the next visit.
  return darts.length ? darts.slice(-(((darts.length - 1) % 3) + 1)) : []
}

export function practiceStats(darts: PracticeDart[], drill: Drill) {
  const totals: number[] = []
  let points = 0
  let hits = 0
  let best = 0
  for (const [i, { hit }] of darts.entries()) {
    if (hit.ring === drill) hits++
    points += hit.score
    if (i % 3 === 2) {
      totals.push(points)
      best = Math.max(best, points)
      points = 0
    }
  }
  const average = totals.length ? totals.reduce((sum, score) => sum + score, 0) / totals.length : null
  return { totals, average, best: totals.length ? best : null, hits }
}

// Arrow keys move the aim between real beds. The board remains operable
// without asking someone to hit a narrow double ring with their finger.
const rings = [
  0,
  (RADIUS.bull + RADIUS.outerBull) / 2,
  (RADIUS.outerBull + RADIUS.trebleInner) / 2,
  (RADIUS.trebleInner + RADIUS.trebleOuter) / 2,
  (RADIUS.trebleOuter + RADIUS.doubleInner) / 2,
  (RADIUS.doubleInner + RADIUS.doubleOuter) / 2,
  RADIUS.numbers,
]
export type Aim = { sector: number; ring: number }
export const initialAim: Aim = { sector: 0, ring: 3 }

export function moveAim(aim: Aim, key: string): Aim {
  const n = BOARD_NUMBERS.length
  switch (key) {
    case "ArrowLeft":
      return { ...aim, sector: (aim.sector + n - 1) % n }
    case "ArrowRight":
      return { ...aim, sector: (aim.sector + 1) % n }
    case "ArrowUp":
      return { ...aim, ring: Math.min(rings.length - 1, aim.ring + 1) }
    case "ArrowDown":
      return { ...aim, ring: Math.max(0, aim.ring - 1) }
    default:
      return aim
  }
}

export const aimPoint = ({ sector, ring }: Aim) => polar(rings[ring], (sector * 360) / BOARD_NUMBERS.length)
