import { isUnnamed, nameKey, seatName, type PlayerRecord } from "../storage/players.ts"
import type { SetupSeat } from "../shell/registry.ts"

export const MAX_PLAYERS = 6

export interface SetupPlayer extends SetupSeat {
  key: string
  // Only an untouched seat from the last game follows directory changes.
  from?: string
}

// Names are labels. Only a public key identifies the same profile.
export function resolveLineup(players: SetupPlayer[], directory: PlayerRecord[]) {
  if (!players.some((player) => player.from)) return players
  const seen = new Set<string>()
  return players.flatMap(({ from, ...seat }) => {
    const record = from && directory.find((player) => player.id === from)
    const resolved = record ? { key: seat.key, name: record.name, pubkey: record.pubkey } : seat
    if (resolved.pubkey) {
      if (seen.has(resolved.pubkey)) return []
      seen.add(resolved.pubkey)
    }
    return [resolved]
  })
}

// Never replace a named player to make room. Setup keeps an explicit add action
// available for a full lineup, so the player can choose who to remove.
export function offerPlayer(players: SetupPlayer[], offer: SetupPlayer): SetupPlayer[] {
  if (!offer.pubkey || players.some((p) => p.pubkey === offer.pubkey)) return players
  const empty = players.findIndex((p) => !p.pubkey && isUnnamed(p.name))
  if (empty < 0 && players.length >= MAX_PLAYERS) return players
  const label = seatName(offer.name)
  const disambiguate = isUnnamed(label) || players.some((p) => nameKey(p.name) === nameKey(label))
  const name = disambiguate ? [isUnnamed(label) ? "" : label.slice(0, 7).trim(), offer.pubkey.slice(0, 8)].filter(Boolean).join(" ") : label
  const seat = { ...offer, name }
  return empty < 0 ? [...players, seat] : players.map((player, index) => (index === empty ? seat : player))
}

// Always provide one seat, even for first-time players. An omitted preset
// would silently restore everyone from the previous multiplayer match.
export function soloPreset(own?: { player: { name: string } | null; name: string | null; session: { pubkey: string } } | null) {
  if (!own) return { players: [{ name: "" }] }
  const { pubkey } = own.session
  const name = seatName(own.player?.name || own.name || "")
  return { players: [{ name: isUnnamed(name) ? pubkey.slice(0, 8) : name, pubkey }] }
}
