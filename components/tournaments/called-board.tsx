"use client"

import { useT } from "@/components/i18n-provider"
import { useNav } from "@/components/nav/nav-context"
import { Emblem } from "@/components/night/kit"
import { SCREENS } from "@/lib/shell/registry"
import { TOURNAMENT_SCREENS } from "./screens"
import { useTournaments } from "./use-tournaments"

// Use the same tournament reading as the organizer and the assigned board.
// Opening a call always returns to its authoritative screen for review.
export default function CalledBoard() {
  const { entries, boards } = useTournaments()
  const t = useT()
  const nav = useNav()
  for (const { read } of entries) {
    const { state, view, me } = read
    if (state?.phase !== "running" || !view) continue
    for (const slot of Object.values(state.slots)) {
      if (!slot.board || slot.approved || slot.submissions.length) continue
      const board = state.boards[slot.board]
      const match = view.match(slot.slot)
      if (!board?.active || !match || match.affected || match.state !== "ready") continue
      const device = boards.find(b => b.tournament === state.id && b.board === slot.board)
      const playing = match.slots.some(s => s.participant && s.participant === me.participant?.id)
      if ((!device && !playing) || device?.games[slot.slot] || read.live[slot.slot]) continue
      return <button type="button" className="night-call" onClick={() => nav.push(
        device ? TOURNAMENT_SCREENS.board : SCREENS.tournamentView,
        { tournament: state.id, name: device ? board.name : state.settings.name }, { tab: "tournaments" }
      )}>
        <Emblem name="tournaments" className="size-14 shrink-0" />
        <span><span className="night-label">{t.night.ready}</span>{board.name} · {state.settings.name}</span>
      </button>
    }
  }
  return null
}
