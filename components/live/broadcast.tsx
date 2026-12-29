"use client"

import Image from "next/image"
import { useState } from "react"
import { ZoomIn, ZoomOut } from "lucide-react"
import { useT } from "@/components/i18n-provider"
import { ShirtMark, Dart } from "@/components/night/kit"
import board from "@/components/night/art/face0.webp"
import dart from "@/components/night/art/throw.webp"
import { broadcastVisit } from "@/lib/game/broadcast"
import { legName } from "@/lib/game/words"
import { playsSets, type MatchState } from "@/lib/game/engine"
import { slotLabel, visitResult } from "@/components/game/visit-panel"
import { LegVisits } from "@/components/game/visit-list"

export function Broadcast({ state, stale, large }: { state: MatchState; stale: boolean; large?: boolean }) {
  const t = useT()
  const [zoom, setZoom] = useState(false)
  const { config, current, winner, legVisits } = state
  const { previous, darts, points, focus } = broadcastVisit(state)
  const name = config.players[winner ?? current].name
  const Zoom = zoom ? ZoomOut : ZoomIn
  return (
    <div className="night-cast" data-large={large} data-stale={stale}>
      <div className="night-camera">
        <div className="night-lens">
          <div
            className="night-camera-shot"
            style={{
              transform: zoom && focus ? `scale(1.86) translate(${50 - focus.left}%,${50 - focus.top}%)` : undefined,
            }}
          >
            <Image alt="" src={board} priority />
            {points.map(
              (point, i) =>
                point && (
                  <span
                    className="night-hit"
                    key={`${previous?.seq ?? state.visitSeq}-${i}-${point.left}-${point.top}`}
                    style={{ left: point.left + "%", top: point.top + "%", transform: `rotate(${[0, -24, 24][i]}deg)` }}
                  >
                    <Image src={dart} alt="" />
                  </span>
                ),
            )}
          </div>
          {focus && (
            <button aria-pressed={zoom} aria-label={zoom ? t.night.full : t.night.zoom} onClick={() => setZoom(!zoom)}>
              <Zoom />
            </button>
          )}
        </div>
        <p className="night-label">{t.night.reconstruction}</p>
      </div>
      <section aria-live="polite" aria-label={t.game.scores} className="night-strip">
        <p className="night-label">{legName(t, state)}</p>
        <h2>{winner === null ? t.visit.toThrow(name) : t.result.wins(name)}</h2>
        <div className="night-throws">
          {previous && <span>{config.players[previous.player].name}</span>}
          <strong>{darts.map((d) => slotLabel(state, d, t)).join("  ")}</strong>
          <b>
            {previous ? visitResult(state, previous, t) : state.visitDarts.length ? state.visitStartScore - state.scores[current] : "–"}
          </b>
        </div>
        {config.players.map((player, index) => {
          const active = winner === null && current === index
          return (
            <div key={player.id} className="night-runner" aria-current={active || undefined}>
              <ShirtMark name={player.name} />
              <strong className={state.active[index] ? "" : "line-through"}>{player.name}</strong>
              {active && <Dart className="size-5 shrink-0" />}
              <small>
                {playsSets(config) && <span>{t.board.sets(state.setsWon[index])} </span>}
                {config.legsToWin > 1 && t.board.legs(state.legsWon[index])}
              </small>
              <b>{state.scores[index]}</b>
            </div>
          )
        })}
      </section>
      {!large && (legVisits.length > 0 || state.pastLegs.length > 0) && (
        <details className="night-fold">
          <summary>{t.night.history}</summary>
          <LegVisits state={state} />
        </details>
      )}
    </div>
  )
}
