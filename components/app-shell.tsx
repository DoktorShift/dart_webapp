"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Brand, tabSymbols } from "@/components/night/kit"
import { FitText } from "@/components/fit-text"
import { useRegistryVersion } from "@/components/nav/use-registry"
import { SlotItems } from "@/components/shell/slot-items"
import { useT } from "@/components/i18n-provider"
import type { TabId } from "@/lib/shell/nav"
import { playerTabs } from "@/lib/shell/features"
import { getSlot } from "@/lib/shell/registry"

export type Tab = TabId

// The three sections share one destination in the bar but keep their own stacks,
// scroll positions and deep-link targets. Remember the most recently viewed one.
export function AppShell({
  tab,
  onTabChange,
  accessory,
  children,
}: {
  tab: Tab
  onTabChange: (tab: Tab) => void
  accessory?: ReactNode
  children: ReactNode
}) {
  const t = useT()
  useRegistryVersion()
  const section = playerTabs.find((id) => id === tab)
  const [last, setLast] = useState(playerTabs[0])
  useEffect(() => {
    if (section) setLast(section)
  }, [section])
  const active = section ? "friends" : tab
  const labels = { play: t.shell.tabs.play, friends: t.night.players, leaderboard: t.night.standings, profile: t.shell.tabs.profile }
  const ids = (Object.keys(labels) as (keyof typeof labels)[]).filter((id) => id !== "friends" || playerTabs.length)
  const Photo = getSlot("profile.tabIcon")

  return (
    <div className="absolute inset-0 flex flex-col-reverse lg:flex-row">
      <nav aria-label={t.nav.sections} className="night-nav">
        <div className="hidden lg:block">
          <Brand />
        </div>
        {accessory}
        <ul>
          {ids.map((id) => {
            const Icon = tabSymbols[id]
            const icon = <Icon className="size-6" aria-hidden />
            const badge = "tab-badge-" + id
            return (
              <li key={id}>
                <button
                  className="night-tab"
                  type="button"
                  onClick={() => onTabChange(id === "friends" ? (section ?? last) : id)}
                  aria-current={active === id ? "page" : undefined}
                  aria-describedby={badge}
                >
                  <span className="relative inline-flex shrink-0">
                    {id === "profile" && Photo ? <Photo fallback={icon} /> : icon}
                    <SlotItems list="tab.badges" props={() => ({ tab: id, id: badge })} />
                  </span>
                  <FitText minScale={0.78}>{labels[id]}</FitText>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <main className="relative min-h-0 min-w-0 flex-1">{children}</main>
    </div>
  )
}
