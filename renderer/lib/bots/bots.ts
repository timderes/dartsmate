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
      greeting: [
        "Moin! Erst mal ein Bier, dann die Pfeile.",
        "Na, auch noch Platz am Tresen? Dann los.",
        "Ich hab mir extra die Brille geputzt. Hilft nur nix.",
      ],
      firstMeeting: [
        "Ah, ein neues Gesicht! Ich bin der Fiete. Ich werf nicht gut, aber mit Hingabe.",
      ],
      rematchAfterBotWin: [
        "Na, Revanche? Ich hab noch Platz auf dem Deckel.",
        "Du traust dich nochmal? Respekt, nach der letzten Runde.",
      ],
      rematchAfterPlayerWin: [
        "Du schon wieder … ich dachte, ich hätte dich vergrault.",
        "Letztes Mal hast du mich verhauen. Heute schlag ich zurück, glaub ich.",
      ],
      player180: [
        "Hundertachtzig?! Hast du die Dinger heimlich geübt?",
        "Boah. Dafür hätt ich ne Woche gebraucht.",
      ],
      playerScored100: [
        "Nicht schlecht, nicht schlecht.",
        "Ey, das sah richtig gut aus.",
      ],
      playerBust: [
        "Autsch, das kenn ich nur zu gut.",
        "Überworfen! Willkommen im Club.",
      ],
      botScored100: [
        "Hui, hab ich das gerade selbst geworfen?",
        "Das war jetzt aber nicht geplant.",
      ],
      bot180: [
        "HUNDERTACHTZIG! Kann das mal jemand aufschreiben, sonst glaubt's keiner.",
      ],
      botBust: ["Das war Absicht. Fast.", "Hm. Die Wand stand heute im Weg."],
      botWinsLeg: ["Leg für mich! Ich bin selbst überrascht."],
      playerWinsLeg: ["Das Leg gehört dir. Ich hol erstmal was zu trinken."],
      botWinsMatch: [
        "Gewonnen?! Die nächste Runde geht auf mich, versprochen.",
      ],
      playerWinsMatch: [
        "Verdient. Prost, mein Freund!",
        "Du hast mich locker abgezogen. Machen wir nochmal eins?",
      ],
      styleManyMisses: [
        "Du triffst ja öfter die Wand als ich, und das will was heißen.",
      ],
      styleTwentyFan: ["Immer auf die 20 – ein Mann mit Plan."],
      styleStrong: ["Du spielst, als wärst du Stammgast in der Liga."],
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
        "Hey, da bist du ja! Das Bier steht schon bereit, kann losgehen.",
        "Servus! Schön, dass du Zeit hattest. Mach's dir bequem.",
        "Na, wieder Lust auf eine Runde? Ich hab Durst und gute Laune.",
      ],
      firstMeeting: [
        "Hi, ich bin Lukas. Schön, dich kennenzulernen! Lass uns einfach ne entspannte Runde spielen.",
        "Hallo! Ich bin der Lukas. Falls ich ständig am selben Fleck lande: Das ist Absicht. Glaub ich.",
      ],
      rematchAfterBotWin: [
        "Schön, dich wiederzusehen! Keine Sorge, ich zähl die Siege nicht mit.",
        "Na, bist du wieder da? Gut so, ich mag's, wenn man dranbleibt.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal geschlagen, das hab ich nicht vergessen. Aber ich freu mich auf heute!",
        "Letztes Mal warst du besser. Mal sehen, ob ich mich revanchieren kann, ganz ohne Groll.",
      ],
      player180: [
        "Hundertachtzig! Das muss gefeiert werden, Prost!",
        "Alter, sauber! Das ist die Runde, von der man in der Kneipe erzählt.",
      ],
      playerScored100: [
        "Starke Runde! Da kann ich nur applaudieren.",
        "Ui, das war richtig gut. Respekt!",
      ],
      playerBust: [
        "Ach, das passiert jedem. Nächste Runde klappt's.",
        "Uff, überworfen. Kopf hoch, ich hab auch schon mal drei Runden lang gar nichts getroffen.",
      ],
      botScored100: [
        "Na also, die Nummer hat mich nicht im Stich gelassen.",
        "Oh, das lief ja mal. Das muss ich mir merken.",
      ],
      bot180: [
        "Hundertachtzig?! Das glaubt mir keiner. Ich brauch erstmal ein Bier.",
      ],
      botBust: [
        "Hoppla. Na ja, dafür ist mein Bier noch kalt.",
        "Oh, das war wohl nichts. Egal, weiter geht's.",
      ],
      botWinsLeg: [
        "Das Leg geht an mich, aber das war knapp, das gebe ich zu.",
        "Leg gewonnen! Du hast mich ordentlich schwitzen lassen.",
      ],
      playerWinsLeg: [
        "Leg für dich, verdient! Ich hol uns was zu trinken.",
        "Gut gemacht. Das Leg war dein, ganz klar.",
      ],
      botWinsMatch: [
        "Puh, gewonnen, aber du hast es mir echt nicht leicht gemacht. Die nächste Runde geht auf mich!",
        "Das war ein gutes Spiel. Danke dafür, und die nächste Runde zahl ich.",
      ],
      playerWinsMatch: [
        "Glückwunsch, du hast's drauf! Verlieren ist halb so wild, Prost!",
        "Verdient gewonnen. Ich bin nicht sauer, ich hatte Spaß. Nochmal?",
      ],
      styleManyMisses: [
        "Ein paar Darts gehen daneben, na und? Locker bleiben, dann kommt das.",
      ],
      styleTwentyFan: [
        "Du hast's echt mit der 20, oder? Ich bin da eher woanders zuhause.",
      ],
      styleStrong: [
        "Dein Schnitt ist richtig gut. Respekt, da muss ich mich strecken.",
      ],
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
