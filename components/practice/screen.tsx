"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowDown, ChartNoAxesCombined, RotateCcw, Undo2 } from "lucide-react"
import { HeroBoard } from "@/components/hero-board"
import { useT } from "@/components/i18n-provider"
import { NavBarItems } from "@/components/nav/nav-bar-items"
import { useNav } from "@/components/nav/nav-context"
import { ModePicker } from "@/components/night/kit"
import { usePractice } from "@/components/practice/session"
import { PROFILE_SCREENS } from "@/components/profile/screens"
import { useOwnProfile } from "@/components/profile/use-profile"
import { Confirm } from "@/components/ui/confirm"
import { ListRow } from "@/components/ui/list-row"
import { Segmented } from "@/components/ui/segmented"
import { soloPreset } from "@/lib/game/lineup"
import { DRILLS, practiceStats } from "@/lib/game/practice"
import { formatNumber } from "@/lib/i18n"

function SoloGames() {
  const t = useT()
  const nav = useNav()
  const own = useOwnProfile()
  const games = useRef<HTMLElement>(null)
  const [belowFold, setBelowFold] = useState(false)
  useEffect(() => {
    const section = games.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => setBelowFold(entry.intersectionRatio < 0.8), { threshold: 0.8 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const showGames = () => {
    const section = games.current
    section?.scrollIntoView({ block: "nearest" })
    section?.querySelector("button")?.focus({ preventScroll: true })
  }
  return (
    <section className="practice-solo" ref={games}>
      {belowFold && (
        <NavBarItems>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1 px-2 font-semibold text-primary"
            aria-label={t.warmup.solo}
            onClick={showGames}
          >
            Solo <ArrowDown className="size-4" aria-hidden />
          </button>
        </NavBarItems>
      )}
      <h2 className="night-label">{t.warmup.solo}</h2>
      <ModePicker t={t} onSelect={(mode) => nav.openSetup(mode, soloPreset(own))} />
      <p className="text-sm leading-snug text-muted-foreground">{t.warmup.record}</p>
      {own?.key && <ListRow icon={ChartNoAxesCombined} title={t.warmup.progress} onClick={() => nav.push(PROFILE_SCREENS.training)} />}
    </section>
  )
}

export default function PracticeScreen() {
  const t = useT()
  const w = t.warmup
  const { drill, darts, dispatch } = usePractice()
  const [reset, setReset] = useState(false)
  const { totals, average, best, hits } = useMemo(() => practiceStats(darts, drill), [darts, drill])
  return (
    <>
      <section className="practice-stage">
        <Segmented
          label={w.drill}
          options={DRILLS.map((value) => ({ value, label: w.targets[value] }))}
          value={drill}
          onChange={(value) => dispatch({ type: "choose", drill: value })}
        />
        <HeroBoard />
        <div className="practice-panel">
          <div className="practice-tools">
            <button type="button" disabled={!darts.length} onClick={() => dispatch({ type: "undo" })}>
              <Undo2 aria-hidden />
              {t.common.undo}
            </button>
            <button type="button" disabled={!darts.length} onClick={() => setReset(true)}>
              <RotateCcw aria-hidden />
              {w.clear}
            </button>
          </div>
          <dl className="practice-stats">
            <div>
              <dt>{drill === "free" ? w.visits : w.hits}</dt>
              <dd>{drill === "free" ? totals.length : hits + " / " + darts.length}</dd>
            </div>
            <div>
              <dt>{w.average}</dt>
              <dd>{average === null ? "–" : formatNumber(t, average)}</dd>
            </div>
            <div>
              <dt>{w.best}</dt>
              <dd>{best ?? "–"}</dd>
            </div>
          </dl>
          <p className="practice-help text-sm leading-snug text-muted-foreground">{w.aim}</p>
          {totals.length > 0 && (
            <details className="night-fold">
              <summary>{w.history}</summary>
              <ol className="practice-log">
                {totals
                  .slice(-10)
                  .reverse()
                  .map((score, offset) => {
                    const n = totals.length - offset
                    return (
                      <li key={n}>
                        <span>#{n}</span>
                        {darts.slice(n * 3 - 3, n * 3).map(({ id, hit }) => (
                          <span key={id}>{hit.ring === "miss" ? t.common.miss : hit.label}</span>
                        ))}
                        <strong>{score}</strong>
                      </li>
                    )
                  })}
              </ol>
            </details>
          )}
        </div>
      </section>
      <SoloGames />
      <Confirm
        open={reset}
        onOpenChange={setReset}
        title={w.confirm}
        text={w.resetHint}
        destructive
        confirm={w.clear}
        onConfirm={() => dispatch({ type: "clear" })}
      />
    </>
  )
}
