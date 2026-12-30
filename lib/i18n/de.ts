// German, the app's standard language. This catalog defines the shape every other language
// must match (see ./index.ts). Texts that contain numbers or names are functions, so word
// order and plurals stay right in each language.

import type { ModeId } from "@/types/game-modes"
import { shellDe } from "./features/shell.de.ts"
import { dataDe } from "./features/data.de.ts"
import { profileDe } from "./features/profile.de.ts"
import { devicesDe } from "./features/devices.de.ts"
import { backupDe } from "./features/backup.de.ts"
import { syncDe } from "./features/sync.de.ts"
import { liveDe } from "./features/live.de.ts"
import { clubsDe } from "./features/clubs.de.ts"
import { tournamentsDe } from "./features/tournaments.de.ts"
import { badgesDe } from "./features/badges.de.ts"
import { paymentsDe } from "./features/payments.de.ts"

// The options picked in setup that a game's rules text mentions.
export interface RuleOptions {
  doubleIn?: boolean
  doubleOut?: boolean
  bullFinish?: boolean
}

// Every game's texts have this shape.
export interface ModeTexts {
  name: string
  short: string
  description: string
  rules: (options: RuleOptions) => string
}

const darts = (n: number) => (n === 1 ? "1 Dart" : `${n} Darts`)

const PERFECT_LEGS: Record<number, string> = { 6: "Sechs-Darter", 9: "Neun-Darter", 12: "Zwölf-Darter" }

const X01_BASICS = "Zähle genau auf null herunter. Wirfst du mehr, als du noch hast, ist die Aufnahme überworfen und zählt nicht."

const x01Rules = ({ doubleIn = false, doubleOut = true }: RuleOptions) =>
  [X01_BASICS, doubleIn && "Gezählt wird erst ab dem ersten Double.", doubleOut && "Der letzte Dart muss ein Double oder das Bull treffen."]
    .filter(Boolean)
    .join(" ")

export const de = {
  lang: "de",
  // For dates and times.
  intl: "de-DE",

  common: {
    undo: "Rückgängig",
    undoLastDart: "Letzten Dart rückgängig machen",
    back: "Zurück",
    cancel: "Abbrechen",
    done: "Fertig",
    next: "Weiter",
    continue: "Weiterspielen",
    darts,
    dartWord: (n: number) => (n === 1 ? "Dart" : "Darts"),
    bull: "Bull",
    miss: "Daneben",
  },

  nav: {
    sections: "Bereiche",
    play: "Spielen",
    leaderboard: "Rangliste",
    settings: "Einstellungen",
    about: "Über die App",
  },

  modes: {
    "301": { name: "301", short: "Kurzes Leg", description: "Kurzes Leg, gut zum Einwerfen", rules: x01Rules },
    "501": { name: "501", short: "Standardspiel", description: "Das Standardspiel, runter auf null", rules: x01Rules },
    "701": { name: "701", short: "Langes Leg", description: "Langes Leg für größere Gruppen", rules: x01Rules },
    clock: {
      name: "Around the Clock",
      short: "1 bis 20 der Reihe nach",
      description: "Triff 1 bis 20 der Reihe nach",
      rules: ({ bullFinish }) =>
        `Triff die 1, dann die 2 und so weiter bis 20${bullFinish ? " und zum Schluss das Bull" : ""}, drei Darts pro Aufnahme. Jeder Teil der Zahl zählt. Wer zuerst durch ist, gewinnt.`,
    },
    cricket: {
      name: "Cricket",
      short: "15–20 und Bull schließen",
      description: "Schließe 15 bis 20 und das Bull",
      rules: () =>
        "Drei Treffer schließen eine Zahl: 15 bis 20 und das Bull. Weitere Treffer bringen Punkte, bis alle die Zahl geschlossen haben. Wer alles schließt und die meisten Punkte hat, gewinnt.",
    },
    cutthroat: {
      name: "Cut Throat Cricket",
      short: "Punkte für die Gegner",
      description: "Cricket, bei dem Punkte den Gegnern schaden",
      rules: () =>
        "Wie Cricket, aber deine weiteren Treffer geben allen Punkte, die die Zahl noch nicht geschlossen haben. Wer alles schließt und die wenigsten Punkte hat, gewinnt.",
    },
  } as Record<ModeId, ModeTexts>,

  // The games on the Play tab: X01 is 301, 501 or 701, and Cut Throat is a Cricket rule.
  families: {
    x01: { name: "X01", short: "301, 501, 701" },
    cricket: { name: "Cricket", short: "15 bis 20, Bull" },
    clock: { name: "Around the Clock", short: "1 bis 20" },
  },

  warmup: {
    expand: "Übungsscheibe öffnen",
    keyboard: "Links und rechts wählen die Zahl, oben und unten den Ring. Mit der Eingabetaste werfen.",
    aim: "Tippen zum Werfen, ziehen zum Zielen. Außerhalb der Scheibe loslassen zum Abbrechen.",
    drill: "Trainingsziel",
    targets: { free: "Frei", double: "Doppel", triple: "Triple", bull: "Bull" },
    hits: "Treffer",
    visits: "Aufnahmen",
    average: "Ø 3 Darts",
    best: "Beste Runde",
    history: "Letzte Aufnahmen",
    clear: "Zurücksetzen",
    confirm: "Diese Übung zurücksetzen?",
    resetHint: "Nur die Würfe für dieses Ziel werden gelöscht. Gespeicherte Spiele bleiben erhalten.",
    solo: "Einzeltraining",
    record: "Wähle ein Spiel für deine Trainingsstatistik. Aufwärmwürfe zählen separat.",
    progress: "Mein Trainingsverlauf",
  },
  night: {
    addSeat: (name: string) => `${name} hinzufügen`,
    freeSeat: (name: string) => `Entferne einen Spieler, um ${name} hinzuzufügen.`,
    typeGuest: "Gastnamen eingeben",
    showCode: "QR-Code anzeigen",
    players: "Spieler",
    standings: "Rangliste",
    quick: "Schnellstart",
    edit: "Ändern",
    practice: "Training",
    choose: "Spieler wählen",
    friends: "Mit Freunden",
    guest: "Auf diesem Gerät",
    game: "Neues Spiel",
    start: "Start",
    menu: "Menü",
    pause: "Pause",
    board: "Am Board",
    match: "Partie",
    sound: "Töne & Ansage",
    storage: "Spiele & Daten",
    watch: "Zuschauen",
    join: "Mitspielen",
    move: "Übergeben",
    history: "Aufnahmen",
    reconstruction: "Aus den Würfen rekonstruiert",
    zoom: "Nahansicht",
    full: "Ganzes Board",
    latest: "Letzte Partie",
    confirm: "Partie verwerfen?",
    pending: "Beim Start ersetzt die neue Partie das pausierte Spiel.",
    local: "Spielt an diesem Gerät oder melde dich an, um Freunde hinzuzufügen.",
    pick: "Spieler hinzufügen",
    account: "Konto & Datenschutz",
    ready: "Dein Board ist bereit",
    next: "Wurfreihenfolge",
    help: "Info & Datenschutz",
    practiceHint: "Übungen & Solo",
    player: "Spieler",
    share: "Ergebnis teilen",
    recent: "Zuletzt gespielt",
  },

  play: {
    welcome: "Dein Spiel beginnt hier.",
    welcomeDetail: "Ein guter Wurf ist nur einen Tipp entfernt.",
    moment: "Dein Moment am Board",
    headline: "Bereit für die nächste Runde?",
    firstHeadline: "Bereit für den ersten Wurf?",
    firstDetail: "Wähle dein Spiel und leg los.",
    practiceHint: "Tippe auf die Scheibe zum Üben",
    pausedHeadline: "Dein Spiel wartet.",
    pickGame: "Wähle dein Spiel",
    startX01: "X01 spielen",
    practiceBoard: "Übungsscheibe",
    practiceBoardLabel: "Übungsscheibe. Tippe irgendwo auf die Scheibe, um einen Dart zu werfen.",
    hit: {
      bull: "Bullseye, 50",
      outerBull: "Single Bull, 25",
      miss: "Scheibe verfehlt",
      triple: (n: number, score: number) => `Triple ${n}, ${score}`,
      double: (n: number, score: number) => `Double ${n}, ${score}`,
    },
    visitTotal: (total: number) => `Aufnahme gesamt ${total}.`,
    newGame: "Neues Spiel",
    again: { title: "Letztes Spiel", start: "Nochmal spielen", change: "Ändern" },
    resumeTitle: (title: string) => `Laufendes Spiel: ${title}`,
    resumeLeg: (mode: string, leg: string) => `${mode}, ${leg}`,
    resumeOn: (name: string, target: string) => `${name} auf ${target}`,
    discard: "Verwerfen",
  },

  setup: {
    title: "Neues Spiel",
    players: "Spieler in Wurfreihenfolge",
    shuffle: "Mischen",
    move: (name: string) => `${name} verschieben`,
    remove: (name: string) => `${name} entfernen`,
    placeholder: (n: number) => `Spieler ${n}`,
    addPlayer: "Spieler hinzufügen",
    duplicate: "Zwei Spieler heißen gleich. Ändere einen der Namen.",
    solo: "Allein: üben und Statistik verfolgen.",
    order: "Ziehen, um die Reihenfolge zu ändern.",
    recent: "Zuletzt gespielt",
    rules: "Regeln",
    startScore: "Startpunkte",
    doubleIn: "Double In",
    doubleInHint: "Gezählt wird ab dem ersten Double oder Bull",
    doubleOut: "Double Out",
    doubleOutHint: "Mit einem Double oder dem Bull beenden",
    cutThroat: "Cut Throat",
    cutThroatHint: "Weitere Treffer bringen den Gegnern Punkte, die wenigsten gewinnen",
    bullFinish: "Mit dem Bull beenden",
    bullFinishHint: "Nach der 20 das Bull treffen, um zu gewinnen",
    legsToWin: "Legs zum Sieg",
    legsPerSet: "Legs pro Satz",
    legsHint: (n: number) => (n === 1 ? "Ein Leg entscheidet das Spiel" : `Wer zuerst ${n} Legs gewinnt, gewinnt das Spiel`),
    legsSetHint: (n: number) => `Wer zuerst ${n} Legs gewinnt, gewinnt den Satz`,
    sets: "Sätze",
    noSets: "Keine",
    setsHint: (n: number) => (n === 1 ? "Gespielt wird nur in Legs" : `Wer zuerst ${n} Sätze gewinnt, gewinnt das Spiel`),
    nextLeg: "Nächstes Leg beginnt",
    alternate: "Abwechselnd",
    loser: "Verlierer",
    alternateHint: "Die Spieler beginnen abwechselnd",
    loserHint: "Mugs away: Wer das Leg verloren hat, beginnt",
    start: "Spiel starten",
  },

  game: {
    leave: "Spiel verlassen",
    allVisits: "Alle Aufnahmen",
    options: "Spieloptionen",
    scores: "Spielstand",
    scoreEntry: "Punkteingabe",
    entry: "Eingabe",
    perDart: "Pro Dart",
    perVisit: "Pro Aufnahme",
    legOf: (leg: number, toWin: number) => `Leg ${leg}, First to ${toWin}`,
    // A leg by its place in the game: "Leg 3", or "Satz 2, Leg 1" when the game has sets.
    legName: ({ set, leg }: { set: number | null; leg: number }) => (set ? `Satz ${set}, Leg ${leg}` : `Leg ${leg}`),
    formatLegs: (n: number) => `First to ${n} Legs`,
    formatSets: (sets: number, legs: number) => `First to ${sets} Sätze à ${legs} Legs`,
    withBull: "mit Bull",
    doubleIn: "Double In",
    doubleOut: "Double Out",
    singleOut: "Single Out",
    cutThroat: "Punkte gehen an die Gegner",
    cricket: "15 bis 20 und Bull schließen",
    clockBull: "1 bis 20, dann das Bull",
    clock: "1 bis 20 der Reihe nach",
  },

  board: {
    legs: (n: number) => (n === 1 ? "1 Leg" : `${n} Legs`),
    legsWon: (won: number, needed: number) => `${won} von ${needed} Legs gewonnen`,
    sets: (n: number) => (n === 1 ? "1 Satz" : `${n} Sätze`),
    setsWon: (won: number, needed: number) => `${won} von ${needed} Sätzen gewonnen`,
    avg: (value: string) => `Ø ${value}`,
    last: (total: number) => `Zuletzt ${total}`,
    bust: "Überworfen",
    left: (score: number) => `noch ${score}`,
    throwing: "ist dran",
    leftGame: "hat das Spiel verlassen",
    points: (n: number) => `${n} Punkte`,
    pointsHeader: "Punkte",
    marks: (n: number) => (n === 1 ? "1 Treffer" : `${n} Treffer`),
    noMarks: "keine Treffer",
    closed: "zu",
    closedList: (targets: string) => `${targets} zu`,
    partial: (n: number, target: string) => `${n} auf ${target}`,
    and: " und ",
    aimFor: (name: string) => `Ziel für ${name}`,
    on: (target: string) => `auf ${target}`,
    finished: "Fertig",
  },

  visit: {
    toThrow: (name: string) => `${name} ist dran`,
    toThrowIn: (name: string, leg: string) => `${name} ist dran, ${leg}`,
    needsDouble: (name: string) => `${name} ist dran, braucht ein Double`,
    legPrefix: (leg: string) => `${leg}: `,
    correctDart: (n: number) => `Dart ${n}: den richtigen Wert tippen`,
    correctTotal: (name: string) => `Richtige Summe für ${name} eingeben`,
    whichDart: (name: string) => `Welcher Dart von ${name} war falsch?`,
    summary: (name: string, result: string) => `${name}: ${result}`,
    noScoreResult: "0 Punkte",
    hitsOf: (hits: number, thrown: number) => `${hits} von ${thrown} getroffen`,
    correctThis: (summary: string) => `${summary}. Diese Aufnahme korrigieren`,
    dartSlot: (n: number, label: string) => `Dart ${n}, ${label}. Zum Korrigieren tippen`,
    total: "Aufnahme",
    correctedTotal: "Korrigierte Summe",
    checkout: "Checkout",
    checkoutRoute: (route: string) => `Checkout ${route}`,
    typedBust: (score: number) => `Überworfen, bleibt bei ${score}`,
    typedNoFinish: (score: number) => `Kein Finish von ${score}`,
  },

  keypad: {
    double: "Double",
    triple: "Triple",
    // The rest of the visit missed: "2×" over the word for a miss.
    restCount: (n: number) => `${n}×`,
    restLabel: (n: number) => `Rest der Aufnahme daneben: ${darts(n)} mit 0 Punkten`,
    missLabel: "Daneben, 0 Punkte",
    bullLabel: "Bull, 50",
    outerBullLabel: "Single Bull, 25",
    deleteDigit: "Ziffer löschen",
    enter: (typed: string) => (typed ? `${typed} eintragen` : "Eintragen"),
    quickTotal: (n: number) => `${n} eintragen`,
    zeroOrBust: ["0 Punkte", "oder überworfen"],
    zeroOrBustLabel: "Null Punkte oder überworfen",
    checkoutQuestion: (score: string) => `Checkout ${score}! Wie viele Darts?`,
    atDoubleQuestion: "Wie viele Darts aufs Double?",
    closedByAll: ", von allen geschlossen",
    closedScores: ", geschlossen, bringt Punkte",
    hit: "Treffer",
    hitTarget: (target: number) => (target === 25 ? "Bull getroffen" : `${target} getroffen`),
    missTarget: (target: number) => (target === 25 ? "Bull verfehlt" : `${target} verfehlt`),
  },

  callout: { bust: "Überworfen", nineMarks: "9 Treffer" },

  leg: {
    wins: (name: string) => `${name} gewinnt das Leg`,
    winsSet: (name: string) => `${name} gewinnt den Satz`,
    // A leg won in the fewest darts possible: the nine-darter in 501.
    perfect: (dartsUsed: number) => PERFECT_LEGS[dartsUsed] ?? "Perfektes Leg",
    perfectDetail: (name: string, dartsUsed: number, dart: string | null) =>
      `${name} gewinnt das Leg mit ${darts(dartsUsed)}${dart ? `, Checkout auf ${dart}` : ""}`,
    checkedOut: (score: number, dart: string | null, dartsUsed: number) =>
      `Checkout ${score}${dart ? ` auf ${dart}` : ""} mit ${darts(dartsUsed)}`,
    closedBoard: (dartsUsed: number) => `Alles geschlossen mit ${darts(dartsUsed)}`,
    aroundBoard: (dartsUsed: number) => `Einmal rum mit ${darts(dartsUsed)}`,
    next: (name: string) => `Nächstes Leg, ${name} beginnt`,
    nextSet: (name: string) => `Nächster Satz, ${name} beginnt`,
    setsHeader: "Sätze",
    legsHeader: "Legs",
    review: "Aufnahmen ansehen",
  },

  result: {
    complete: "Spiel beendet",
    wins: (name: string) => `${name} gewinnt`,
    legScore: (a: number, b: number) => `${a} – ${b} in Legs`,
    setScore: (a: number, b: number) => `${a} – ${b} in Sätzen`,
    perfect: (name: string, by: string | null, leg: string | null) => `${name}${by ? ` von ${by}` : ""}${leg ? ` in ${leg}` : ""}!`,
    statistic: "Statistik",
    stats: {
      average: "3-Dart-Average",
      first9: "First-9-Average",
      highestVisit: "Beste Aufnahme",
      highestCheckout: "Bestes Checkout",
      checkoutRate: "Checkout-Quote",
      tons180: "180er",
      tons140: "140+",
      tons100: "100+",
      setsWon: "Gewonnene Sätze",
      legsWon: "Gewonnene Legs",
      maxes: "180 / 140+ / 100+",
      darts: "Geworfene Darts",
      marksPerRound: "Treffer pro Runde",
      points: "Punkte",
      hitRate: "Trefferquote",
    },
    // Column heads where every player has a row: the full name is read out with each.
    short: {
      average: "Ø",
      first9: "First 9",
      highestCheckout: "Finish",
      checkoutRate: "Quote",
      marksPerRound: "MPR",
      points: "Punkte",
      darts: "Darts",
      hitRate: "Quote",
      legsWon: "Legs",
      setsWon: "Sätze",
    },
    rematch: "Revanche",
    newGame: "Neues Spiel",
    undoDart: "Rückgängig",
    visits: "Aufnahmen",
    visitsLabel: "Alle Aufnahmen ansehen",
    // Under the result's small Rangliste button: one short word, it never wraps.
    leaderboard: "Rangliste",
    share: "Teilen",
    shareText: (line: string) => `${line}. Gezählt mit BlueLine Darts.`,
    imageFooter: "Gezählt mit BlueLine Darts",
    allStats: "Statistik",
    allStatsDescription: "Alle Werte dieses Spiels.",
    // The sheet with the areas' pieces, and its button in the top bar on a phone in landscape.
    more: "Mehr zum Ergebnis",
    moreLabel: (count: number) => `Mehr zum Ergebnis, ${count} Einträge`,
  },

  sheets: {
    leave: {
      title: "Spiel verlassen?",
      description: "Der Spielstand bleibt auf diesem Gerät gespeichert. Unter Spielen kannst du später weitermachen.",
      save: "Speichern und verlassen",
      discard: "Spiel beenden ohne Speichern",
      stay: "Weiterspielen",
    },
    history: {
      title: "Aufnahmen",
      description: "Tippe auf eine Aufnahme, um sie zu korrigieren. Alles danach wird neu berechnet.",
      empty: "Noch keine Aufnahmen.",
      leg: (leg: string, winner: string | null) => (winner ? `${leg}, gewonnen von ${winner}` : `${leg}, läuft`),
      totalOf: (dartsUsed: number) => `Summe, ${darts(dartsUsed)}`,
      corrected: "Korrigiert",
      kept: "Ergebnis wie gespielt",
    },
    thrower: {
      title: (name: string) => `${name} jetzt werfen lassen?`,
      legStart: "Wenn jemand anderes dieses Leg beginnt, zum Beispiel nach dem Ausbullen.",
      wrongPlayer: "Wenn der falsche Spieler dran war. Danach geht es der Reihe nach weiter.",
      confirm: (name: string) => `${name} wirft jetzt`,
    },
    correction: {
      changesLeg: (leg: string) => `Das ändert ${leg}`,
      apply: "Korrektur übernehmen?",
      keptDescription: (leg: string, winner: string) =>
        `Mit dem korrigierten Wert würde ${leg} nicht so enden, wie es gespielt wurde. Nach den Darts-Regeln bleibt ein beendetes Leg bestehen: ${winner} kann Sieger bleiben, nur die Statistik wird korrigiert.`,
      droppedDescription: (dropped: number) =>
        `Die Aufnahme endet jetzt früher, deshalb zählen ${darts(dropped)} danach nicht mehr und werden entfernt. Rückgängig holt sie zurück.`,
      keepWinner: (name: string) => `${name} bleibt Sieger`,
      rescore: (leg: string, dropped: number) => `${leg} neu werten${dropped > 0 ? `, entfernt ${darts(dropped)} danach` : ""}`,
      applyButton: "Korrektur übernehmen",
    },
    options: {
      title: "Spieloptionen",
      leavingTitle: "Wer hört auf?",
      restartTitle: (leg: string) => `${leg} neu starten?`,
      leavingDescription: "Die Punkte bleiben in der Statistik und die anderen spielen weiter. Rückgängig holt den Spieler zurück.",
      restartDescription: "Alle Darts dieses Legs werden gelöscht und das Leg beginnt neu. Rückgängig holt sie zurück.",
      restartLeg: "Dieses Leg neu starten",
      playerLeaves: "Ein Spieler hört auf",
      restartButton: "Leg neu starten",
      // Over the entries areas add (lib/shell/registry.ts): other devices joining the game.
      devices: "Mit anderen Geräten",
      tip: "Falscher Dart? Antippen und korrigieren. Falscher Spieler? Seinen Spielstand antippen.",
    },
  },

  preferences: {
    sounds: "Töne",
    soundsHint: "Ein Klack pro Dart, eine Fanfare beim Checkout",
    caller: "Ansager",
    callerHint: "Sagt Punkte und Rest an, auf Englisch wie im Profi-Darts",
    askAtDouble: "Darts aufs Double abfragen",
    askAtDoubleHint: "Für eine genaue Checkout-Quote",
  },

  leaderboard: {
    title: "Rangliste",
    // Under a name two rows share (a guest seat and a profile, say): which one this is.
    withProfile: "Mit Profil",
    guestHere: "Gast auf diesem Gerät",
    // The three areas of the tab: this device's games, the clubs' tables, the tournaments.
    section: "Bereich",
    sectionShort: { device: "Lokal", friends: "Freunde", clubs: "Clubs", tournaments: "Turniere" },
    sections: { device: "Hier gespielt", friends: "Freunde", clubs: "Clubs", tournaments: "Turniere" },
    filter: "Spielart",
    filters: { all: "Alle Spielarten", x01: "X01", cricket: "Cricket", clock: "Clock" },
    period: "Zeitraum",
    periods: { today: "Heute", days30: "30 Tage", year: "Dieses Jahr", all: "Alle Zeiten" },
    more: "Mehr",
    sorts: { winRate: "Nach Siegquote", wins: "Nach Siegen", average: "Nach Ø 3 Darts" },
    // The sentence under the controls says what the list counts: where, when, how many, from when on.
    scope: (period: string, games: number, players: number, imported = false) =>
      `Spiele gegen andere auf diesem Gerät${imported ? " und importierte" : ""}, ${period}: ${games === 1 ? "1 Spiel" : `${games} Spiele`}, ${players === 1 ? "1 Spieler" : `${players} Spieler`}.`,
    scopePeriods: { today: "heute", days30: "letzte 30 Tage", year: "dieses Jahr", all: "alle Zeiten" },
    minGames: (n: number) => `In der Wertung ab ${n} Spielen.`,
    rankedBy: { winRate: "Platz nach Siegquote.", wins: "Platz nach Siegen.", average: "Platz nach Ø 3 Darts." },
    // For VoiceOver: the rank and the big figure, named.
    rank: (n: number) => `Platz ${n}`,
    noRank: "ohne Platz",
    figureNames: { winRate: "Siegquote", wins: "Siege", average: "Ø 3 Darts" },
    otherDevices: "Deine Spiele von anderen Geräten zählen mit.",
    emptySeats: (n: number) => (n === 1 ? "In 1 Spiel saß ein leerer Platz; der zählt nicht als Spieler." : `In ${n} Spielen saß ein leerer Platz; der zählt nicht als Spieler.`),
    today: (time: string) => `Heute, ${time}`,
    yesterday: (time: string) => `Gestern, ${time}`,
    won: (name: string) => `Sieg für ${name}`,
    against: (mode: string, names: string) => `${mode} gegen ${names}`,
    player: "Spieler",
    you: "Du",
    yourPlace: (rank: number) => `Du: Platz ${rank}`,
    yourPlaceUnranked: "Du: noch nicht in der Wertung",
    gamesWins: (games: number, wins: number) => `${games === 1 ? "1 Spiel" : `${games} Spiele`} · ${wins === 1 ? "1 Sieg" : `${wins} Siege`}`,
    unranked: "Noch nicht in der Wertung",
    average: "Ø 3 Darts",
    averageShort: "Ø",
    unknown: "nicht erfasst",
    emptyTitle: "Noch kein Spiel gegen andere",
    emptyAll: "Beende ein Spiel mit zwei oder mehr Spielern, dann stehen alle in der Rangliste.",
    emptyFilter: "In diesem Zeitraum gibt es keine Spiele dieser Art gegen andere.",
    emptyAction: "Spiel starten",
    emptyShowAll: "Alle Spiele anzeigen",
    recent: "Letzte Spiele",
    // The two areas other parts of the app fill in; what the tab says while they have nothing.
    friendsOffTitle: "Freunde sind hier nicht eingeschaltet",
    friendsOffText: "Diese Ausgabe der App kommt ohne Freunde. Deine Spiele und Clubs bleiben, wie sie sind.",
    clubsEmptyTitle: "Du bist in keinem Club",
    clubsEmptyText: "Die Saisontabellen deiner Clubs stehen hier, sobald du Mitglied bist.",
    clubsOpen: "Clubs ansehen",
    tournamentsEmptyTitle: "Noch kein Turnier gespielt",
    tournamentsEmptyText: "Deine Platzierungen stehen hier, sobald du mit deinem Profil in einem Turnier gespielt hast.",
    tournamentsOpen: "Turniere ansehen",
  },

  settings: {
    title: "Einstellungen",
    duringGame: "Im Spiel",
    scoreEntry: "Eingabe bei 301, 501 und 701",
    scoreEntryHint: "Auch im Spiel unter ••• umstellbar",
    askAtDoubleHint: "Nach Aufnahmen auf ein Finish, für eine genaue Checkout-Quote",
    app: "App",
    homeScreenApp: "App auf dem Home-Bildschirm",
    installed: "Installiert",
    installHint: "Öffnet im Vollbild und funktioniert offline",
    install: "Installieren",
    iosShare: ["Tippe in Safari auf", "Teilen."],
    iosAdd: ["Wähle", "„Zum Home-Bildschirm“."],
    manual: "Wähle im Browser-Menü „App installieren“ oder „Zum Startbildschirm hinzufügen“.",
    guide: "Schritt-für-Schritt-Anleitung",
    appInstalledFooter: "Spiele und Rangliste sind auf diesem Gerät gespeichert und funktionieren ohne WLAN.",
    appFooter: "Installiere die App, damit Spiele und Rangliste auf diesem Gerät bleiben. Browser löschen Website-Daten oft nach einigen Wochen ohne Besuch.",
    language: "Sprache",
    languageSystem: "Automatisch",
    appearance: "Darstellung",
    themes: { dark: "Dunkel", light: "Hell", system: "Automatisch" },
    leaderboard: "Rangliste",
    leaderboardFooter: "Ergebnisse werden auf diesem Gerät gespeichert. Mit Profil bleiben deine Spiele auch auf deinen anderen Geräten.",
    savedGames: "Gespeicherte Spiele",
    reset: "Rangliste zurücksetzen",
    resetTitle: "Rangliste zurücksetzen?",
    resetDescription: (n: number) =>
      `Das löscht ${n === 1 ? "das gespeicherte Spiel" : `alle ${n} gespeicherten Spiele`} der Rangliste auf diesem Gerät und lässt sich nicht rückgängig machen. Mit Profil bleiben deine Spiele in deinem Profil und auf deinen anderen Geräten.`,
    resetConfirm: "Zurücksetzen",
    about: "Über die App",
  },

  undoBanner: { ended: "Spiel beendet" },

  fallback: {
    errorTitle: "Bounce-out",
    errorMessage: "Da ist etwas danebengegangen. Dein Spiel ist gespeichert.",
    backToGame: "Zurück zum Spiel",
    newGame: "Neues Spiel starten",
    notFoundTitle: "Daneben",
    notFoundMessage: "Diese Seite gibt es nicht. Zum Spiel ist es nur ein Tipp.",
    goTo: (name: string) => `Zu ${name}`,
    unsupportedTitle: "Neuerer Browser nötig",
    unsupportedMessage: (name: string) =>
      `${name} läuft auf iPhone und iPad ab iOS 16 und in aktuellen Versionen von Chrome, Edge und Firefox.`,
  },

  meta: {
    title: "BlueLine Darts: kostenloser Darts-Zähler für 501 & Cricket",
    tagline: "Kostenloser Darts-Zähler für Handy und Tablet",
    description:
      "Kostenlose Darts-App für Handy und Tablet: 501, 301, Cricket und Around the Clock für 1 bis 6 Spieler. Mit Checkout-Wegen, Statistik und Rangliste. Offline nutzbar.",
    keywords: [
      "Darts Zähler",
      "Darts App",
      "Darts Punkte zählen",
      "Darts Rechner",
      "501 Darts",
      "Darts Checkout Tabelle",
      "Cricket Darts",
      "Around the Clock Darts",
      "Darts Scoreboard",
      "kostenlose Darts App",
      "Darts App Tablet",
      "dart scorer",
      "darts scoring app",
    ],
    features: [
      "501, 301 und 701 mit Double In und Double Out",
      "Cricket und Cut Throat Cricket",
      "Around the Clock",
      "1 bis 6 Spieler, Legs und Sätze",
      "Checkout-Wege für jedes Finish",
      "Eingabe pro Dart oder pro Aufnahme",
      "Korrigieren und Rückgängig",
      "3-Dart-Average, First-9-Average, Checkout-Quote",
      "Rangliste",
      "Offline nutzbar, installierbar",
    ],
    freelance: (name: string) => `${name} ist offen für Freelance-Aufträge, vom kleinen privaten Projekt bis zu größeren Vorhaben.`,
    jobTitle: "Freelance-Entwickler",
    imageAlt:
      "BlueLine Darts auf dem Handy vor einer leuchtenden Dartscheibe: ein 501-Spiel mit Mia auf 81 und dem Checkout-Weg T19, D12.",
  },

  about: {
    title: "Über die App",
    back: "Zähler",
    metaTitle: "Über die App, Regeln und FAQ",
    metaDescription:
      "So funktioniert BlueLine Darts: Regeln für 501, Cricket, Cut Throat Cricket und Around the Clock, die App installieren und offline spielen, und wer sie gemacht hat.",
    install: "Web-App installieren",
    installCaption: "Im Vollbild spielen und auch offline zählen.",
    openScorer: "Zum Zähler",
    howItWorks: "So geht’s Schritt für Schritt",
    installedNote: "Alles bereit: Öffne BlueLine vom Home-Bildschirm, mit oder ohne WLAN.",
    facts: ["Kostenlos, ohne Konto", "Funktioniert offline", "1 bis 6 Spieler"],
    howToPlay: "So wird gespielt",
    // The X01 games share one entry; the other games use their rules from `modes`.
    x01: {
      name: "501, 301 und 701",
      rules: `${X01_BASICS} Mit Double Out muss der letzte Dart ein Double oder das Bull treffen, mit Double In zählt erst das erste Double. 301 ist das kurze Spiel, 701 das lange für größere Gruppen.`,
    },
    questions: "Fragen",
    faq: [
      { q: "Ist BlueLine Darts kostenlos?", a: "Ja. Kein Konto, keine Werbung und keine In-App-Käufe." },
      { q: "Funktioniert es offline?", a: "Ja. Auf dem Home-Bildschirm installiert, öffnet es und zählt auch ohne WLAN." },
      { web: true, q: "Wie installiere ich es?", a: "Auf dem iPhone oder iPad kannst du BlueLine Darts im App Store laden oder in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“ tippen. Android: im Menü „App installieren“. Computer: das Installieren-Symbol in der Adressleiste." },
      {
        q: "Wo werden meine Spiele gespeichert?",
        a: "Nur auf deinem Gerät. Das laufende Spiel wird nach jedem Dart gespeichert, ein geschlossener Tab oder ein leerer Akku verliert nichts.",
      },
      {
        q: "Wie korrigiere ich einen falschen Wert?",
        a: "Tippe den falschen Dart in der Aufnahme an und wähle den richtigen Wert. Alle früheren Aufnahmen findest du hinter dem Uhr-Symbol oben, und Rückgängig geht immer einen Schritt zurück.",
      },
      { q: "Wie viele können mitspielen?", a: "Eins bis sechs. Allein ist es ein Training mit deiner Statistik." },
    ],
    madeBy: (name: string, partner: string) => `Gemacht von ${name} und ${partner}`,
    authorNote: [
      "Hi, ich bin DrShift. Ich habe BlueLine Darts entworfen und gebaut.",
      "Ich bin offen für Freelance-Aufträge, vom kleinen privaten Projekt bis zu größeren Vorhaben. Du hast eine Idee für eine App oder Website? Melde dich.",
    ],
    contact: (name: string) => `${name} auf GitHub kontaktieren`,
    source: "Quellcode auf GitHub",
  },

  install: {
    title: "App installieren",
    appStore: "Im App Store laden",
    webAlternative: "Oder die Web-App zum Home-Bildschirm hinzufügen",
    description: "Danach öffnet BlueLine im Vollbild und zählt ohne WLAN.",
    device: "Gerät",
    thisDevice: "Dieses Gerät",
    platforms: { ios: "iPhone, iPad", android: "Android", desktop: "Computer" },
    guideFor: (platform: string) => `Installieren auf ${platform}`,
    step: (n: number, of: number) => `Schritt ${n} von ${of}`,
    installed: "Installiert",
    offlineReady: "Offline bereit",
    qrTitle: "Am Board spielen?",
    qrText: (name: string) => `Scanne den Code mit der Handykamera, um ${name} dort zu öffnen. Dann den Schritten für dein Handy folgen.`,
    qrLabel: "QR-Code, der BlueLine Darts öffnet",
    steps: {
      ios: [
        { title: "Auf Teilen tippen", text: "Tippe in Safari auf Teilen. Unter iOS 26 steckt es im •••-Menü neben der Adressleiste, auf dem iPad oben rechts." },
        { title: "„Zum Home-Bildschirm“ tippen", text: "Scrolle in der Liste nach unten, falls du es nicht gleich siehst." },
        { title: "„Hinzufügen“ tippen", text: "Lass den Namen BlueLine. Falls „Als Web-App öffnen“ erscheint, lass es eingeschaltet." },
        { title: "Vom Home-Bildschirm spielen", text: "Öffne BlueLine über das Symbol: im Vollbild und auch ohne WLAN." },
      ],
      android: [
        { title: "Menü öffnen", text: "Tippe in Chrome oben rechts auf ⋮. In Samsung Internet unten auf ≡." },
        { title: "„App installieren“ tippen", text: "Auf manchen Handys heißt es „Zum Startbildschirm hinzufügen“." },
        { title: "„Installieren“ tippen", text: "BlueLine landet auf dem Startbildschirm und in der App-Übersicht." },
        { title: "Vom Startbildschirm spielen", text: "Öffne BlueLine über das Symbol: im Vollbild und auch ohne WLAN." },
      ],
      desktop: [
        {
          title: "Installieren in der Adressleiste",
          text: "In Chrome oder Edge rechts in der Adressleiste auf das Installieren-Symbol klicken. In Safari auf dem Mac: Ablage, dann „Zum Dock hinzufügen“.",
        },
        { title: "„Installieren“ klicken", text: "BlueLine öffnet sich in einem eigenen Fenster, wie jede App." },
        { title: "Wie jede App starten", text: "BlueLine findest du im Dock, im Startmenü oder im Launchpad. Funktioniert auch ohne Internet." },
      ],
    },
    // Words inside the step pictures, as the phone or browser would show them in this language.
    picture: {
      copy: "Kopieren",
      cancel: "Abbrechen",
      addBookmark: "Lesezeichen",
      addToHome: "Zum Home-Bildschirm",
      addToFavourites: "Zu Favoriten",
      add: "Hinzufügen",
      homeScreenName: "Name auf dem Home-Bildschirm",
      openAsWebApp: "Als Web-App öffnen",
      worksOffline: "Offline nutzbar",
      newTab: "Neuer Tab",
      history: "Verlauf",
      installApp: "App installieren",
      settings: "Einstellungen",
      installQuestion: "App installieren?",
      install: "Installieren",
      labels: {
        "ios-share": "Safari auf dem iPhone, der Teilen-Knopf ist markiert",
        "ios-add": "Das Teilen-Menü, „Zum Home-Bildschirm“ ist markiert",
        "ios-confirm": "Der Bildschirm „Zum Home-Bildschirm“, der Knopf „Hinzufügen“ ist markiert",
        "home-screen": "Ein Home-Bildschirm mit dem markierten BlueLine-Symbol, offline nutzbar",
        "android-menu": "Chrome auf Android, der Menü-Knopf ist markiert",
        "android-install": "Das Chrome-Menü, „App installieren“ ist markiert",
        "android-confirm": "Der Installieren-Dialog, der Knopf „Installieren“ ist markiert",
        "desktop-install": "Eine Browser-Adressleiste, das Installieren-Symbol ist markiert",
        "desktop-confirm": "Das Installieren-Fenster, der Knopf „Installieren“ ist markiert",
        "desktop-dock": "Ein Dock mit dem markierten BlueLine-Symbol",
      },
    },
  },

  // Areas added for profiles, devices, clubs, tournaments and payments (one file each).
  shell: shellDe,
  data: dataDe,
  profile: profileDe,
  devices: devicesDe,
  backup: backupDe,
  sync: syncDe,
  live: liveDe,
  clubs: clubsDe,
  tournaments: tournamentsDe,
  badges: badgesDe,
  payments: paymentsDe,
}
