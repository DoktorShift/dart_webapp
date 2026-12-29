"use client"

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import { Reorder, useDragControls } from "framer-motion"
import { GripVertical, Minus, Plus, Shuffle, UserRoundCheck } from "lucide-react"
import { Sheet, SheetActions, SheetBody } from "@/components/ui/sheet"
import { useMediaQuery } from "@/components/common/use-media-query"
import { Button } from "@/components/ui/button"
import { ChoiceRow, Group, SwitchRow } from "@/components/ui/group"
import { Dart, ModePicker, ShirtMark } from "@/components/night/kit"
import { Confirm } from "@/components/ui/confirm"
import { rulesSummary } from "@/lib/game/words"
import { SlotItems } from "@/components/shell/slot-items"
import { useT } from "@/components/i18n-provider"
import { useArchive, usePlayers } from "@/lib/storage/hooks"
import { MAX_PLAYERS, offerPlayer, resolveLineup, type SetupPlayer } from "@/lib/game/lineup"
import { recentPlayers } from "@/lib/profile/recent-players"
import { loadLastGame, loadRules } from "@/lib/game/storage"
import { assignPlayers, listPlayers, nameKey, MAX_SEAT_NAME, savePlayers, seatName, type PlayerRecord } from "@/lib/storage/players"
import { LEG_OPTIONS, SET_OPTIONS, START_SCORES, configFor, modeIdFor, type GameRules } from "@/lib/game/rules"
import type { GameType, MatchConfig, MatchPlayer } from "@/lib/game/types"
import type { SetupPreset, SetupSeat } from "@/lib/shell/registry"
import { BackButton } from "@/components/nav/nav-header"
import { cn } from "@/lib/utils"

// How long Start waits for the player directory, if it isn't loaded yet, before playing without.
const START_WAIT_MS = 300

interface SetupScreenProps {
  type: GameType
  // Players and extras the area that opened setup brought (a club game); else the last players.
  paused?: boolean
  preset?: SetupPreset
  // The title of the screen setup was opened from; "Play" when left out.
  backLabel?: string
  onBack: () => void
  onStart: (config: MatchConfig) => void
}

let keySeed = 0
const newKey = () => `p${Date.now().toString(36)}${keySeed++}`

// The seats of the last game, as it was started; its players' directory ids come along so each
// can be seated as the directory knows them now. An area may hand over the seats instead (a club
// game: the chosen members, linked where they have a profile).
function initialPlayers(preset?: SetupPreset): SetupPlayer[] {
  if (preset?.players?.length)
    return preset.players
      .slice(0, MAX_PLAYERS)
      .map(({ name, pubkey }) => ({ key: newKey(), name: seatName(name), ...(pubkey ? { pubkey } : {}) }))
  const last = (loadLastGame()?.players ?? []).slice(0, MAX_PLAYERS)
  const seats: SetupPlayer[] = last.length
    ? last.map((p) => ({ key: newKey(), name: p.name, from: p.id }))
    : [
        { key: newKey(), name: "" },
        { key: newKey(), name: "" },
      ]
  return preset?.offeredSeat ? offerPlayer(seats, { key: newKey(), ...preset.offeredSeat }) : seats
}

function PlayerRow({
  player,
  index,
  canRemove,
  duplicate,
  onChange,
  onMove,
  onRemove,
  onNext,
  inputRef,
}: {
  player: SetupPlayer
  index: number
  canRemove: boolean
  duplicate: boolean
  onChange: (name: string) => void
  onMove: (direction: number) => void
  onRemove: () => void
  onNext?: () => void
  inputRef: (el: HTMLInputElement | null) => void
}) {
  const t = useT()
  const controls = useDragControls()
  const label = player.name || t.setup.placeholder(index + 1)
  return (
    <Reorder.Item
      value={player}
      dragListener={false}
      dragControls={controls}
      className="relative flex min-h-14 items-center gap-2 py-1"
      whileDrag={{ scale: 1.02, boxShadow: "0 12px 32px -12px rgba(0,0,0,0.6)", zIndex: 10 }}
    >
      <button
        type="button"
        aria-label={t.setup.move(label)}
        onPointerDown={(e: PointerEvent) => controls.start(e)}
        aria-keyshortcuts="ArrowUp ArrowDown"
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
          e.preventDefault()
          onMove(e.key === "ArrowUp" ? -1 : 1)
        }}
        className="-mx-1 flex h-11 w-11 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" />
      </button>
      <ShirtMark name={label} />
      <input
        ref={inputRef}
        aria-label={t.setup.placeholder(index + 1)}
        value={player.name}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.setup.placeholder(index + 1)}
        maxLength={MAX_SEAT_NAME}
        autoComplete="off"
        autoCapitalize="words"
        // Return moves on to the next name; on the last one it closes the keyboard.
        enterKeyHint={onNext ? "next" : "done"}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return
          e.preventDefault()
          if (onNext) onNext()
          else e.currentTarget.blur()
        }}
        aria-invalid={duplicate}
        className={cn(
          "h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-hidden placeholder:text-muted-foreground/60",
          duplicate && "text-danger",
        )}
      />
      {player.pubkey && (
        <span
          role="img"
          aria-label={t.profile.seatLinked}
          title={t.profile.seatLinked}
          className="flex h-11 w-7 shrink-0 items-center justify-center text-primary"
        >
          <UserRoundCheck className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      {canRemove && (
        <button
          type="button"
          aria-label={t.setup.remove(label)}
          onClick={onRemove}
          className="flex h-11 w-11 shrink-0 items-center justify-center"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-danger text-danger-foreground">
            <Minus className="h-4 w-4" strokeWidth={3} />
          </span>
        </button>
      )}
    </Reorder.Item>
  )
}

export function SetupScreen({ type: initialType, paused, preset, backLabel, onBack, onStart }: SetupScreenProps) {
  const t = useT()
  const [players, setPlayers] = useState<SetupPlayer[]>(() => initialPlayers(preset))
  // The rules this group played last time, for this kind of game.
  const [type, setType] = useState(initialType)
  const wide = useMediaQuery("(min-width:46rem) and (min-height:38rem)")
  const [picker, setPicker] = useState(!!preset?.pickPlayers)
  const [replace, setReplace] = useState(false)
  const [drafts, setDrafts] = useState(() => ({
    x01: loadRules("x01"),
    cricket: loadRules("cricket"),
    clock: loadRules("clock"),
  }))
  const rules = drafts[type]
  const change = (patch: Partial<GameRules>) => setDrafts((current) => ({ ...current, [type]: { ...current[type], ...patch } }))
  const texts = t.modes[modeIdFor(type, rules)]
  const inputs = useRef(new Map<string, HTMLInputElement>())
  const { matches } = useArchive()
  const directory = usePlayers()
  const offer = preset?.offeredSeat
  const pending =
    offer?.pubkey && !players.some((p) => p.pubkey === offer.pubkey) ? { ...offer, name: offer.name || offer.pubkey.slice(0, 8) } : null
  const canFill = players.length < MAX_PLAYERS || players.some((p) => !p.name.trim())
  const starting = useRef(false)

  // Seats prefilled from the last game show its players as the directory knows them now: a
  // player renamed since keeps the seat under the new name, one linked to a profile meanwhile
  // brings the link. A seat typed over before the directory was read is left as typed.
  useEffect(() => {
    if (!directory) return
    setPlayers((prev) => resolveLineup(prev, directory))
  }, [directory])
  // Values areas add below the rules ("setup.extras" in lib/shell/registry.ts), by area id.
  const [extras, setExtras] = useState<Record<string, unknown>>(() => ({ ...preset?.extras }))

  const nameKeys = players.map((p) => nameKey(p.name))
  const duplicates = new Set(nameKeys.filter((k, i) => k && nameKeys.indexOf(k) !== i))
  // Sorting the archive only depends on match history, never on a keystroke.
  const suggestions = useMemo(() => {
    const all = recentPlayers(matches, null)
    const linked = new Set(all.filter((p) => p.pubkey).map((p) => nameKey(p.name)))
    return all.filter((p) => p.pubkey || !linked.has(nameKey(p.name)))
  }, [matches])
  const recent = suggestions.filter(
    (p) => !nameKeys.includes(nameKey(p.name)) && !(p.pubkey && players.some((seat) => seat.pubkey === p.pubkey)),
  )

  const addPlayer = (name = "") => {
    if (players.length >= MAX_PLAYERS) return
    setPicker(false)
    const player = { key: newKey(), name }
    setPlayers((prev) => [...prev, player])
    if (!name) requestAnimationFrame(() => inputs.current.get(player.key)?.focus())
  }

  // A recent name (or a seat from "setup.players") fills the first empty row before adding a new one.
  const fillSeat = ({ name, pubkey }: SetupSeat) => {
    setPicker(false)
    const empty = players.find((p) => !p.name.trim())
    if (empty) setPlayers((prev) => prev.map((p) => (p.key === empty.key ? { key: p.key, name, pubkey } : p)))
    else if (players.length < MAX_PLAYERS) setPlayers((prev) => [...prev, { key: newKey(), name, pubkey }])
  }

  const shuffle = () => {
    setPlayers((prev) => {
      const next = [...prev]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      return next
    })
  }

  const names = players.map((p, i) => p.name.trim() || t.setup.placeholder(i + 1))
  // Setup's own seat ids, until Start looks the names up in the player directory.
  const seats = players.map((p, i) => ({ id: p.key, name: names[i] }))
  // The game as it starts. Without extras the config is exactly what it always was.
  const configWith = (named: MatchPlayer[]): MatchConfig => {
    const base = configFor(type, rules, named, texts.name)
    return Object.keys(extras).length > 0 ? { ...base, extras } : base
  }

  // A name played before keeps its player id, so results add up per person. The directory is
  // loaded long before anyone taps Start. If it isn't (storage still opening or blocked), the
  // game starts right away anyway: seats keep their setup ids, and the archive finds known
  // players by name when the game is finished, so no one is counted twice.
  const start = () => {
    if (starting.current) return
    starting.current = true
    const begin = (known: PlayerRecord[] | null) => {
      if (!known) return onStart(configWith(seats))
      const { players: named, created } = assignPlayers(
        names,
        known,
        undefined,
        players.map((p) => p.pubkey),
      )
      // If this fails, the archive adds them when the game is finished.
      if (created.length > 0) savePlayers(created).catch(() => {})
      onStart(configWith(named))
    }
    if (directory) return begin(directory)
    const giveUp = new Promise<null>((resolve) => setTimeout(() => resolve(null), START_WAIT_MS))
    void Promise.race([listPlayers().catch(() => null), giveUp]).then(begin)
  }

  const multipleLegs = rules.legsToWin > 1
  const inSets = multipleLegs && rules.setsToWin > 1

  return (
    <div className="night-setup night-surface flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        {/* The same bar as the shell's screens: a long previous title (a club's name) gives way
            to "Zurück" or the chevron instead of running into the title. */}
        <div className="mx-auto grid h-11 max-w-2xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 px-2">
          <BackButton label={backLabel ?? t.nav.play} onClick={onBack} />
          <a
            href="#match-rules"
            className="col-start-3 justify-self-end p-2 text-sm font-semibold text-primary"
            onClick={(e) => {
              e.preventDefault()
              const detail = document.querySelector<HTMLDetailsElement>("#match-rules")
              if (detail) {
                detail.open = true
                detail.scrollIntoView({ block: "start" })
                detail.querySelector("summary")?.focus({ preventScroll: true })
              }
            }}
          >
            {t.setup.rules}
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-3">
        <h1 className="night-title mb-3 font-display font-semibold leading-none">{t.night.game}</h1>
        <ModePicker t={t} value={type} onSelect={setType} />

        <section aria-labelledby="players-heading" className="mt-4">
          <div className="mb-2 flex items-end justify-between px-1">
            <h2 id="players-heading" className="night-label">
              {t.night.next}
            </h2>
            {players.length > 1 && (
              <button
                type="button"
                onClick={shuffle}
                className="-mr-2 flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[0.9375rem] text-primary"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                {t.setup.shuffle}
              </button>
            )}
          </div>
          {pending && (
            <button
              type="button"
              className="night-line text-primary"
              disabled={!canFill}
              onClick={() => {
                const seat = { key: newKey(), ...pending }
                setPlayers((prev) => offerPlayer(prev, seat))
              }}
            >
              {canFill ? t.night.addSeat(pending.name) : t.night.freeSeat(pending.name)}
            </button>
          )}
          <div className="border-y border-border">
            <Reorder.Group axis="y" values={players} onReorder={setPlayers} className="divide-y divide-border">
              {players.map((player, index) => (
                <PlayerRow
                  key={player.key}
                  player={player}
                  index={index}
                  canRemove={players.length > 1}
                  duplicate={duplicates.has(nameKey(player.name))}
                  // Emptied, the seat is nobody in particular again, not the profile it was filled from.
                  onChange={(name) =>
                    setPlayers((prev) =>
                      prev.map((p) => (p.key === player.key ? { key: p.key, name, pubkey: name.trim() ? p.pubkey : undefined } : p)),
                    )
                  }
                  onMove={(direction) =>
                    setPlayers((prev) => {
                      const to = index + direction
                      if (to < 0 || to >= prev.length) return prev
                      const next = [...prev]
                      next.splice(to, 0, ...next.splice(index, 1))
                      return next
                    })
                  }
                  onRemove={() => setPlayers((prev) => prev.filter((p) => p.key !== player.key))}
                  onNext={index < players.length - 1 ? () => inputs.current.get(players[index + 1].key)?.focus() : undefined}
                  inputRef={(el) => {
                    if (el) inputs.current.set(player.key, el)
                    else inputs.current.delete(player.key)
                  }}
                />
              ))}
            </Reorder.Group>
            {players.length < MAX_PLAYERS && (
              <button
                type="button"
                onClick={() => setPicker(true)}
                className="flex min-h-14 w-full items-center gap-3 border-t border-border px-4 text-[1.0625rem] text-primary active:bg-secondary/60"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Plus className="h-4 w-4" strokeWidth={3} />
                </span>
                {t.setup.addPlayer}
              </button>
            )}
          </div>
          <p className="mt-2 px-1 text-[0.8125rem] text-muted-foreground">
            {duplicates.size > 0 ? t.setup.duplicate : players.length === 1 ? t.setup.solo : t.setup.order}
          </p>

          {players.length === MAX_PLAYERS && (
            <button className="night-line text-primary" onClick={() => setPicker(true)}>
              {t.night.friends}
            </button>
          )}
          <Sheet title={t.night.pick} open={picker} onOpenChange={setPicker}>
            <SheetBody>
              {players.length < MAX_PLAYERS && (
                <button className="night-line" onClick={() => addPlayer()}>
                  <Plus />
                  {t.night.typeGuest}
                </button>
              )}
              <SlotItems
                list="setup.players"
                className="mt-2 grid gap-1"
                props={() => ({
                  players: players.map(({ name, pubkey }) => ({ name, pubkey })),
                  canAdd: canFill,
                  addPlayer: fillSeat,
                  replacePlayers: (seats) => {
                    setPlayers(seats.slice(0, MAX_PLAYERS).map(({ name, pubkey }) => ({ key: newKey(), name, pubkey })))
                    setPicker(false)
                  },
                })}
              />

              {recent.length > 0 && canFill && (
                <div className="mt-4">
                  <p className="mb-2 px-1 text-[0.8125rem] font-medium text-muted-foreground">{t.setup.recent}</p>
                  <div className="divide-y divide-border">
                    {recent.map((p) => (
                      <button
                        key={p.pubkey ?? p.name}
                        type="button"
                        onClick={() => fillSeat({ name: p.name, ...(p.pubkey ? { pubkey: p.pubkey } : {}) })}
                        className="flex min-h-14 w-full items-center gap-3 text-left font-semibold wrap-anywhere"
                      >
                        <ShirtMark name={p.name} />
                        {p.name}
                        <Plus className="ml-auto size-5 shrink-0 text-primary" aria-hidden />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </SheetBody>
            <SheetActions>
              <Button variant="ghost" className="h-12" onClick={() => setPicker(false)}>
                {t.common.done}
              </Button>
            </SheetActions>
          </Sheet>
        </section>

        <div className="night-rules">
          <details open={wide} id="match-rules" className="night-fold scroll-mt-14">
            <summary>
              <span>
                <span className="night-label mb-1">{t.setup.rules}</span>
                {rulesSummary(t, configWith(seats))}
              </span>
            </summary>
            <Group>
              <p className="px-4 py-3 text-[0.9375rem] leading-snug text-muted-foreground">
                {texts.rules({ doubleIn: rules.doubleIn, doubleOut: rules.doubleOut, bullFinish: rules.bullFinish })}
              </p>
              {type === "x01" && (
                <>
                  <ChoiceRow
                    title={t.setup.startScore}
                    options={START_SCORES.map((score) => ({ value: score, label: `${score}` }))}
                    value={rules.startScore}
                    onChange={(startScore) => change({ startScore })}
                  />
                  <SwitchRow
                    title={t.setup.doubleIn}
                    hint={t.setup.doubleInHint}
                    checked={rules.doubleIn}
                    onCheckedChange={(doubleIn) => change({ doubleIn })}
                  />
                  <SwitchRow
                    title={t.setup.doubleOut}
                    hint={t.setup.doubleOutHint}
                    checked={rules.doubleOut}
                    onCheckedChange={(doubleOut) => change({ doubleOut })}
                  />
                </>
              )}
              {type === "cricket" && (
                <SwitchRow
                  title={t.setup.cutThroat}
                  hint={t.setup.cutThroatHint}
                  checked={rules.cutThroat}
                  onCheckedChange={(cutThroat) => change({ cutThroat })}
                />
              )}
              {type === "clock" && (
                <SwitchRow
                  title={t.setup.bullFinish}
                  hint={t.setup.bullFinishHint}
                  checked={rules.bullFinish}
                  onCheckedChange={(bullFinish) => change({ bullFinish })}
                />
              )}
              <ChoiceRow
                title={inSets ? t.setup.legsPerSet : t.setup.legsToWin}
                hint={inSets ? t.setup.legsSetHint(rules.legsToWin) : t.setup.legsHint(rules.legsToWin)}
                options={LEG_OPTIONS.map((legs) => ({ value: legs, label: `${legs}` }))}
                value={rules.legsToWin}
                onChange={(legsToWin) => change({ legsToWin })}
              />
              {multipleLegs && (
                <ChoiceRow
                  title={t.setup.sets}
                  hint={t.setup.setsHint(rules.setsToWin)}
                  options={SET_OPTIONS.map((sets) => ({ value: sets, label: sets === 1 ? t.setup.noSets : `${sets}` }))}
                  value={rules.setsToWin}
                  onChange={(setsToWin) => change({ setsToWin })}
                />
              )}
              {multipleLegs && players.length > 1 && (
                <ChoiceRow
                  title={t.setup.nextLeg}
                  hint={rules.startRule === "alternate" ? t.setup.alternateHint : t.setup.loserHint}
                  options={[
                    { value: "alternate", label: t.setup.alternate },
                    { value: "loser", label: t.setup.loser },
                  ]}
                  value={rules.startRule}
                  onChange={(startRule) => change({ startRule })}
                />
              )}
            </Group>
          </details>

          <SlotItems
            list="setup.extras"
            props={(id) => ({
              config: configWith(seats),
              value: extras[id],
              onChange: (value) =>
                setExtras((current) => {
                  const next = { ...current }
                  if (value === undefined) delete next[id]
                  else next[id] = value
                  return next
                }),
            })}
          />
        </div>
      </main>
      <Confirm
        open={replace}
        onOpenChange={setReplace}
        title={t.night.confirm}
        text={t.night.pending}
        confirm={t.setup.start}
        onConfirm={start}
      />

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/85 px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 backdrop-blur-xl">
        <div className="mx-auto max-w-2xl">
          <Button
            onClick={() => (paused ? setReplace(true) : start())}
            disabled={duplicates.size > 0}
            className="h-14 w-full rounded-2xl text-[1.0625rem] font-semibold"
          >
            <Dart className="mr-2 size-6" />
            {t.night.start} {texts.name}
          </Button>
        </div>
      </div>
    </div>
  )
}
