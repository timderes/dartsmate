import { ROSTER } from "./roster";
import type { BotProfile } from "./types";

/**
 * Bot roster. Lines are German for now; move them into the locale files when
 * the bot UI is built. Premium bots are flagged only, nothing gates them yet.
 */
const CORE: BotProfile[] = [
  {
    id: "bot-fiete",
    name: "Fiete",
    country: "DE",
    portrait: "/bots/fiete.svg",
    chatty: 0.3,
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
      playerGoodRound: ["Ordentlich, ordentlich.", "Das ging flott, was?"],
      playerPoorRound: [
        "Macht nix, ich werf auch oft daneben.",
        "Ein Schluck Bier hilft da immer.",
      ],
      botGoodRound: ["Na, das hab ich selbst nicht erwartet."],
      botPoorRound: [
        "Tja. Ist halt Kneipenniveau.",
        "Der Pfeil wollte wohl lieber ans Bier.",
      ],
      botDartTriple: ["Hoppla, Triple!"],
      botDartMiss: [
        "Wand getroffen. Immerhin etwas.",
        "Na ja, Hauptsache der Pfeil steckt irgendwo.",
      ],
      smallTalk: [
        "Hier bei uns an der Küste ist's immer windig, das erklärt meine Würfe.",
        "Ich spiel seit dreißig Jahren in derselben Kneipe. Das Board kennt mich.",
        "Wenn ich gewinn, gibt's ne Runde. Passiert nicht oft, aber das Prinzip steht.",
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
    country: "DE",
    chatty: 0.4,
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
      playerGoodRound: ["Schöne Runde!", "Läuft bei dir, nice."],
      playerPoorRound: [
        "Halb so wild, das nächste Mal klappt's.",
        "Ach komm, das war nur ein Ausrutscher.",
      ],
      botGoodRound: ["Sauber, das war ne gute Runde für mich."],
      botPoorRound: [
        "Naja, ich hab zu viel ans Bier gedacht.",
        "Die 19 hat heute keine Lust.",
      ],
      botDartTriple: ["Triple! Die 19 liebt mich.", "Na, wer sagt's denn!"],
      botDartMiss: [
        "Knapp vorbei, die 19 war heute zickig.",
        "Autsch, das war nix.",
      ],
      smallTalk: [
        "Weißt du, warum ich auf die 19 werf? Bauchgefühl. Und weil die 20 jeder nimmt.",
        "Nach dem Spiel gibt's ein Bier, das ist mein Ritual.",
        "Ich hab mal mit Kumpels ein Turnier im Garten gemacht, die 19 war immer meine.",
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
];

export const BOTS: BotProfile[] = [...CORE, ...ROSTER].sort(
  (a, b) => a.rating - b.rating,
);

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
