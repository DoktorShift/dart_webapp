# BlueLine · Match Night

![Play again, Players, scoring, match menu and the result picture in the production build](match-night.jpg)

The four main destinations are Play, Players, Standings and Profile. Players keeps separate navigation histories for Friends, Clubs and Tournaments. Builds with limited features only expose their enabled sections.

## Where to review the 49 views

| V2 views | What to try | Implementation |
| --- | --- | --- |
| A01–A07 | First game, rematch, resume, called board, player order and rules | `components/play-screen.tsx`, `components/setup-screen.tsx`, `components/tournaments/called-board.tsx` |
| B01–B13 | Enter darts or totals, correct a visit, change thrower, invite viewers, watch and pause | `components/game/`, `components/live/`, `lib/game/broadcast.ts` |
| C01–C03 | Win a leg, finish a match and preview the share image | `components/game/leg-won.tsx`, `components/game/match-result.tsx`, `lib/result-image.ts` |
| D01–D09 | Find a player, manage requests, join a club and run a tournament | `components/shell/tab-roots.tsx`, `components/friends/`, `components/clubs/`, `components/tournaments/` |
| E01–E05 | Compare standings, open a guest or signed-in profile and review training | `components/shell/`, `components/profile/` |
| F01–F07 | Change preferences, privacy, local data, linked devices, payments and installation | `components/settings-screen.tsx`, `components/profile/`, `components/payments/`, `components/install-guide.tsx` |
| G01–G05 | Rotate a phone or tablet, try a short viewport and switch to desktop navigation | `app/night/`, `components/app-shell.tsx`, `components/ui/` |

The screen families share controls, typography and interaction states. The Blender renders in `components/night/art/` ship as WebP files.

## What spectators see

The X01 board illustrates recorded segments. Dart positions within a segment are approximate. Visit totals stay as totals, with no invented dart placements. Cricket and Around the Clock use their own scoreboards. An interrupted connection marks the last received state as stale.

## Reproduce the checks

Start from `npm ci`. Audit both trees with `npm audit` and `npm audit --prefix promo --package-lock-only`. The promo package scopes the tar 8 override to onnxruntime-node. Remove it once the upstream package uses a patched archiver.

Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Start the production server with `npm run start -- --hostname 127.0.0.1 --port 3271`. With Playwright Chromium and WebKit installed, run the following in a second terminal.

```sh
node scripts/check-match-night.mjs 3271
node scripts/check-match-night.mjs 3271 webkit
```

The browser checks use a fresh local session with external requests, sockets and service workers blocked. They cover saved rules after reload, Play at seven viewport sizes, social navigation, theme switching, duplicate player names, keyboard reordering, scoring, undo, history, the invitation prompt and restoring a paused match. Offline launch and scoring were checked separately with the service worker enabled.

With `nak` available, `npm run test:relay` exercises local relay workflows including clubs, live matches, device pairing, wallet connections and tournaments. These tests use disposable accounts. For the native build, run `npm run build:ios` in a separate checkout to avoid replacing the web build. Verify the generated app with an unsigned iOS Simulator build.

## Remaining release checks

- Exercise remote invitations, spectator reconnects, device pairing, tournament operations and payments with test accounts.
- Check touch, safe areas, assistive technology and motion on physical iOS and Android devices.
- Record two independent design reviews against the 49 views, including intermediate widths and long localized names. The requested threshold is 95/100 for each review.
