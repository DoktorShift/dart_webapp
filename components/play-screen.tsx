"use client"

import { useEffect, useState } from "react"
import { ScanLine, SlidersHorizontal, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Confirm } from "@/components/ui/confirm"
import { Sheet, SheetActions, SheetBody } from "@/components/ui/sheet"
import { Brand, Bull, Dart, Emblem, ModePicker } from "@/components/night/kit"
import { HeroBoard } from "@/components/hero-board"
import { useT } from "@/components/i18n-provider"
import { useNav } from "@/components/nav/nav-context"
import { SlotItems } from "@/components/shell/slot-items"
import { SCREENS } from "@/lib/shell/registry"
import { useMediaQuery } from "@/components/common/use-media-query"
import { DesktopLineup } from "@/components/night/recent-lineup"
import { DEFAULT_RULES } from "@/lib/game/rules"
import { loadRules } from "@/lib/game/storage"
import type { GameType } from "@/lib/game/types"

export interface ResumeInfo {
  name: string
  title: string
  thrower: string
  detail: string
}

export interface AgainInfo {
  name: string
  players: string
  rules: string
}

interface PlayScreenProps {
  onSelect: (type: GameType) => void
  resume: ResumeInfo | null
  onResume: () => void
  onDiscardResume: () => void
  again: AgainInfo | null
  onPlayAgain: () => void
  onChangeAgain: () => void
}

export function ScanButton() {
  const t = useT()
  const nav = useNav()
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold"
      onClick={() => nav.push(SCREENS.clubOpenInvite)}
    >
      <ScanLine className="size-5 text-primary" aria-hidden />
      {t.shell.bar.scan}
    </button>
  )
}

export function PlayScreen({ onSelect, resume, onResume, onDiscardResume, again, onPlayAgain, onChangeAgain }: PlayScreenProps) {
  const t = useT()
  const nav = useNav()
  const desktop = useMediaQuery("(min-width: 64rem)")
  const [practice, setPractice] = useState(false)
  const [discard, setDiscard] = useState(false)
  // Server and first client render must agree, even with custom rules in storage.
  const [score, setScore] = useState(DEFAULT_RULES.startScore)
  useEffect(() => {
    setScore(loadRules("x01").startScore)
  }, [])
  const name = resume?.name ?? again?.name ?? String(score)
  const label = resume ? t.common.continue : again ? t.play.again.start : t.night.choose
  return (
    <div className="night-home night-surface">
      <div>
        <header>
          <Brand />
          <ScanButton />
        </header>
        <div className="night-lobby">
          <section className="night-hero">
            <Emblem name="board" className="night-board" />
            <div className="night-bill">
              <p className="night-label">{resume ? t.play.resumeTitle(resume.title) : again ? t.night.latest : t.night.quick}</p>
              <h1 data-long={name.length > 4}>{name}</h1>
              <h2>
                {resume ? (
                  <>
                    <Dart className="mr-1 inline size-5" />
                    {resume.thrower}
                  </>
                ) : (
                  (again?.players ?? t.night.game)
                )}
              </h2>
              <p>{resume?.detail ?? (again ? again.rules : t.play.firstDetail)}</p>
            </div>
            <div className="relative flex gap-2">
              <Button
                className="h-14 min-w-0 flex-1 gap-2 rounded-xl text-lg font-bold"
                onClick={resume ? onResume : again ? onPlayAgain : () => onSelect("x01")}
              >
                <Dart className="size-6" />
                {label}
              </Button>
              {resume ? (
                <Button variant="secondary" className="h-14 rounded-xl" onClick={() => setDiscard(true)}>
                  {t.play.discard}
                </Button>
              ) : (
                again && (
                  <Button variant="secondary" className="h-14 gap-2 rounded-xl" onClick={onChangeAgain}>
                    <SlidersHorizontal className="size-4" />
                    {t.night.edit}
                  </Button>
                )
              )}
            </div>
          </section>
          <div className="night-options">
            <SlotItems list="play.rows" props={() => ({})} className="contents" />
            <h2 className="night-label">{t.play.newGame}</h2>
            <ModePicker t={t} onSelect={onSelect} />
            <div className="night-shortcuts">
              <button onClick={() => nav.openSetup("x01", { pickPlayers: true })}>
                <Users aria-hidden />
                <span>
                  {t.night.friends}
                  <small>{t.night.choose}</small>
                </span>
              </button>
              <button onClick={() => setPractice(true)}>
                <Bull className="size-6" />
                <span>
                  {t.night.practice}
                  <small>{t.night.practiceHint}</small>
                </span>
              </button>
            </div>
          </div>
          {desktop && <DesktopLineup />}
        </div>
      </div>
      <Sheet title={t.play.practiceBoard} open={practice} onOpenChange={setPractice}>
        <SheetBody>
          <div className="mx-auto max-w-[min(100%,55dvh)]">
            <HeroBoard />
          </div>
        </SheetBody>
        <SheetActions>
          <Button className="h-12" onClick={() => setPractice(false)}>
            {t.common.done}
          </Button>
        </SheetActions>
      </Sheet>
      <Confirm
        open={discard}
        onOpenChange={setDiscard}
        title={t.night.confirm}
        text={resume?.detail ?? ""}
        destructive
        confirm={t.play.discard}
        onConfirm={onDiscardResume}
      />
    </div>
  )
}
