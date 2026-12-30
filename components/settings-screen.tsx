"use client"

import { useState } from "react"
import { useTheme } from "next-themes"
import { AppStoreLink } from "@/components/install-guide"
import { Emblem } from "@/components/night/kit"
import { useNav } from "@/components/nav/nav-context"
import { SCREENS } from "@/lib/shell/registry"
import { Database, Info, Languages, Palette, Share, Smartphone, SquarePlus, Volume2 } from "lucide-react"
import { Confirm } from "@/components/ui/confirm"
import { Button } from "@/components/ui/button"
import { ChoiceRow, Group } from "@/components/ui/group"
import { ListRow } from "@/components/ui/list-row"
import { Segmented } from "@/components/ui/segmented"
import { GamePreferences } from "@/components/game-preferences"
import { DataSection } from "@/components/data/data-section"
import { useI18n, useT } from "@/components/i18n-provider"
import { useMatchHistory } from "@/lib/leaderboard"
import { useInstallApp, type InstallState } from "@/hooks/use-install-app"
import { LOCALES, type LocalePreference } from "@/lib/i18n"
import { isNativeApp } from "@/lib/platform"
import type { AppSettings } from "@/lib/game/storage"

// Installing to the home screen: one tap where the browser allows it, otherwise the steps.
function InstallRow({ state }: { state: InstallState | null }) {
  const t = useT()
  if (!state) return null
  if (state.kind === "installed") {
    return (
      <div className="flex min-h-12 items-center justify-between px-4">
        <span className="text-[1.0625rem]">{t.settings.homeScreenApp}</span>
        <span className="text-[1.0625rem] text-muted-foreground">{t.settings.installed}</span>
      </div>
    )
  }
  if (state.kind === "prompt") {
    return (
      <div className="flex min-h-14 items-center justify-between gap-4 px-4 py-2">
        <span>
          <span className="block text-[1.0625rem]">{t.settings.homeScreenApp}</span>
          <span className="block text-[0.8125rem] text-muted-foreground">{t.settings.installHint}</span>
        </span>
        <Button onClick={state.install} className="h-10 shrink-0 rounded-full px-5 text-[0.9375rem] font-semibold">
          {t.settings.install}
        </Button>
      </div>
    )
  }
  const [shareBefore, shareAfter] = t.settings.iosShare
  const [addBefore, addAfter] = t.settings.iosAdd
  return (
    <div className="px-4 py-3">
      <span className="block text-[1.0625rem]">{t.settings.homeScreenApp}</span>
      {state.kind === "ios" ? (
        <ol className="mt-1 space-y-1 text-[0.9375rem] text-muted-foreground">
          <li className="flex flex-wrap items-center gap-x-1.5">
            1. {shareBefore} <Share className="inline h-4 w-4 text-primary" aria-hidden="true" /> {shareAfter}
          </li>
          <li className="flex flex-wrap items-center gap-x-1.5">
            2. {addBefore} <SquarePlus className="inline h-4 w-4 text-primary" aria-hidden="true" /> {addAfter}
          </li>
        </ol>
      ) : (
        <p className="mt-1 text-[0.9375rem] text-muted-foreground">{t.settings.manual}</p>
      )}
    </div>
  )
}

// Settings, opened from the Profile tab (also as a guest). The tab's navigation stack brings the
// title, back button and scrolling; the install guide opens inside the app as well.
export function SettingsScreen({
  settings,
  onSettingsChange,
  onOpenGuide,
}: {
  settings: AppSettings
  onSettingsChange: (s: AppSettings) => void
  onOpenGuide: () => void
}) {
  const { t, preference, setPreference } = useI18n()
  const { theme, setTheme } = useTheme()
  const { matches, clear } = useMatchHistory()
  const [confirmReset, setConfirmReset] = useState(false)
  const nav = useNav()
  const install = useInstallApp()

  return (
    <>
      <div className="night-settings">
        <Emblem name="flights" className="night-flights" />
        <Group title={t.night.board}>
          <ChoiceRow
            title={t.settings.scoreEntry}

            options={[
              { value: "dart", label: t.game.perDart },
              { value: "visit", label: t.game.perVisit },
            ]}
            value={settings.entryMode}
            onChange={(entryMode) => onSettingsChange({ ...settings, entryMode })}
          />
          <details className="night-fold">
            <summary><Volume2 />{t.night.sound}</summary>
            <GamePreferences settings={settings} onSettingsChange={onSettingsChange} showAskAtDouble={settings.entryMode === "visit"} />
          </details>
        </Group>

        <h2 className="night-label mt-6">{t.settings.app}</h2>
        <details className="night-fold">
          <summary><Languages />{t.settings.language}<small>{LOCALES.find(l => l.id === preference)?.label ?? t.settings.languageSystem}</small></summary>
          <Segmented<LocalePreference>
            label={t.settings.language}
            options={[{ value: "system", label: t.settings.languageSystem }, ...LOCALES.map(({ id, label }) => ({ value: id, label }))]}
            value={preference} onChange={setPreference}
          />
        </details>
        <details className="night-fold">
          <summary><Palette />{t.settings.appearance}<small>{theme === "dark" ? t.settings.themes.dark : theme === "light" ? t.settings.themes.light : t.settings.themes.system}</small></summary>
          <Segmented
            label={t.settings.appearance}
            options={[
              { value: "dark", label: t.settings.themes.dark },
              { value: "light", label: t.settings.themes.light },
              { value: "system", label: t.settings.themes.system },
            ]}
            value={theme} onChange={setTheme}
          />
        </details>
        {!isNativeApp() && (
          <details className="night-fold">
            <summary><Smartphone />{t.install.title}</summary>
            <AppStoreLink />
            <InstallRow state={install} />
            <ListRow title={t.settings.guide} onClick={onOpenGuide} />
          </details>
        )}
        <details className="night-fold">
          <summary><Database />{t.night.storage}</summary>
          <DataSection />
        <Group title={t.settings.leaderboard} footer={t.settings.leaderboardFooter}>
          <div className="flex min-h-12 items-center justify-between px-4">
            <span className="text-[1.0625rem]">{t.settings.savedGames}</span>
            <span className="text-[1.0625rem] tabular-nums text-muted-foreground">{matches.length}</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={matches.length === 0}
            className="flex min-h-12 w-full items-center px-4 text-left text-[1.0625rem] text-danger active:bg-secondary/70 disabled:opacity-40"
          >
            {t.settings.reset}
          </button>
        </Group>

        </details>
        <button type="button" className="night-line" onClick={() => nav.push(SCREENS.about)}><Info />{t.night.help}</button>
      </div>

      <Confirm
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title={t.settings.resetTitle}
        text={t.settings.resetDescription(matches.length)}
        confirm={t.settings.resetConfirm}
        destructive
        onConfirm={clear}
      />
    </>
  )
}
