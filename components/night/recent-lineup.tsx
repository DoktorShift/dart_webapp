"use client"

import { useMemo } from "react"
import { useNav } from "@/components/nav/nav-context"
import { useT } from "@/components/i18n-provider"
import { ShirtMark } from "@/components/night/kit"
import { useArchive } from "@/lib/storage/hooks"
import type { ArchivedMatch } from "@/lib/storage/archive"
import { recentPlayers } from "@/lib/profile/recent-players"
import { useSession } from "@/lib/profile/session"

export function DesktopLineup() {
  const { matches } = useArchive()
  const session = useSession()
  return <RecentLineup matches={matches} me={session?.pubkey ?? null} />
}

export function RecentLineup({ matches, me }: { matches: readonly ArchivedMatch[]; me: string | null }) {
  const nav = useNav()
  const t = useT()
  const players = useMemo(() => recentPlayers(matches, me, { limit: 4 }), [matches, me])
  if (!players.length) return null
  return (
    <section className="night-recent">
      <h2 className="night-label">{t.night.recent}</h2>
      {players.map(({ name, pubkey }) => (
        <button
          key={pubkey ?? "guest:" + name}
          type="button"
          onClick={() => nav.openSetup("x01", { players: [{ name, ...(pubkey ? { pubkey } : {}) }, { name: "" }] })}
        >
          <ShirtMark name={name} />
          <strong className="min-w-0 flex-1 text-left wrap-anywhere">{name}</strong>
          <span className="text-sm text-primary">{t.shell.tabs.play}</span>
        </button>
      ))}
    </section>
  )
}
