import type { Checkout, DartThrow, MatchRound } from "@/types/match";
import { analyzeRounds, type AnalyzedRound } from "./analyzeRounds";
import type { LegInfo } from "./reconstructLegs";

/** Count of darts per board field. Arrays are indexed by board number (index 0 unused). */
export type BoardHeat = {
  singles: number[];
  doubles: number[];
  triples: number[];
  bull: number;
  outerBull: number;
  misses: number;
};

export type DoubleFieldStat = {
  /** Board number of the double (1-20), 25 = bullseye. */
  field: number;
  attempts: number;
  hits: number;
  /** Whole-number percent. */
  quote: number;
};

export type StartStat = { played: number; won: number; quote: number };

/** Additive raw counters; summing them over matches gives exact aggregate stats. */
export type StatsTally = {
  rounds: number;
  /** Rounds with exact darts (not entered as a total). */
  exactRounds: number;
  /** Won legs made only of exact rounds (their dart counts are reliable). */
  legsWonExact: number;
  darts: number;
  points: number;
  firstNinePoints: number;
  firstNineDarts: number;
  highestScore: number;
  count180: number;
  count140: number;
  count100: number;
  count60: number;
  busts: number;
  checkouts: number;
  highestCheckout: number;
  doubleAttempts: number;
  doubleHits: number;
  checkoutAttempts: number;
  doubles: Record<number, { attempts: number; hits: number }>;
  legsWon: number;
  wonLegDarts: number;
  bestLegDarts: number | undefined;
  worstLegDarts: number | undefined;
  legsIn9: number;
  legsIn12: number;
  legsIn15: number;
  ownStartPlayed: number;
  ownStartWon: number;
  breakPlayed: number;
  breakWon: number;
  /** Rounds without the checkout round. */
  nonFinishRounds: number;
  nonFinishPoints: number;
  nonFinishDarts: number;
  nonFinishSumSq: number;
  timeSum: number;
  timeCount: number;
  heat: BoardHeat;
};

export type PlayerMatchStats = {
  rounds: number;
  /** Rounds with exact darts; dart-level values are based on these only. */
  exactRounds: number;
  /** exactRounds / rounds in percent, undefined without rounds. */
  exactShare: number | undefined;
  /** Won legs with reliable dart counts (no round totals inside). */
  legsWonExact: number;
  darts: number;
  /** Points per three darts; busts count as 0. */
  average: number;
  /** Points per three darts over the first nine darts of every leg. */
  firstNineAverage: number;
  highestScore: number;
  count180: number;
  count140: number;
  count100: number;
  count60: number;
  busts: number;
  checkouts: number;
  highestCheckout: number;
  doubleAttempts: number;
  doubleHits: number;
  /** Hits / attempts in percent, undefined without attempts. */
  doubleQuote: number | undefined;
  /** Visits in which a finish was possible (PDC checkout attempts). */
  checkoutAttempts: number;
  /** Finished legs / checkout attempts in percent, undefined without attempts. */
  checkoutQuote: number | undefined;
  /** Dart-level stats per double, sorted by field. */
  doubleFields: DoubleFieldStat[];
  /** Double thrown at most often while on a double. */
  favouriteDouble: number | undefined;
  legsWon: number;
  /** Average darts of won legs. */
  avgDartsPerLeg: number | undefined;
  bestLegDarts: number | undefined;
  worstLegDarts: number | undefined;
  /** Won legs in at most 9 / 12 / 15 darts (only for starting scores of 301+). */
  legsIn9: number;
  legsIn12: number;
  legsIn15: number;
  /** Legs won with own throw-in; undefined without throw-in data. */
  ownStart: StartStat | undefined;
  /** Legs won against the opponent's throw-in; undefined without throw-in data. */
  breakOfThrow: StartStat | undefined;
  /** Standard deviation of the round totals without the checkout round. */
  consistency: number | undefined;
  /** Average without the checkout rounds. */
  realAverage: number | undefined;
  /** Mean seconds per round, undefined without timing data. */
  avgRoundSeconds: number | undefined;
  heat: BoardHeat;
  /** Darts with known board position (sum input excluded). */
  knownDarts: number;
  /** Share of all known darts that were doubles / triples, whole percent. */
  doubleShare: number | undefined;
  tripleShare: number | undefined;
  tally: StatsTally;
};

/** Where each round of the player happened, see `reconstructLegs`. */
export type LegContext = {
  playerIndex: number;
  legOfRound: number[];
  legs: LegInfo[];
};

export const per3 = (points: number, darts: number): number =>
  darts > 0 ? (points / darts) * 3 : 0;

const pct = (part: number, total: number): number | undefined =>
  total > 0 ? (part / total) * 100 : undefined;

const emptyHeat = (): BoardHeat => ({
  singles: new Array<number>(21).fill(0),
  doubles: new Array<number>(21).fill(0),
  triples: new Array<number>(21).fill(0),
  bull: 0,
  outerBull: 0,
  misses: 0,
});

export const emptyTally = (): StatsTally => ({
  rounds: 0,
  exactRounds: 0,
  legsWonExact: 0,
  darts: 0,
  points: 0,
  firstNinePoints: 0,
  firstNineDarts: 0,
  highestScore: 0,
  count180: 0,
  count140: 0,
  count100: 0,
  count60: 0,
  busts: 0,
  checkouts: 0,
  highestCheckout: 0,
  doubleAttempts: 0,
  doubleHits: 0,
  checkoutAttempts: 0,
  doubles: {},
  legsWon: 0,
  wonLegDarts: 0,
  bestLegDarts: undefined,
  worstLegDarts: undefined,
  legsIn9: 0,
  legsIn12: 0,
  legsIn15: 0,
  ownStartPlayed: 0,
  ownStartWon: 0,
  breakPlayed: 0,
  breakWon: 0,
  nonFinishRounds: 0,
  nonFinishPoints: 0,
  nonFinishDarts: 0,
  nonFinishSumSq: 0,
  timeSum: 0,
  timeCount: 0,
  heat: emptyHeat(),
});

const minDef = (a: number | undefined, b: number | undefined) =>
  a === undefined ? b : b === undefined ? a : Math.min(a, b);
const maxDef = (a: number | undefined, b: number | undefined) =>
  a === undefined ? b : b === undefined ? a : Math.max(a, b);

const addArr = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] ?? 0));

export const mergeTallies = (list: StatsTally[]): StatsTally => {
  const t = emptyTally();
  for (const x of list) {
    t.rounds += x.rounds;
    t.exactRounds += x.exactRounds;
    t.legsWonExact += x.legsWonExact;
    t.darts += x.darts;
    t.points += x.points;
    t.firstNinePoints += x.firstNinePoints;
    t.firstNineDarts += x.firstNineDarts;
    t.highestScore = Math.max(t.highestScore, x.highestScore);
    t.count180 += x.count180;
    t.count140 += x.count140;
    t.count100 += x.count100;
    t.count60 += x.count60;
    t.busts += x.busts;
    t.checkouts += x.checkouts;
    t.highestCheckout = Math.max(t.highestCheckout, x.highestCheckout);
    t.doubleAttempts += x.doubleAttempts;
    t.doubleHits += x.doubleHits;
    t.checkoutAttempts += x.checkoutAttempts;
    for (const [field, v] of Object.entries(x.doubles)) {
      const cur = t.doubles[Number(field)] ?? { attempts: 0, hits: 0 };
      cur.attempts += v.attempts;
      cur.hits += v.hits;
      t.doubles[Number(field)] = cur;
    }
    t.legsWon += x.legsWon;
    t.wonLegDarts += x.wonLegDarts;
    t.bestLegDarts = minDef(t.bestLegDarts, x.bestLegDarts);
    t.worstLegDarts = maxDef(t.worstLegDarts, x.worstLegDarts);
    t.legsIn9 += x.legsIn9;
    t.legsIn12 += x.legsIn12;
    t.legsIn15 += x.legsIn15;
    t.ownStartPlayed += x.ownStartPlayed;
    t.ownStartWon += x.ownStartWon;
    t.breakPlayed += x.breakPlayed;
    t.breakWon += x.breakWon;
    t.nonFinishRounds += x.nonFinishRounds;
    t.nonFinishPoints += x.nonFinishPoints;
    t.nonFinishDarts += x.nonFinishDarts;
    t.nonFinishSumSq += x.nonFinishSumSq;
    t.timeSum += x.timeSum;
    t.timeCount += x.timeCount;
    t.heat = {
      singles: addArr(t.heat.singles, x.heat.singles),
      doubles: addArr(t.heat.doubles, x.heat.doubles),
      triples: addArr(t.heat.triples, x.heat.triples),
      bull: t.heat.bull + x.heat.bull,
      outerBull: t.heat.outerBull + x.heat.outerBull,
      misses: t.heat.misses + x.heat.misses,
    };
  }
  return t;
};

const heatDarts = (h: BoardHeat): number =>
  h.bull +
  h.outerBull +
  h.misses +
  [...h.singles, ...h.doubles, ...h.triples].reduce((s, v) => s + v, 0);

/** Derives all display values from the additive counters. */
export const finalizeStats = (t: StatsTally): PlayerMatchStats => {
  const doubleFields: DoubleFieldStat[] = Object.entries(t.doubles)
    .map(([field, v]) => ({
      field: Number(field),
      attempts: v.attempts,
      hits: v.hits,
      quote: v.attempts > 0 ? (v.hits / v.attempts) * 100 : 0,
    }))
    .filter((d) => d.attempts > 0)
    .sort((a, b) => a.field - b.field);
  const favourite = [...doubleFields].sort(
    (a, b) => b.attempts - a.attempts || b.hits - a.hits || a.field - b.field,
  )[0];

  const start = (played: number, won: number): StartStat | undefined =>
    played > 0 ? { played, won, quote: (won / played) * 100 } : undefined;

  const n = t.nonFinishRounds;
  const mean = n > 0 ? t.nonFinishPoints / n : 0;
  const variance = n > 1 ? Math.max(0, t.nonFinishSumSq / n - mean * mean) : 0;
  const known = heatDarts(t.heat);
  const doubleCount = t.heat.doubles.reduce((s, v) => s + v, 0) + t.heat.bull;
  const tripleCount = t.heat.triples.reduce((s, v) => s + v, 0);

  return {
    rounds: t.rounds,
    exactRounds: t.exactRounds,
    exactShare: pct(t.exactRounds, t.rounds),
    legsWonExact: t.legsWonExact,
    darts: t.darts,
    average: per3(t.points, t.darts),
    firstNineAverage: per3(t.firstNinePoints, t.firstNineDarts),
    highestScore: t.highestScore,
    count180: t.count180,
    count140: t.count140,
    count100: t.count100,
    count60: t.count60,
    busts: t.busts,
    checkouts: t.checkouts,
    highestCheckout: t.highestCheckout,
    doubleAttempts: t.doubleAttempts,
    doubleHits: t.doubleHits,
    doubleQuote: pct(t.doubleHits, t.doubleAttempts),
    checkoutAttempts: t.checkoutAttempts,
    checkoutQuote: pct(t.checkouts, t.checkoutAttempts),
    doubleFields,
    favouriteDouble: favourite?.field,
    legsWon: t.legsWon,
    avgDartsPerLeg:
      t.legsWonExact > 0 ? t.wonLegDarts / t.legsWonExact : undefined,
    bestLegDarts: t.bestLegDarts,
    worstLegDarts: t.worstLegDarts,
    legsIn9: t.legsIn9,
    legsIn12: t.legsIn12,
    legsIn15: t.legsIn15,
    ownStart: start(t.ownStartPlayed, t.ownStartWon),
    breakOfThrow: start(t.breakPlayed, t.breakWon),
    consistency: n > 1 ? Math.sqrt(variance) : undefined,
    realAverage:
      t.nonFinishDarts > 0
        ? per3(t.nonFinishPoints, t.nonFinishDarts)
        : undefined,
    avgRoundSeconds: t.timeCount > 0 ? t.timeSum / t.timeCount : undefined,
    heat: t.heat,
    knownDarts: known,
    doubleShare: pct(doubleCount, known),
    tripleShare: pct(tripleCount, known),
    tally: t,
  };
};

export const mergeMatchStats = (list: PlayerMatchStats[]): PlayerMatchStats =>
  finalizeStats(mergeTallies(list.map((s) => s.tally)));

/** First nine darts (3 rounds) of every leg. */
export const firstNineOf = (analyzed: AnalyzedRound[]): number => {
  let points = 0;
  let darts = 0;
  const perLeg = new Map<number, number>();
  for (const r of analyzed) {
    const n = perLeg.get(r.legIndex) ?? 0;
    if (n >= 3) continue;
    perLeg.set(r.legIndex, n + 1);
    points += r.scored;
    darts += r.darts;
  }
  return per3(points, darts);
};

const addDart = (h: BoardHeat, d: DartThrow) => {
  if (d.isMissed || d.score === 0) h.misses++;
  else if (d.isBullseye) h.bull++;
  else if (d.isOuterBull) h.outerBull++;
  else if (d.isTriple) {
    const n = d.score / 3;
    if (Number.isInteger(n) && n >= 1 && n <= 20) h.triples[n]++;
  } else if (d.isDouble) {
    const n = d.score / 2;
    if (Number.isInteger(n) && n >= 1 && n <= 20) h.doubles[n]++;
  } else if (Number.isInteger(d.score) && d.score >= 1 && d.score <= 20) {
    h.singles[d.score]++;
  }
};

export const computePlayerMatchStats = (
  rounds: MatchRound[],
  initialScore: number,
  checkout: Checkout = "Double",
  ctx?: LegContext,
): PlayerMatchStats => {
  const a = analyzeRounds(rounds, initialScore, checkout, ctx?.legOfRound);
  const t = emptyTally();
  t.rounds = a.length;

  for (const r of a) {
    if (!r.synthetic) t.exactRounds++;
    t.darts += r.darts;
    t.points += r.scored;
    t.highestScore = Math.max(t.highestScore, r.scored);
    if (r.scored >= 180) t.count180++;
    if (r.scored >= 140) t.count140++;
    if (r.scored >= 100) t.count100++;
    if (r.scored >= 60) t.count60++;
    if (r.bust) t.busts++;
    if (r.checkout) {
      t.checkouts++;
      t.highestCheckout = Math.max(t.highestCheckout, r.scored);
    } else {
      t.nonFinishRounds++;
      t.nonFinishPoints += r.scored;
      t.nonFinishDarts += r.darts;
      t.nonFinishSumSq += r.scored * r.scored;
    }
    t.doubleAttempts += r.doubleAttempts;
    t.doubleHits += r.doubleHits;
    if (checkout === "Double" && (r.checkoutAttempt || r.checkout)) {
      t.checkoutAttempts++;
    }
    for (const d of r.doubleDetails) {
      const cur = t.doubles[d.field] ?? { attempts: 0, hits: 0 };
      cur.attempts++;
      if (d.hit) cur.hits++;
      t.doubles[d.field] = cur;
    }
    if (r.elapsedTime > 0) {
      t.timeSum += r.elapsedTime;
      t.timeCount++;
    }
    for (const d of r.thrown) addDart(t.heat, d);
  }

  // First nine darts of every leg
  const firstNineCount = new Map<number, number>();
  for (const r of a) {
    const n = firstNineCount.get(r.legIndex) ?? 0;
    if (n >= 3) continue;
    firstNineCount.set(r.legIndex, n + 1);
    t.firstNinePoints += r.scored;
    t.firstNineDarts += r.darts;
  }

  // Won legs: darts needed
  const dartsPerLeg = new Map<number, number>();
  const inexactLegs = new Set<number>();
  for (const r of a) {
    dartsPerLeg.set(r.legIndex, (dartsPerLeg.get(r.legIndex) ?? 0) + r.darts);
    if (r.synthetic) inexactLegs.add(r.legIndex);
  }
  for (const r of a) {
    if (!r.checkout) continue;
    const d = dartsPerLeg.get(r.legIndex) ?? 0;
    t.legsWon++;
    if (inexactLegs.has(r.legIndex)) continue; // dart count unknown
    t.legsWonExact++;
    t.wonLegDarts += d;
    t.bestLegDarts = minDef(t.bestLegDarts, d);
    t.worstLegDarts = maxDef(t.worstLegDarts, d);
    if (initialScore >= 301) {
      if (d <= 9) t.legsIn9++;
      if (d <= 12) t.legsIn12++;
      if (d <= 15) t.legsIn15++;
    }
  }

  if (ctx) {
    for (const leg of ctx.legs) {
      if (leg.winner === undefined) continue;
      const won = leg.winner === ctx.playerIndex;
      if (leg.starter === ctx.playerIndex) {
        t.ownStartPlayed++;
        if (won) t.ownStartWon++;
      } else {
        t.breakPlayed++;
        if (won) t.breakWon++;
      }
    }
  }

  return finalizeStats(t);
};
