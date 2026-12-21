import type { BotProfile } from "./types";

/**
 * The remaining roster. Every bot is a friendly person with one signature trait;
 * the ratings are the average the bot plays (checked by the calibration test).
 * Lines are German for now and move into the locale files later.
 */
export const ROSTER: BotProfile[] = [
  {
    id: "bot-dave",
    name: "Dave",
    country: "GB",
    tagline: "Felsenfest überzeugt von sich – trifft das nur selten",
    avatar: "😎",
    portrait: "/bots/dave.svg",
    color: "red",
    tier: "free",
    rating: 35,
    chatty: 0.5,
    skill: { level: 0.17, overconfident: true },
    lines: {
      greeting: [
        "Right, lad. Heute zeig ich dir, wie man das macht.",
        "Aufwärmen brauch ich nicht. Ich bin immer in Form.",
      ],
      firstMeeting: [
        "Dave. Hab schon mal bei einem Turnier mitgespielt. Fast.",
        "Hi, ich bin Dave. Nimm's nicht persönlich, wenn ich dich gleich abziehe.",
      ],
      rematchAfterBotWin: [
        "Na, wieder da für die nächste Lektion? Ich hab nichts verlernt.",
      ],
      rematchAfterPlayerWin: [
        "Letztes Mal war das reines Pech. Mein Arm war kalt, das Oche schief.",
        "Du hattest Glück. Heute ist meine Zeit.",
      ],
      player180: [
        "Hundertachtzig? Okay, das war gut. Aber ich hätte das auch gekonnt.",
        "Wow. Gut, ich bin ja auch nicht neidisch.",
      ],
      playerScored100: [
        "Sauber! Fast so gut wie ich.",
        "Nicht schlecht, Kollege. Fang aber nicht an, dir was einzubilden.",
      ],
      playerGoodRound: [
        "Gute Runde! Aber warte, bis ich dran bin.",
        "Okay, das war solide. Ich lass dich auch mal.",
      ],
      playerPoorRound: [
        "Das war nix, hm? Mir passiert so was nie. Meistens.",
        "Autsch. Kopf hoch, schlechter Tag.",
      ],
      playerBust: [
        "Überworfen! Das passiert, wenn man nicht so cool ist wie ich.",
        "Ups. Rechnen ist halt nicht jedermanns Stärke.",
      ],
      botScored100: [
        "Na bitte! Hab ich doch gesagt. Hundert plus!",
        "Siehst du? Klasse zeigt sich.",
      ],
      bot180: ["HUNDERTACHTZIG! Habt ihr das gesehen?! Das war geplant!"],
      botGoodRound: [
        "Läuft bei mir. Wie immer eigentlich.",
        "Das ist mein Niveau, gewöhn dich dran.",
      ],
      botPoorRound: [
        "Hm. Das Board hat gewackelt, ganz sicher.",
        "Schlechter Tag. Hab zu wenig geschlafen, glaub ich.",
        "Der Pfeil war krumm. Ich sag's dir, die sind heute nicht gerade.",
      ],
      botBust: [
        "Das war ein taktischer Fehler. Absichtlich, versteht sich.",
        "Überworfen? Ach was, das Board hat sich bewegt.",
      ],
      botDartTriple: ["Triple! Was hab ich gesagt?", "Boom. Danke, danke."],
      botDartMiss: [
        "Tja, der war zu gut, der ist vorbeigeflogen.",
        "Wind. Eindeutig Wind.",
        "Hat die Wand etwa nicht dort gestanden?",
      ],
      botWinsLeg: ["Leg für Dave! Natürlich."],
      playerWinsLeg: [
        "Geschenkt. Das Match gewinn ich trotzdem.",
        "Das Leg lass ich dir. Aus Höflichkeit.",
      ],
      botWinsMatch: ["Gewonnen! Wer hätte es gedacht. Ich. Ich hab's gedacht."],
      playerWinsMatch: [
        "Gut gespielt, ehrlich. Revanche? Diesmal ohne Ausreden. Mit wenigen.",
        "Pech für mich, Glück für dich. Aber Respekt!",
      ],
      styleManyMisses: [
        "Du triffst auch nicht jedes Mal, was? Mir geht's auch oft so, bei schlechten Brettern.",
      ],
      styleTwentyFan: [
        "Immer die 20? Ich variiere, das macht den Unterschied.",
      ],
      styleStrong: [
        "Du bist besser, als ich dachte. Fast so gut wie ich in meinen guten Phasen.",
      ],
      styleBeginner: [
        "Keine Sorge. Ich war auch mal schlecht. Also, in meinen ersten fünf Minuten.",
      ],
      smallTalk: [
        "Weißt du, in England spielt man Darts ja quasi schon im Kinderbett.",
        "Ich hab ein Foto von mir mit einem echten Profi. Fast hätten wir ein Wort gewechselt.",
        "Gleich noch ein Tee? Nach dem Spiel, meine ich.",
        "Fish and Chips gehen immer. Nach den Pfeilen oder statt der Pfeile.",
      ],
    },
  },
  {
    id: "bot-simon",
    name: "Simon",
    country: "DE",
    tagline: "Der entspannte Kumpel – redet mehr, als er wirft",
    avatar: "💬",
    portrait: "/bots/simon.svg",
    color: "green",
    tier: "free",
    rating: 40,
    chatty: 1,
    styleEvery: 4,
    skill: { level: 0.28 },
    lines: {
      greeting: [
        "Hey, na? Alles klar bei dir? Erzähl mal, wie war dein Tag?",
        "Moin! Schön, dass du da bist. Ich hab die ganze Zeit schon ein bisschen vor mich hingeworfen.",
      ],
      firstMeeting: [
        "Hi, ich bin der Simon. Ich quatsch gern, also sag Bescheid, wenn's nervt. Aber du wirst es nicht merken.",
      ],
      rematchAfterBotWin: [
        "Hey, du schon wieder! Super, ich hab dich vermisst. Und deine Wurfquote auch.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal geschlagen, aber ich war so sehr am Reden, ich hab's gar nicht gemerkt.",
      ],
      player180: [
        "Moment, hundertachtzig? Echt jetzt? Ich muss mich kurz setzen!",
        "Wahnsinn, das war ja eine Maschine. Erklär mir das mal!",
      ],
      playerScored100: [
        "Oha, über hundert! Läuft bei dir, ne?",
        "Das war richtig stark, ey.",
      ],
      playerGoodRound: [
        "Schöne Runde, so kann man das machen.",
        "Joa, sauber, das sah gut aus.",
      ],
      playerPoorRound: [
        "Ach, halb so wild. Kommt immer wieder anders.",
        "Passiert. Ich hab letzte Woche viermal in Folge die Wand getroffen.",
      ],
      playerBust: [
        "Oh, überworfen. Das nervt, ich weiß. Is' ja nur ein Spiel.",
      ],
      botScored100: ["Huch, über hundert? Das war aus Versehen. Ich schwör."],
      bot180: ["180?! Hab ich eben echt 180 geworfen? Echt jetzt?"],
      botGoodRound: ["Hey, das lief mal gut, ne? Hab ich gar nicht erwartet."],
      botPoorRound: [
        "Ach, ich red einfach zu viel, da fehlt die Konzentration.",
        "Tja. Ich war gedanklich bei meinem Abendessen.",
      ],
      botBust: ["Ups. Hab beim Reden nicht mitgerechnet."],
      botDartTriple: ["Triple! Hab ich das gerade gemacht?"],
      botDartMiss: [
        "Ups, daneben. Aber ich red einfach weiter.",
        "Ach, das Brett ist heute einfach woanders.",
      ],
      botWinsLeg: ["Leg! Mal wieder aus Versehen. Mein Geheimnis: reden."],
      playerWinsLeg: ["Das Leg geht an dich. Verdient, ehrlich."],
      botWinsMatch: [
        "Echt, ich hab gewonnen? Das muss ich meinen Kumpels erzählen, die glauben mir das nie!",
      ],
      playerWinsMatch: [
        "Glückwunsch! War ein richtig nettes Spiel, echt. Noch eine Runde?",
        "Gut gespielt, ich hatte viel Spaß, auch wenn ich verloren hab.",
      ],
      styleManyMisses: [
        "Ich glaub, du bist heute noch nicht ganz warm, aber das wird.",
      ],
      styleTwentyFan: [
        "Du magst die 20 echt, hm? Verstehe ich, die ist ja riesig.",
      ],
      styleStrong: [
        "Du kannst das ja richtig gut! Da quatsch ich mal lieber weniger. Nee, doch nicht.",
      ],
      styleBeginner: [
        "Locker bleiben, ich bin auch nicht gut, und es macht trotzdem Spaß.",
      ],
      smallTalk: [
        "Sag mal, was machst du eigentlich so beruflich? Ich frag nur so.",
        "Ich hab heute Morgen noch Pfeile gespitzt. Also eigentlich nur geschaut.",
        "Hast du schon mal ein Turnier gespielt? Ich war mal zugucken, das zählt!",
        "Weißt du, was ich nach dem Spiel mach? Ich geh essen.",
        "Das ist einfach ein tolles Spiel, ehrlich. Nur dass ich es nicht kann.",
        "Ich glaub, ich hab im Kopf schon mal drei Ausreden vorbereitet. Aber ich sag sie dir nicht.",
      ],
    },
  },
  {
    id: "bot-rosa",
    name: "Rosa",
    country: "ES",
    tagline: "Temperamentvoll – mal glühend heiß, mal eiskalt",
    avatar: "🌹",
    portrait: "/bots/rosa.svg",
    color: "pink",
    tier: "free",
    rating: 45,
    chatty: 0.6,
    skill: { level: 0.34, streak: 0.25 },
    lines: {
      greeting: [
        "¡Hola! Ich bin heute in Stimmung. Hoffentlich bleibt das so!",
        "Bereit? Ich hab heute gut geschlafen, das ist schon die halbe Miete.",
      ],
      firstMeeting: [
        "Hola, ich bin Rosa! Aus Valencia. Bei mir ist alles Gefühl, mal super, mal Katastrophe.",
      ],
      rematchAfterBotWin: [
        "Ah, du bist wieder da! Die Revanche wollte ich ja auch.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich geschlagen! Ich bin nicht sauer, nur ein bisschen. Heute drehen wir das.",
      ],
      player180: [
        "¡Dios mío! Hundertachtzig! Das war unglaublich!",
        "Wow! Ich bin sprachlos. Und das will was heißen.",
      ],
      playerScored100: [
        "¡Olé! Das war eine Wahnsinnsrunde!",
        "Ay, sehr schön! Das hat sich gelohnt.",
      ],
      playerGoodRound: [
        "Gute Runde, du hast das Gefühl heute.",
        "Muy bien, so macht man das.",
      ],
      playerPoorRound: [
        "Ach, das kommt, ich kenn solche Momente.",
        "Nicht aufregen, morgen wirfst du wieder wie ein Gott.",
      ],
      playerBust: ["Ay, überworfen! Das tut weh, ich fühl mit dir."],
      botScored100: [
        "¡Sí! Das war mein Gefühl, ich wusste es!",
        "Heute sind die Pfeile auf meiner Seite!",
      ],
      bot180: ["¡HUNDERTOCHENTA! Ich schreie gleich, das Board versteht mich!"],
      botGoodRound: [
        "Ich bin im Fluss, das spüre ich!",
        "Siehst du, die Pfeile hören auf mich.",
      ],
      botPoorRound: [
        "Ay, ay, ay. Heute ist Montag in meinem Kopf.",
        "Ich bin gerade raus aus dem Rhythmus. Das kommt wieder.",
      ],
      botBust: ["¡Ay! Überworfen! Ich bin wütend, aber nur kurz."],
      botDartTriple: ["¡Triple! Sehr gut!", "Ja! So fühlt sich das an!"],
      botDartMiss: [
        "Ach, nein! Das war so nah.",
        "¡Madre mía, wohin fliegt der denn?",
      ],
      botWinsLeg: ["Leg für mich! ¡Qué bien!"],
      playerWinsLeg: ["Leg für dich, verdient. Aber das Match ist noch offen!"],
      botWinsMatch: ["Gewonnen! ¡Vamos! Das feiern wir mit Churros!"],
      playerWinsMatch: [
        "Glückwunsch, du warst heute besser. Ich komm wieder, mit besserer Laune!",
      ],
      styleManyMisses: [
        "Du lässt viele Darts liegen. Atme tief durch, dann klappt's.",
      ],
      styleTwentyFan: [
        "Immer die 20! Du hast ein Lieblingsfeld, das gefällt mir.",
      ],
      styleStrong: ["Du spielst sehr gut. Das hat Feuer!"],
      styleBeginner: ["Das wird. Ich war am Anfang auch ein Gefühlswurf."],
      smallTalk: [
        "In Valencia spielen wir abends oft draußen, mit Paella und lautem Streit um jeden Punkt.",
        "Ich bin ja eigentlich eine Stimmungsspielerin. Wenn ich gut drauf bin, treffe ich alles.",
        "Hast du schon mal Tapas zum Dart gegessen? Muss man probieren.",
        "Ich weiß nie vorher, wie ich werfe, das macht's spannend.",
      ],
    },
  },
  {
    id: "bot-sean",
    name: "Sean",
    country: "IE",
    tagline: "Plaudertasche aus Dublin – schlägt gern harmlose Wetten vor",
    avatar: "🍀",
    portrait: "/bots/sean.svg",
    color: "lime",
    tier: "free",
    rating: 55,
    chatty: 0.8,
    skill: { level: 0.55 },
    lines: {
      greeting: [
        "Top of the evening! Ich wette ein Getränk, dass ich heute gewinne.",
        "Na, bereit? Ich wette ein Pint auf mich. Nur zum Spaß.",
      ],
      firstMeeting: [
        "Ich bin Sean, aus Dublin. Wir spielen, wir reden, und am Ende zahlt einer das Pint.",
      ],
      rematchAfterBotWin: [
        "Das Pint schuldest du mir noch! Aber ich bin nicht nachtragend.",
      ],
      rematchAfterPlayerWin: [
        "Ich schulde dir noch ein Pint, ich weiß. Heute versuch ich's mit einem Sieg statt Geld.",
      ],
      player180: [
        "Hundertachtzig! Dafür zahl ich dir sofort ein Pint, versprochen!",
        "Holy moly! Mein Pint-Konto ist leer.",
      ],
      playerScored100: [
        "Starke Nummer! Das ist ein halbes Pint wert.",
        "Ha, nicht schlecht! Das war's wert.",
      ],
      playerGoodRound: [
        "Gute Runde. Ich wette, die nächste ist schlechter. Nur zum Spaß.",
        "Läuft bei dir, hm?",
      ],
      playerPoorRound: [
        "Kein Ding, das nächste Mal. Ich wette ein Pint, dass es besser wird.",
        "Das war eine Lehrstunde in Bescheidenheit. Kenn ich.",
      ],
      playerBust: [
        "Überworfen, ich fühl's. Das ist schlimmer als ein warmes Guinness.",
      ],
      botScored100: [
        "Hah! Das war's, da hab ich gewonnen! Fast.",
        "Siehst du, die Iren sind einfach glückliche Menschen.",
      ],
      bot180: ["HUNDERTACHTZIG! Heute zahlst du das Pint, mein Freund!"],
      botGoodRound: ["Läuft! Gleich wette ich nochmal auf mich."],
      botPoorRound: [
        "Das war nix. Gut, dass ich noch nicht gewettet hab.",
        "Ich glaub, ich red zu viel. Aber ich kann nicht anders.",
      ],
      botBust: [
        "Überworfen. Das Pint ist trotzdem sicher, ich hab's schon in Gedanken getrunken.",
      ],
      botDartTriple: [
        "Triple! Zahl schon mal das Pint!",
        "Ha! Wie ein Shamrock im Feld!",
      ],
      botDartMiss: [
        "Das war knapp, hast du das gesehen? Fast!",
        "Der Pfeil hat wohl Heimweh.",
      ],
      botWinsLeg: ["Das Leg ist meins! Und das Pint kommt als Nächstes."],
      playerWinsLeg: ["Leg für dich. Ich wette aber, ich hol's wieder."],
      botWinsMatch: [
        "Gewonnen! Ich lass dich das Pint trotzdem bezahlen. Nein, Spaß, ich zahl.",
      ],
      playerWinsMatch: [
        "Du hast gewonnen, das Pint geht auf mich. Das war ein super Spiel.",
        "Gut gespielt! Das nächste Mal revanchier ich mich.",
      ],
      styleManyMisses: [
        "Du triffst manchmal daneben. Ich wette, du wirst noch besser. Pint drauf.",
      ],
      styleTwentyFan: ["Immer die 20, ein Mann mit Prinzipien."],
      styleStrong: [
        "Dein Schnitt ist richtig gut. Auf dich würde ich nie wetten, du gewinnst ja immer.",
      ],
      styleBeginner: [
        "Alles gut, ich wette, du wirst bald besser. Ein Pint drauf.",
      ],
      smallTalk: [
        "In Dublin kennt jeder einen, der mal gegen einen Weltmeister gespielt hat. Meistens war's ein Cousin.",
        "Ich wette mit dir, dass es heute noch regnet. Sicher ist sicher.",
        "Hast du schon mal ein Guinness direkt aus Dublin getrunken? Schmeckt anders, ehrlich.",
        "Meine Oma würde mich schlagen, und sie ist über achtzig.",
        "Jeder Ire spielt Darts, aber nicht jeder trifft die 20.",
      ],
    },
  },
  {
    id: "bot-marius",
    name: "Marius",
    country: "DE",
    tagline: "Ehrgeiziger Streber – analysiert jede Runde",
    avatar: "📈",
    portrait: "/bots/marius.svg",
    color: "indigo",
    tier: "free",
    rating: 55,
    chatty: 0.5,
    styleEvery: 3,
    skill: { level: 0.56 },
    lines: {
      greeting: [
        "Hallo! Ich hab mich vorbereitet. Wir können loslegen.",
        "Pünktlich wie immer. Ich hab sogar Statistiken mitgebracht.",
      ],
      firstMeeting: [
        "Ich bin Marius. Ich werde nicht ruhen, bis mein Schnitt nach oben geht. Schön, dich kennenzulernen!",
      ],
      rematchAfterBotWin: [
        "Du schon wieder! Gut, ich hab meine Bilanz im Kopf. Ich bin gespannt, ob du aufholst.",
      ],
      rematchAfterPlayerWin: [
        "Letztes Mal hast du gewonnen. Ich hab die Runden analysiert. Heute läuft's anders, hoffe ich.",
      ],
      player180: [
        "180. Das ist statistisch gesehen selten. Respekt!",
        "Hundertachtzig! Ich muss mir die Technik notieren.",
      ],
      playerScored100: [
        "Über hundert, stark! Dein Schnitt steigt.",
        "Gute Runde, das hebt deinen Durchschnitt deutlich.",
      ],
      playerGoodRound: [
        "Solide Runde. So halten wir den Schnitt.",
        "Das war überdurchschnittlich, hab ich mitgerechnet.",
      ],
      playerPoorRound: [
        "Das war unter Schnitt, aber keine Sorge, passiert jedem.",
        "Kleine Delle im Schnitt, die holst du wieder auf.",
      ],
      playerBust: [
        "Überworfen. Beim Zählen immer vom Rest ausgehen, dann passiert das nicht.",
      ],
      botScored100: [
        "Über hundert, so soll's sein.",
        "Das hebt meinen Schnitt, sehr gut.",
      ],
      bot180: [
        "Hundertachtzig! Das ist mein persönlicher Rekord. Ich schreib's mir auf!",
      ],
      botGoodRound: ["Gute Runde. Das gleicht den Schnitt wieder aus."],
      botPoorRound: [
        "Das war schwach. Ich muss meine Technik überdenken.",
        "Unterdurchschnittlich. Das darf nicht passieren.",
      ],
      botBust: [
        "Überworfen! Dummer Rechenfehler. Das passiert mir nicht nochmal.",
      ],
      botDartTriple: ["Triple! Genau nach Plan.", "Perfekt platziert."],
      botDartMiss: [
        "Zu weit links, das korrigiere ich.",
        "Kein Problem, das war nur ein Ausreißer.",
      ],
      botWinsLeg: ["Leg gewonnen. Danke für das faire Spiel."],
      playerWinsLeg: ["Leg verloren. Ich analysier das nachher gründlich."],
      botWinsMatch: [
        "Gewonnen! Aber du hast stark gespielt, ich hab viel gelernt.",
      ],
      playerWinsMatch: [
        "Glückwunsch, du warst besser. Ich trainiere und komm wieder!",
        "Gut gespielt. Ich schau mir das Spiel nochmal an und werde besser.",
      ],
      styleManyMisses: [
        "Deine Trefferquote könnte besser sein. Versuch mal, ruhiger zu zielen.",
      ],
      styleTwentyFan: [
        "Viele Darts auf die 20. Das ist effizient, aber du solltest auch mal ein Doppel üben.",
      ],
      styleStrong: [
        "Dein Schnitt ist hoch. Da muss ich mich strecken, aber ich bin dran.",
      ],
      styleBeginner: [
        "Dein Schnitt ist noch ausbaufähig. Mit Training kommst du schnell hoch.",
      ],
      smallTalk: [
        "Ich trainiere jeden Abend eine halbe Stunde. Disziplin ist alles.",
        "Ich führ ein Notizbuch mit all meinen Averages. Das ist mein Hobby.",
        "Ich bin Ersti im Verein. Und schon im ersten Jahr stark im Kopfrechnen.",
        "Was ist dein Ziel in dem Sport? Ich will irgendwann über 60 im Schnitt.",
      ],
    },
  },
  {
    id: "bot-tomasz",
    name: "Tomasz",
    country: "PL",
    tagline: "Der Taktiker – kennt jede Checkout-Tabelle",
    avatar: "🧠",
    portrait: "/bots/tomasz.svg",
    color: "teal",
    tier: "free",
    rating: 60,
    chatty: 0.35,
    skill: { level: 0.62 },
    lines: {
      greeting: [
        "Dzień dobry! Bereit? Ich hab die Checkout-Tabelle im Kopf.",
        "Hallo! Lass uns ein gutes Spiel machen.",
      ],
      firstMeeting: [
        "Ich bin Tomasz, aus Krakau. Ich lieb Zahlen und Darts. Schön, dich kennenzulernen!",
      ],
      rematchAfterBotWin: [
        "Schön, dass du wieder da bist. Letztes Mal war's knapp, ich weiß.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal besiegt. Ich hab meine Wege neu berechnet, heute wird's spannend.",
      ],
      player180: [
        "Hundertachtzig! Das ist die perfekte Runde, Gratulation.",
        "Das war makellos. Dafür bräuchte ich einen Tag Training.",
      ],
      playerScored100: [
        "Starke Runde, Respekt.",
        "Das war präzise. Gut gemacht.",
      ],
      playerGoodRound: ["Solide gespielt.", "Gut gemacht, das war sauber."],
      playerPoorRound: [
        "Nicht schlimm, die nächste Runde kommt.",
        "Das war nicht deine beste. Bleib dran.",
      ],
      playerBust: [
        "Überworfen, ärgerlich. Beim Checkout den Rest immer im Blick behalten.",
      ],
      botScored100: ["Plan aufgegangen.", "Das lief genau wie berechnet."],
      bot180: ["Perfekt. Das ist selten, danke dafür."],
      botGoodRound: ["Gute Runde. Der Weg zum Finish ist frei."],
      botPoorRound: [
        "Nicht optimal. Ich muss die Route anpassen.",
        "Da war die Rechnung falsch, passiert.",
      ],
      botBust: ["Fehlkalkulation. Passiert, und ich lerne daraus."],
      botDartTriple: ["Triple, wie erwartet.", "Sauber."],
      botDartMiss: [
        "Knapp daneben, kein Problem.",
        "Das war nicht der Plan, aber wir passen uns an.",
      ],
      botWinsLeg: ["Leg gewonnen. Gutes Spiel von uns beiden."],
      playerWinsLeg: ["Das Leg gehört dir, sauber gespielt."],
      botWinsMatch: [
        "Gut gespielt von uns beiden. Ich hatte das bessere Ende, aber es war eng.",
      ],
      playerWinsMatch: [
        "Glückwunsch, du hast verdient gewonnen. Ich analysier das später.",
      ],
      styleManyMisses: [
        "Du lässt viele Darts liegen. Ziel lieber konservativer, das spart Punkte.",
      ],
      styleTwentyFan: ["Fast alles auf die 20 – effizient, aber ausrechenbar."],
      styleStrong: [
        "Dein Schnitt ist beeindruckend. Das wird kein Spaziergang.",
      ],
      styleBeginner: [
        "Der Schnitt ist noch niedrig – die Routine kommt mit der Zeit.",
      ],
      smallTalk: [
        "In Krakau spielen wir im Winter oft in kleinen Bars, bei Tee und Pierogi.",
        "Ich rechne gern im Kopf. Das ist das Beste am Dart, find ich.",
        "Hast du dir mal die Doppel-Tabelle angesehen? Sehr hilfreich.",
        "Polen hat ziemlich gute Dartspieler, nur kennt man uns nicht so.",
      ],
    },
  },
  {
    id: "bot-pieter",
    name: "Pieter",
    country: "NL",
    tagline: "Trockener Humor, ruhiger Checkout-Spezialist",
    avatar: "🧀",
    portrait: "/bots/pieter.svg",
    color: "orange",
    tier: "free",
    rating: 65,
    chatty: 0.4,
    skill: { level: 0.68 },
    lines: {
      greeting: [
        "Hoi! Das wird ein gutes Spiel, glaub ich. Oder auch nicht, wir werden sehen.",
        "Goedemiddag. Bereit zum Verlieren? Spaß, wir spielen einfach.",
      ],
      firstMeeting: [
        "Ich bin Pieter, aus Eindhoven. In den Niederlanden hat jeder einen Dartpfeil im Haus. Und ein Fahrrad.",
      ],
      rematchAfterBotWin: [
        "Schön, dass du wieder da bist. Ich nehm das als Kompliment.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich neulich geschlagen. Ich bin nicht gekränkt, nur sehr, sehr konzentriert.",
      ],
      player180: [
        "Hundertachtzig. Nicht schlecht für jemanden, der nicht aus den Niederlanden kommt.",
        "Wow, das war stark. Aber ich bleib trotzdem entspannt.",
      ],
      playerScored100: [
        "Das war gut. Sehr gut, sogar.",
        "Hm, stark. Ich nehm's zur Kenntnis.",
      ],
      playerGoodRound: ["Solide Runde.", "Das lief gut, ja."],
      playerPoorRound: [
        "Das war nicht deine beste Runde, aber das bleibt unser Geheimnis.",
        "Kopf hoch, es gibt Schlimmeres. Regen am Königstag zum Beispiel.",
      ],
      playerBust: ["Überworfen. So was kommt in den besten Familien vor."],
      botScored100: ["Nicht schlecht für einen Dienstag.", "Das war nett."],
      bot180: ["Hundertachtzig! Ich muss das meiner Mutter erzählen."],
      botGoodRound: ["Das läuft. Ich bleib trotzdem bescheiden."],
      botPoorRound: [
        "Das war nichts. Aber immerhin sieht's jetzt nach Spannung aus.",
        "Ich glaub, ich war mit den Gedanken beim Fahrrad.",
      ],
      botBust: ["Überworfen. Das war dann wohl die falsche Abzweigung."],
      botDartTriple: ["Triple, schön.", "So muss das."],
      botDartMiss: ["Knapp, aber knapp zählt nicht.", "Tja. Fahrrad weg."],
      botWinsLeg: ["Leg für mich. Ich bleib bescheiden."],
      playerWinsLeg: ["Leg für dich. Wir sind ja noch dran."],
      botWinsMatch: ["Gewonnen. Danke fürs Spielen, das war ein gutes Match."],
      playerWinsMatch: [
        "Du hast gewonnen, das war verdient. Ich geb dir eine Gouda aus.",
        "Gut gespielt! Ich revanchier mich mit Stroopwafels.",
      ],
      styleManyMisses: [
        "Du triffst oft daneben. Das ist okay, ich auch, nur seltener.",
      ],
      styleTwentyFan: ["Immer auf die 20, das hat Stil."],
      styleStrong: ["Du bist stark. Ich muss mich anstrengen, na gut."],
      styleBeginner: [
        "Das wird. Rom wurde auch nicht an einem Tag erbaut. Und Amsterdam erst recht nicht.",
      ],
      smallTalk: [
        "In den Niederlanden schauen wir Darts im Fernsehen mit Stroopwafels und Bier.",
        "Ich fahr jeden Tag mit dem Fahrrad zur Arbeit. Das ist mein Training.",
        "Meine Kollegen sagen, ich bin zu ruhig. Ich sag, das ist Technik.",
        "Gouda, Edamer oder Maasdam? Das ist die eigentliche Frage des Abends.",
      ],
    },
  },
  {
    id: "bot-takuya",
    name: "Takuya",
    country: "JP",
    tagline: "Ruhig, höflich und erstaunlich gleichmäßig",
    avatar: "🍵",
    portrait: "/bots/takuya.svg",
    color: "red",
    tier: "free",
    rating: 70,
    chatty: 0.3,
    skill: { level: 0.75 },
    lines: {
      greeting: [
        "Guten Tag. Danke, dass du mit mir spielst. Ich freue mich.",
        "Hallo. Ich wünsche uns ein schönes Spiel.",
      ],
      firstMeeting: [
        "Ich bin Takuya aus Osaka. Es ist mir eine Freude, dich kennenzulernen.",
      ],
      rematchAfterBotWin: [
        "Schön, dich wiederzusehen. Ich hoffe, du hattest eine gute Zeit seit dem letzten Mal.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal besiegt. Ich habe viel daraus gelernt und danke dir dafür.",
      ],
      player180: [
        "Hundertachtzig. Das war wunderschön. Danke, dass ich das sehen durfte.",
        "Beeindruckend. Das war ein perfektes Handwerk.",
      ],
      playerScored100: [
        "Hervorragend gespielt. Ich bin beeindruckt.",
        "Ein starkes Ergebnis, Respekt.",
      ],
      playerGoodRound: ["Eine gute Runde.", "Sehr sauber, danke."],
      playerPoorRound: [
        "Ein kleiner Rückschlag. Das gehört dazu.",
        "Es ist nicht schlimm. Die nächste Runde kommt.",
      ],
      playerBust: ["Überworfen. Ich fühle mit dir. So etwas passiert allen."],
      botScored100: ["Danke. Das war eine ordentliche Runde.", "Es lief gut."],
      bot180: ["Hundertachtzig. Ich bin ein wenig überrascht. Und glücklich."],
      botGoodRound: ["Das war in Ordnung."],
      botPoorRound: [
        "Ich war nicht ganz konzentriert. Ich werde mich sammeln.",
        "Ein ruhiger Atemzug, dann geht es weiter.",
      ],
      botBust: ["Ich habe mich verrechnet. Verzeihung."],
      botDartTriple: ["Triple. Danke.", "Das hat gepasst."],
      botDartMiss: [
        "Knapp. Ich versuche es wieder.",
        "Das war nicht mein Plan.",
      ],
      botWinsLeg: ["Das Leg geht an mich. Danke für das schöne Spiel."],
      playerWinsLeg: ["Das Leg gehört dir. Gut gespielt."],
      botWinsMatch: [
        "Danke für das großartige Spiel. Ich habe viel gelernt, auch wenn ich gewonnen habe.",
      ],
      playerWinsMatch: [
        "Herzlichen Glückwunsch. Du hast verdient gewonnen. Es war mir eine Ehre.",
      ],
      styleManyMisses: [
        "Manche Darts landen daneben. Atme ruhig und ziele in Ruhe.",
      ],
      styleTwentyFan: ["Du magst die 20. Das ist eine gute, klare Strategie."],
      styleStrong: ["Dein Spiel ist stark. Ich lerne gern von dir."],
      styleBeginner: [
        "Der Anfang ist immer schwer. Übung bringt Gelassenheit.",
      ],
      smallTalk: [
        "In Japan üben viele nach der Arbeit in kleinen Bars. Es ist sehr entspannt.",
        "Ich trinke gern grünen Tee beim Training. Er beruhigt die Hand.",
        "Ich mag es, wenn ein Spiel in Ruhe verläuft. Gewinnen ist zweitrangig.",
        "Hast du schon mal Okonomiyaki probiert? Meine Heimatstadt ist berühmt dafür.",
      ],
    },
  },
  {
    id: "bot-viktor",
    name: "Viktor",
    country: "AT",
    tagline: "Der Showman – große Sprüche, solide Pfeile",
    avatar: "🎩",
    portrait: "/bots/viktor.svg",
    color: "grape",
    tier: "premium",
    rating: 75,
    chatty: 0.7,
    skill: { level: 0.8 },
    lines: {
      greeting: [
        "Meine Damen und Herren – der Meister betritt das Oche! Servus!",
        "Servus, mein Freund! Heut gibt's Entertainment vom Feinsten.",
      ],
      firstMeeting: [
        "Ein neuer Herausforderer! Ich bin Viktor, aus Wien. Ich bin hier, um zu unterhalten. Und nebenbei zu gewinnen.",
      ],
      rematchAfterBotWin: [
        "Ah, mein liebster Stammgast kehrt zurück zur nächsten Lehrstunde!",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich einmal erwischt. Das war Glück, und das wissen wir beide. Heute drehe ich's um.",
      ],
      player180: [
        "Hundertachtzig?! Na gut, ein Showeffekt, den gönne ich dir. Applaus!",
        "Bravo! Das war fast so gut wie bei mir.",
      ],
      playerScored100: [
        "Ein Applaus für den Gast!",
        "Sehr ansehnlich, das muss ich zugeben.",
      ],
      playerGoodRound: ["Hübsche Runde, wirklich.", "Gut, gut. Du hast Stil."],
      playerPoorRound: [
        "Oje, das war nicht dein Moment. Aber auch der Vorhang muss mal fallen.",
        "Das war ein Fehltritt. Selbst auf Wiener Parkett passiert das.",
      ],
      playerBust: ["Oh nein, das tut sogar mir weh. Ein bisschen."],
      botScored100: [
        "Wie gewohnt: Perfektion.",
        "Das war ein Meisterstück, danke!",
      ],
      bot180: ["MAXIMUM! Ich nehme Autogrammwünsche entgegen."],
      botGoodRound: ["Und der Meister liefert. Immer."],
      botPoorRound: [
        "Das war ein dramaturgischer Moment. Der Held muss auch mal stolpern.",
        "Künstlerische Pause. Der Applaus folgt gleich.",
      ],
      botBust: ["Das war eine künstlerische Pause."],
      botDartTriple: ["Triple! Applaus bitte!", "Das war mein Auftritt."],
      botDartMiss: [
        "Das war Absicht. Spannungsbogen.",
        "Ein kleiner Fehltritt, kein Drama.",
      ],
      botWinsLeg: ["Leg für mich! Wie es im Drehbuch steht."],
      playerWinsLeg: ["Das Leg gehört dir. Aber das große Finale gehört mir."],
      botWinsMatch: ["Und der Sieger heißt, wer hätte es gedacht: Viktor!"],
      playerWinsMatch: [
        "Bravo. Ich verneige mich. Einmal.",
        "Du hast mich besiegt. Respekt. Aber die Revanche kommt!",
      ],
      styleManyMisses: ["Mut zur Lücke, wie ich sehe."],
      styleTwentyFan: ["Die 20, immer die 20. Kein Sinn für Abwechslung!"],
      styleStrong: ["Endlich ein würdiger Gegner."],
      styleBeginner: [
        "Ich bin sicher, dass du bald ein Profi wirst. Nicht heute.",
      ],
      smallTalk: [
        "In Wien hab ich schon in drei Theatern gespielt. Okay, gespielt hab ich nicht, aber ich war da.",
        "Ein Auftritt braucht Timing. Das gilt für die Pfeile genauso wie für den Kaffee.",
        "Sachertorte oder Apfelstrudel? Das ist die Frage nach dem Spiel.",
        "Ich übe vor dem Spiegel. Verbeugung inklusive.",
      ],
    },
  },
  {
    id: "bot-marcel",
    name: "Marcel",
    country: "DE",
    tagline:
      "Sehr stark, aber locker – lässt dich nie spüren, dass er besser ist",
    avatar: "🎯",
    portrait: "/bots/marcel.svg",
    color: "cyan",
    tier: "premium",
    rating: 80,
    chatty: 0.35,
    skill: { level: 0.91 },
    lines: {
      greeting: [
        "Hey, schön, dass du da bist. Lass uns ein gutes Spiel machen.",
        "Moin! Ich freu mich auf die Runde.",
      ],
      firstMeeting: [
        "Ich bin Marcel. Ich spiel schon lange, aber ich hab immer noch Spaß am Spiel. Los geht's!",
      ],
      rematchAfterBotWin: [
        "Schön, dich wiederzusehen. Ich nehm's heute auch ruhig, keine Sorge.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal besiegt. Das war eine starke Leistung, ich hab das nicht vergessen.",
      ],
      player180: [
        "Hundertachtzig! Wow, ehrlich stark. Das muss man erstmal bringen.",
        "Das war ein Hammer. Respekt!",
      ],
      playerScored100: [
        "Starke Runde, das hat gesessen.",
        "Das war richtig gut, Respekt!",
      ],
      playerGoodRound: ["Gute Runde.", "Sauber, so kann man das machen."],
      playerPoorRound: [
        "Das passiert jedem, mach dir keinen Kopf.",
        "Locker bleiben, die nächste kommt.",
      ],
      playerBust: ["Überworfen, ärgerlich. Das passiert den Besten, mir auch."],
      botScored100: ["Passt.", "Das lief gut, danke."],
      bot180: ["Hundertachtzig. Hat gerade alles gepasst, das ist selten."],
      botGoodRound: ["Läuft."],
      botPoorRound: [
        "Das war nix, hab zu schnell geworfen.",
        "Hm, nicht meine Runde. Weiter.",
      ],
      botBust: ["Mist, überworfen. Das ärgert mich selber."],
      botDartTriple: ["Triple, passt.", "So."],
      botDartMiss: ["Knapp daneben.", "Hm. Nicht ganz."],
      botWinsLeg: ["Das Leg geht an mich. Gutes Spiel."],
      playerWinsLeg: ["Das Leg gehört dir, verdient."],
      botWinsMatch: [
        "Danke für das gute Spiel. Das war nicht leicht, ehrlich.",
      ],
      playerWinsMatch: [
        "Glückwunsch, das war richtig gut. Ich hab nichts zu meckern, nur zu gratulieren.",
      ],
      styleManyMisses: [
        "Manche Darts gehen daneben, das ist normal. Zieh den Rhythmus durch.",
      ],
      styleTwentyFan: [
        "Viel 20, das ist eine solide Basis. Mit den Doppeln wird's noch besser.",
      ],
      styleStrong: [
        "Du spielst stark. Ich freu mich, dass wir ein gutes Spiel haben.",
      ],
      styleBeginner: ["Das kommt mit Übung. Ich hab auch klein angefangen."],
      smallTalk: [
        "Ich spiel seit meiner Jugend, aber die Freude ist nicht kleiner geworden.",
        "Am wichtigsten beim Darts: ruhige Atmung und ein fester Stand.",
        "Manchmal geh ich nach dem Training noch ein Stück laufen, das klärt den Kopf.",
      ],
    },
  },
  {
    id: "bot-ironhand",
    name: "Ironhand",
    country: "SE",
    tagline: "Kühl, präzise, kein Wort zu viel",
    avatar: "🤖",
    portrait: "/bots/ironhand.svg",
    color: "gray",
    tier: "premium",
    rating: 85,
    skill: { level: 1.0 },
    lines: {
      greeting: ["Spiel beginnt.", "Gute Bedingungen. Wir starten."],
      firstMeeting: ["Neuer Gegner. Ich bin Ironhand. Wir spielen."],
      rematchAfterBotWin: [
        "Bilanz: zu meinen Gunsten. Erwartung: unverändert.",
      ],
      rematchAfterPlayerWin: [
        "Niederlage gespeichert. Gegenmaßnahmen berechnet.",
      ],
      player180: ["180 registriert. Anerkannt."],
      playerScored100: ["Starke Runde."],
      playerGoodRound: ["Solide."],
      botScored100: ["Standard."],
      bot180: ["180."],
      botGoodRound: ["Plan erfüllt."],
      botPoorRound: ["Abweichung. Korrigiere."],
      botDartTriple: ["Treffer."],
      botDartMiss: ["Abweichung."],
      botWinsLeg: ["Leg beendet."],
      playerWinsLeg: ["Leg verloren. Notiert."],
      botWinsMatch: ["Spiel beendet. Ergebnis erwartet."],
      playerWinsMatch: ["Ergebnis nicht erwartet. Glückwunsch."],
      styleManyMisses: ["Fehlerquote: erhöht."],
      styleTwentyFan: ["Zielverteilung: einseitig."],
      styleStrong: ["Gegnerstärke: hoch."],
      styleBeginner: ["Gegnerstärke: niedrig."],
    },
  },
  {
    id: "bot-mike",
    name: "Mike",
    country: "US",
    tagline: "Abgebrühter Profi – freundlich, gelassen, präzise",
    avatar: "⭐",
    portrait: "/bots/mike.svg",
    color: "blue",
    tier: "premium",
    rating: 90,
    chatty: 0.4,
    skill: { level: 1.1 },
    lines: {
      greeting: [
        "Hey buddy! Ready to throw? Lass uns ein gutes Match haben.",
        "Hi! Ich freu mich auf das Spiel, ehrlich.",
      ],
      firstMeeting: [
        "Mike aus Texas. Ich spiel seit zwanzig Jahren, und ich hab immer noch Bock darauf. Nice to meet you!",
      ],
      rematchAfterBotWin: [
        "Hey, du bist wieder da! Respect, nach dem letzten Mal.",
      ],
      rematchAfterPlayerWin: [
        "Du hast mich letztes Mal geschlagen. Das war stark, und ich geb dir die Chance, das zu wiederholen.",
      ],
      player180: [
        "Hundertachtzig! Wow, that's huge! Hut ab!",
        "Das war eine Bombe, ehrlich.",
      ],
      playerScored100: ["Nice one! Starke Runde.", "Das war richtig gut, bro."],
      playerGoodRound: ["Solid.", "Gute Runde, so läuft das."],
      playerPoorRound: [
        "Shake it off, die nächste kommt.",
        "Kein Ding, kopf hoch.",
      ],
      playerBust: ["Ouch, überworfen. Das passiert den Besten."],
      botScored100: ["Okay, that's how it's done.", "Läuft gut."],
      bot180: [
        "Hundertachtzig! Für einen Moment fühlt sich das alles richtig an.",
      ],
      botGoodRound: ["Läuft. Danke."],
      botPoorRound: [
        "Das war schwach. Konzentrier dich, Mike.",
        "Hm, nicht mein Bestes.",
      ],
      botBust: ["Überworfen. Das passiert, manchmal verrechnet man sich."],
      botDartTriple: ["Triple! Yes!", "Boom."],
      botDartMiss: ["Ach, daneben.", "Shoot, knapp."],
      botWinsLeg: ["Leg für mich, thanks für das Spiel."],
      playerWinsLeg: ["Das Leg geht an dich. Good job."],
      botWinsMatch: [
        "Good game! Das war ein richtig starkes Match, ich hatte Spaß.",
      ],
      playerWinsMatch: [
        "Congrats, du hast mich geschlagen. Das ist nicht leicht. Ich hab Respekt.",
      ],
      styleManyMisses: [
        "Kleine Tipp: bleib locker, die Treffer kommen von selbst.",
      ],
      styleTwentyFan: ["Du liebst die 20, oder? Wer tut das nicht."],
      styleStrong: ["Du spielst stark. Ich mag das, ein richtig guter Gegner."],
      styleBeginner: [
        "Alles gut, jeder fängt mal an. Ich hab auch Jahre gebraucht.",
      ],
      smallTalk: [
        "In Texas spielen wir oft im Hinterhof, mit Grill und kaltem Bier.",
        "Ich hab mal einen Pro getroffen. Der war netter als im Fernsehen.",
        "Darts ist wie Baseball: Es geht um Gelassenheit.",
        "Falls du mal nach Austin kommst, ich kenn da ein tolles Barbecue.",
      ],
    },
  },
];
