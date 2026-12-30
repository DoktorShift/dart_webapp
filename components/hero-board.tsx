"use client"

import { memo, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react"
import { Maximize2 } from "lucide-react"
import { usePractice } from "@/components/practice/session"
import { aimPoint, currentVisit, initialAim, moveAim, type Aim, type Drill, type PracticeDart } from "@/lib/game/practice"
import { motion, useAnimationControls, useReducedMotion } from "framer-motion"
import { Dartboard } from "@/components/dartboard"
import { useT } from "@/components/i18n-provider"
import { BOARD_EXTENT, RADIUS, hitAt, type Hit } from "@/lib/board-geometry"
import type { Messages } from "@/lib/i18n"
import { cn } from "@/lib/utils"

// Dart artwork: tip at the origin, pointing up-left into the board.
// Keep TIP_* in sync with the viewBox so the tip lands exactly on the target.
const DART_VIEWBOX = { x: -4, y: -4, w: 104, h: 96 }
const TIP_X = (-DART_VIEWBOX.x / DART_VIEWBOX.w) * 100
const TIP_Y = (-DART_VIEWBOX.y / DART_VIEWBOX.h) * 100

const DART_SILHOUETTE = (
  <>
    <polygon points="0,0 22,-1.8 22,1.8" />
    <rect x="22" y="-4.2" width="32" height="8.4" rx="2.4" />
    <rect x="54" y="-2.3" width="26" height="4.6" />
    <polygon points="74,-0.5 86,-18 114,-16 111,-0.5" />
    <polygon points="74,0.5 88,9 114,8 111,0.5" />
  </>
)

function DartArt({ shadowFilter }: { shadowFilter: string }) {
  return (
    <>
      <g transform="rotate(47)" fill="#000" opacity="0.45" filter={`url(#${shadowFilter})`}>
        {DART_SILHOUETTE}
      </g>
      <g transform="rotate(40)">
        <polygon points="0,0 22,-1.8 22,1.8" fill="#dde2e8" />
        <rect x="22" y="-4.2" width="32" height="8.4" rx="2.4" fill="#5a626d" />
        <g stroke="#2b3139" strokeWidth="1.3">
          {[28, 31.5, 35, 38.5, 42, 45.5].map((x) => (
            <line key={x} x1={x} y1="-3.8" x2={x} y2="3.8" />
          ))}
        </g>
        <rect x="23" y="-3.4" width="30" height="1.6" rx="0.8" fill="#cfd5dd" opacity="0.75" />
        <rect x="54" y="-2.3" width="26" height="4.6" fill="#1c2028" />
        <rect x="55" y="-2.5" width="3.2" height="5" style={{ fill: "hsl(var(--primary))" }} />
        <polygon points="74,0.5 88,9 114,8 111,0.5" style={{ fill: "hsl(var(--primary))" }} />
        <polygon points="74,0.5 88,9 114,8 111,0.5" fill="#000" opacity="0.35" />
        <polygon points="74,-0.5 86,-18 114,-16 111,-0.5" style={{ fill: "hsl(var(--primary))" }} />
        <polygon points="86,-18 114,-16 111,-0.5 106,-0.5 108,-14" fill="#fff" opacity="0.18" />
        <line x1="74" y1="0" x2="112" y2="0" stroke="#0b1220" strokeWidth="1.4" />
      </g>
    </>
  )
}

function Dart({ dart, reduceMotion }: { dart: PracticeDart; reduceMotion: boolean }) {
  const shadowId = useId().replace(/:/g, "")
  const left = ((dart.x + BOARD_EXTENT) / (BOARD_EXTENT * 2)) * 100
  const top = ((dart.y + BOARD_EXTENT) / (BOARD_EXTENT * 2)) * 100

  return (
    <div
      className="pointer-events-none absolute w-[29%]"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        aspectRatio: `${DART_VIEWBOX.w} / ${DART_VIEWBOX.h}`,
        transform: `translate(-${TIP_X}%, -${TIP_Y}%)`,
      }}
    >
      <motion.div
        className="h-full w-full"
        style={{ transformOrigin: `${TIP_X}% ${TIP_Y}%` }}
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: "80%", y: "130%", scale: 1.9 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, y: 0, scale: 1, rotate: [0, 0, -5, 3, -1.2, 0] }}
        transition={
          reduceMotion
            ? { duration: 0.15 }
            : {
                opacity: { duration: 0.1 },
                x: { duration: 0.3, ease: [0.2, 0.8, 0.3, 1] },
                y: { duration: 0.3, ease: [0.2, 0.8, 0.3, 1] },
                scale: { duration: 0.3, ease: [0.2, 0.8, 0.3, 1] },
                rotate: { duration: 0.9, times: [0, 0.33, 0.48, 0.64, 0.8, 1] },
              }
        }
      >
        <svg viewBox={`${DART_VIEWBOX.x} ${DART_VIEWBOX.y} ${DART_VIEWBOX.w} ${DART_VIEWBOX.h}`} className="h-full w-full overflow-visible">
          <defs>
            <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.8" />
            </filter>
          </defs>
          <DartArt shadowFilter={shadowId} />
        </svg>
      </motion.div>
    </div>
  )
}

const spokenLabel = (hit: Hit, t: Messages) => {
  switch (hit.ring) {
    case "bull":
      return t.play.hit.bull
    case "outer-bull":
      return t.play.hit.outerBull
    case "miss":
      return t.play.hit.miss
    case "triple":
      return t.play.hit.triple(hit.number ?? 0, hit.score)
    case "double":
      return t.play.hit.double(hit.number ?? 0, hit.score)
    default:
      return `${hit.score}`
  }
}

// A drag may update on every pointer event. Keep the 80 beds and grain
// filter mounted while only the aiming mark moves.
const PracticeFace = memo(function PracticeFace({ drill }: { drill: Drill }) {
  return <Dartboard className="size-full" highlight={drill === "free" ? undefined : (_, bed) => (bed === drill ? 1 : 0.45)} />
})

const [demoX, demoY] = aimPoint(initialAim)
const opener = { id: 0, x: demoX, y: demoY, hit: hitAt(demoX, demoY) }

function boardPoint(e: MouseEvent<HTMLDivElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  const x = ((e.clientX - box.left) / box.width) * BOARD_EXTENT * 2 - BOARD_EXTENT
  const y = ((e.clientY - box.top) / box.height) * BOARD_EXTENT * 2 - BOARD_EXTENT
  return { x, y }
}

export function HeroBoard({ onExpand }: { onExpand?: () => void }) {
  const t = useT()
  const { drill, darts, dispatch, showOpener } = usePractice()
  const compact = !!onExpand
  const [aim, setAim] = useState<Aim | null>(null)
  const [preview, setPreview] = useState<{ x: number; y: number } | null>(null)
  const pointer = useRef<number | null>(null)
  const controls = useAnimationControls()
  const reduced = useReducedMotion() ?? false
  // Mount the demonstration after hydration so the opening throw flies
  // in once. A real dart immediately takes its place, including during entry.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!compact || !showOpener) return
    const timer = window.setTimeout(() => setReady(true), reduced ? 0 : 450)
    return () => window.clearTimeout(timer)
  }, [compact, reduced, showOpener])

  const visit = currentVisit(darts)
  const total = visit.reduce((sum, dart) => sum + dart.hit.score, 0)
  const last = visit.at(-1)
  const [x, y] = aim ? aimPoint(aim) : [preview?.x ?? 0, preview?.y ?? 0]
  const target = aim || preview ? hitAt(x, y) : null

  function throwAt(x: number, y: number) {
    if (Math.hypot(x, y) > RADIUS.rim) return
    dispatch({ type: "throw", x, y })
    if (!reduced) {
      controls.start({ scale: [1, 0.985, 1], transition: { delay: 0.26, duration: 0.3, times: [0, 0.35, 1] } })
    }
  }

  function handleKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault()
      setAim((current) => moveAim(current ?? initialAim, e.key))
    }
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    if (e.repeat) return
    if (aim) return throwAt(x, y)
    // Keep the original quick keyboard throw around treble 20.
    const angle = (Math.random() - 0.5) * 0.9
    const radius = 60 + Math.random() * 90
    throwAt(radius * Math.sin(angle), -radius * Math.cos(angle))
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    setPreview(null)
    if (e.type === "pointerup") {
      const point = boardPoint(e)
      throwAt(point.x, point.y)
    }
  }

  const hint = useId()
  const label = last ? `${spokenLabel(last.hit, t)}. ${t.play.visitTotal(total)}` : ""

  return (
    <div className="practice-board" data-compact={compact}>
      <div
        aria-label={t.play.practiceBoardLabel}
        aria-describedby={hint}
        role="button"
        tabIndex={0}
        className={cn("practice-face", compact ? "touch-manipulation" : "touch-none")}
        onKeyDown={handleKey}
        onBlur={() => setAim(null)}
        onClick={(e) => {
          // Detailed practice commits on pointer-up. Synthetic clicks from
          // assistive technology still work without a pointer sequence.
          if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return throwAt(...aimPoint(aim ?? initialAim))
          if (!compact) return
          const point = boardPoint(e)
          throwAt(point.x, point.y)
        }}
        onPointerDown={(e) => {
          setAim(null)
          if (compact || !e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer.current = e.pointerId
          setPreview(boardPoint(e))
        }}
        onPointerMove={(e) => {
          if (pointer.current === e.pointerId) setPreview(boardPoint(e))
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerUp={release}
      >
        <motion.div animate={controls} className="pointer-events-none absolute inset-0">
          <PracticeFace drill={drill} />
          {/* The opening T20 teaches the gesture without awarding practice points. */}
          {ready && showOpener && drill === "free" && <Dart dart={opener} reduceMotion={reduced} />}
          {visit.map((dart) => (
            <Dart key={dart.id} dart={dart} reduceMotion={reduced} />
          ))}
        </motion.div>
        {target && Math.hypot(x, y) <= RADIUS.rim && (
          <span
            aria-hidden
            className="practice-aim"
            style={{ left: 50 + (x * 50) / BOARD_EXTENT + "%", top: 50 + (y * 50) / BOARD_EXTENT + "%" }}
          >
            <span>{target.ring === "miss" ? t.common.miss : target.label}</span>
          </span>
        )}
      </div>
      <span className="sr-only" id={hint}>
        {t.warmup.keyboard}
      </span>
      <span role="status" className="sr-only">
        {target && aim ? spokenLabel(target, t) : ""}
      </span>
      <span role="status" className="sr-only">
        {label}
      </span>
      {compact ? (
        <button type="button" className="practice-expand" onClick={onExpand} aria-label={t.warmup.expand}>
          {last ? <VisitScores visit={visit} total={total} /> : t.play.practiceHint}
          <Maximize2 className="size-4 shrink-0" aria-hidden />
        </button>
      ) : (
        <VisitScores visit={visit} total={total} />
      )}
    </div>
  )
}

function VisitScores({ visit, total }: { visit: PracticeDart[]; total: number }) {
  const t = useT()
  return (
    <span className="practice-visit" aria-hidden>
      {[0, 1, 2].map((i) => {
        const hit = visit[i]?.hit
        return (
          <span key={i} data-filled={!!hit}>
            {hit?.ring === "miss" ? t.common.miss : (hit?.label ?? "–")}
          </span>
        )
      })}
      <b>{total}</b>
    </span>
  )
}
