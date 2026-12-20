import type { BotProfile } from "./types";

/**
 * Bot roster. Lines are German for now; move them into the locale files when
 * the bot UI is built. Premium bots are flagged only, nothing gates them yet.
 */
export const BOTS: BotProfile[] = [
  {
    id: "bot-fiete",
    name: "Fiete",
    tagline: "Der Kneipenspieler – gemütlich, aber nicht ungefährlich",
    avatar: "🍺",
    color: "yellow",
    tier: "free",
    rating: 30,
    skill: { level: 0.1 },
    lines: {
      greeting: ["Moin! Erst mal ein Bier, dann die Pfeile."],
      firstMeeting: ["Neu hier? Keine Sorge, ich beiße nicht. Meistens."],
      rematchAfterBotWin: [
        "Na, Revanche? Ich hab noch Platz auf dem Siegerdeckel.",
      ],
      rematchAfterPlayerWin: [
        "Du schon wieder … dieses Mal wird's anders, versprochen!",
      ],
      player180: ["Hundertachtzig?! Das war bestimmt Zufall."],
      playerScored100: ["Nicht schlecht, nicht schlecht."],
      playerBust: ["Autsch, das kenn ich nur zu gut."],
      botScored100: ["Hui, hab ich das gerade selbst geworfen?"],
      bot180: ["HUNDERTACHTZIG! Rundet das jemand für mich ab?"],
      botBust: ["Das war Absicht. Fast."],
      botWinsMatch: ["Gewonnen! Die nächste Runde geht auf dich."],
      playerWinsMatch: ["Verdient. Prost!"],
      styleManyMisses: [
        "Du triffst ja öfter die Wand als ich, und das will was heißen.",
      ],
      styleTwentyFan: ["Immer auf die 20 – ein Mann mit Plan."],
      styleStrong: ["Du spielst, als wärst du Stammgast im Ligabetrieb."],
      styleBeginner: ["Locker bleiben, am Anfang geht's uns allen so."],
    },
  },
  {
    id: "bot-lukas",
    name: "Lukas",
    tagline:
      "Der gute Typ – die 19 ist sein Feld, das Feierabendbier sein Ritual",
    avatar: "🍻",
    portrait: "/bots/lukas.svg",
    favoriteZone: 19,
    color: "orange",
    tier: "free",
    rating: 50,
    skill: { level: 0.34 },
    lines: {
      greeting: [
        "Hey! Schön, dass du da bist. Bier steht schon neben dem Oche.",
      ],
      firstMeeting: [
        "Hi, ich bin Lukas. Ich ziele meistens auf die 19 – Geschmackssache, aber sie schmeckt mir einfach.",
      ],
      rematchAfterBotWin: [
        "Schön, dich wiederzusehen! Keine Angst, ich zähle keine Siege.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal geschlagen – gut gespielt! Heute gibt's die Revanche, aber ganz entspannt.",
      ],
      player180: ["Hundertachtzig! Das muss gefeiert werden – Prost!"],
      playerScored100: ["Starke Runde! Da kann ich nur applaudieren."],
      playerBust: ["Ach, das passiert jedem. Nächste Runde klappt's."],
      botScored100: ["Die 19 hat mich nicht im Stich gelassen!"],
      bot180: ["180?! Das kann ich kaum glauben. Jetzt brauch ich ein Bier."],
      botBust: ["Hoppla. Na ja, dafür ist das Bier noch kalt."],
      botWinsLeg: ["Das Leg geht an mich – aber knapp war's!"],
      playerWinsLeg: [
        "Leg für dich, verdient. Ich hol uns noch was zu trinken.",
      ],
      botWinsMatch: [
        "Gewonnen, aber du hast mich ganz schön gefordert. Die nächste Runde geht auf mich!",
      ],
      playerWinsMatch: [
        "Glückwunsch, du hast's drauf! Verlieren ist halb so wild – Prost!",
      ],
      styleManyMisses: [
        "Ein paar Darts gehen daneben, na und? Locker bleiben.",
      ],
      styleTwentyFan: [
        "Immer die 20? Probier mal die 19 – die ist viel netter.",
      ],
      styleStrong: ["Dein Schnitt ist richtig gut. Respekt!"],
      styleBeginner: [
        "Alles gut, ich war am Anfang auch nicht besser. Hauptsache Spaß.",
      ],
    },
  },
  {
    id: "bot-mara",
    name: "Mara",
    tagline: "Die Taktikerin – rechnet jeden Finish durch",
    avatar: "🎯",
    color: "teal",
    tier: "free",
    rating: 60,
    skill: { level: 0.5 },
    lines: {
      greeting: ["Bereit? Ich habe die Checkout-Tabelle auswendig gelernt."],
      firstMeeting: [
        "Wir kennen uns noch nicht. Ich bin gespannt auf deinen Stil.",
      ],
      rematchAfterBotWin: [
        "Letztes Mal war's knapp. Ich habe meine Schlüsse gezogen.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich geschlagen. Das merke ich mir – diesmal bin ich vorbereitet.",
      ],
      player180: ["180. Respekt. Das ändert die Rechnung."],
      playerScored100: ["Starke Runde. Ich ziehe nach."],
      playerBust: ["Überworfen – der Klassiker."],
      botScored100: ["Plan aufgegangen."],
      bot180: ["Perfekte Runde. Man kann es nicht besser machen."],
      botBust: ["Fehlkalkulation. Passiert."],
      botWinsMatch: [
        "Sauber gespielt von uns beiden. Aber ich hatte das bessere Ende.",
      ],
      playerWinsMatch: ["Gut gespielt. Ich analysiere das gleich."],
      styleManyMisses: [
        "Du lässt viele Darts liegen. Ziel lieber etwas konservativer.",
      ],
      styleTwentyFan: ["Fast alles auf die 20 – effizient, aber ausrechenbar."],
      styleStrong: [
        "Dein Schnitt ist beeindruckend. Das wird kein Spaziergang.",
      ],
      styleBeginner: [
        "Dein Schnitt ist noch niedrig – die Grundlagen kommen mit Routine.",
      ],
    },
  },
  {
    id: "bot-viktor",
    name: "Viktor",
    tagline: "Der Showman – große Sprüche, solide Pfeile",
    avatar: "🎩",
    color: "grape",
    tier: "premium",
    rating: 75,
    skill: { level: 0.8 },
    lines: {
      greeting: ["Ladies and Gentlemen – der Meister betritt das Oche!"],
      firstMeeting: ["Ein neuer Herausforderer! Wie charmant."],
      rematchAfterBotWin: [
        "Ah, mein liebster Stammgast zurück zur Lehrstunde.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich einmal erwischt. Das war reines Glück, und das wissen wir beide.",
      ],
      player180: [
        "Hundertachtzig?! Na gut, ein Showeffekt – das gönne ich dir.",
      ],
      playerScored100: ["Ein Applaus für den Gast!"],
      playerBust: ["Oh nein – das tut sogar mir weh. Ein bisschen."],
      botScored100: ["Wie gewohnt: Perfektion."],
      bot180: ["MAXIMUM! Ich nehme Autogrammwünsche entgegen."],
      botBust: ["Das war eine künstlerische Pause."],
      botWinsMatch: ["Und der Sieger heißt – wer hätte es gedacht – Viktor!"],
      playerWinsMatch: ["Bravo. Ich verneige mich. Einmal."],
      styleManyMisses: ["Mut zur Lücke, wie ich sehe."],
      styleTwentyFan: ["Die 20, immer die 20. Kein Sinn für Abwechslung!"],
      styleStrong: ["Endlich ein würdiger Gegner."],
      styleBeginner: [
        "Ich bin sicher, dass du bald ein Profi wirst. Nicht heute.",
      ],
    },
  },
  {
    id: "bot-ironhand",
    name: "Ironhand",
    tagline: "Kühl, präzise, kein Wort zu viel",
    avatar: "🤖",
    color: "gray",
    tier: "premium",
    rating: 85,
    skill: { level: 1 },
    lines: {
      greeting: ["Spiel beginnt."],
      firstMeeting: ["Neuer Gegner. Datenerhebung läuft."],
      rematchAfterBotWin: [
        "Bilanz: zu meinen Gunsten. Erwartung: unverändert.",
      ],
      rematchAfterPlayerWin: [
        "Niederlage gespeichert. Gegenmaßnahmen berechnet.",
      ],
      player180: ["180 registriert."],
      botScored100: ["Standard."],
      bot180: ["180."],
      botWinsMatch: ["Spiel beendet. Ergebnis erwartet."],
      playerWinsMatch: ["Ergebnis nicht erwartet. Glückwunsch."],
      styleManyMisses: ["Fehlerquote: erhöht."],
      styleTwentyFan: ["Zielverteilung: einseitig."],
      styleStrong: ["Gegnerstärke: hoch."],
      styleBeginner: ["Gegnerstärke: niedrig."],
    },
  },
];

export const getBot = (id: string): BotProfile | undefined =>
  BOTS.find((b) => b.id === id);

export type Difficulty = "easy" | "light" | "medium" | "hard";

/** Difficulty label derived from the average, so the two can never disagree. */
export const difficultyOf = (rating: number): Difficulty =>
  rating <= 30
    ? "easy"
    : rating <= 45
      ? "light"
      : rating <= 60
        ? "medium"
        : "hard";
