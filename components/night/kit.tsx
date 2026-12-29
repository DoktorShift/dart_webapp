import Image from "next/image"
import { Users, Shirt, Trophy } from "lucide-react"
import { cn } from "@/lib/utils"
import { GAME_TYPES } from "@/lib/game/rules"
import type { GameType } from "@/lib/game/types"
import type { Messages } from "@/lib/i18n"
import x01 from "./art/counter.webp"
import cricket from "./art/chalk.webp"
import clock from "./art/dial.webp"
import board from "./art/angle.webp"
import friends from "./art/jersey.webp"
import green from "./art/jgreen.webp"
import purple from "./art/jpurple.webp"
import clubs from "./art/crest.webp"
import tournaments from "./art/cup.webp"
import watch from "./art/casticon.webp"
import move from "./art/moveicon.webp"
import flights from "./art/flights.webp"

const art = { x01, cricket, clock, board, friends, green, purple, clubs, tournaments, watch, move, flights }
export type Emblem = keyof typeof art

export function Emblem({ name, className }: { name: Emblem; className?: string }) {
  return <Image alt="" draggable={false} src={art[name]} priority={name === "board"} className={cn("object-contain", className)} />
}

export function ShirtMark({ name, className }: { name: string; className?: string }) {
  const clean = name.trim().normalize("NFC").toLowerCase()
  const color = Array.from(clean).reduce((v, c) => (v * 31 + c.codePointAt(0)!) % 6, 0)
  return (
    <span aria-hidden className={cn("night-shirt", className)} data-color={color}>
      <Emblem name={color === 1 ? "green" : color === 2 ? "purple" : "friends"} />
      <span>{Array.from(clean)[0]?.toUpperCase()}</span>
    </span>
  )
}

export function Dart({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M3 29 10 20 12 22Z M10 19 17 12 20 15 13 22Z M18 14 26 6 M22 10 22.5 5 29 2 28 9 23 11Z" />
    </svg>
  )
}

export function Brand() {
  return (
    <span className="night-brand">
      <Dart className="size-8" />
      Blue<span>Line</span>
      <small>Darts</small>
    </span>
  )
}

export function Bull({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 5a12 12 0 1 0 8 8M16 10a7 7 0 1 0 5 5M14 17 28 3M23 8V5L29 1 28 7 24 9Z" />
      <circle cx="14" cy="17" r="1.5" />
    </svg>
  )
}

export const tabSymbols = { play: Bull, friends: Users, leaderboard: Trophy, profile: Shirt }

export function ModePicker({ t, value, onSelect }: { t: Messages; value?: GameType; onSelect: (type: GameType) => void }) {
  return (
    <div className="night-pick">
      {GAME_TYPES.map((type) => (
        <button key={type} type="button" aria-pressed={value === undefined ? undefined : value === type} onClick={() => onSelect(type)}>
          <Emblem name={type} />
          <strong>{t.families[type].name}</strong>
          {!value && <small>{t.families[type].short}</small>}
        </button>
      ))}
    </div>
  )
}
