import type { Checkout, MatchRound } from "@/types/match";
import { analyzeRounds, type AnalyzedRound } from "./analyzeRounds";

export type PlayerMatchStats = {
  rounds: number;
  darts: number;
  /** Points per three darts; busts count as 0. */
  average: number;
  /** Points per three darts over the first nine darts of every leg. */
  firstNineAverage: number;
  highestScore: number;
  count180: number;
  count140: number;
  count100: number;
  busts: number;
  checkouts: number;
  highestCheckout: number;
  doubleAttempts: number;
  doubleHits: number;
  /** Hits / attempts in percent, undefined without attempts. */
  doubleQuote: number | undefined;
};

export const per3 = (points: number, darts: number): number =>
  darts > 0 ? (points / darts) * 3 : 0;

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

export const computePlayerMatchStats = (
  rounds: MatchRound[],
  initialScore: number,
  checkout: Checkout = "Double",
): PlayerMatchStats => {
  const a = analyzeRounds(rounds, initialScore, checkout);
  const points = a.reduce((s, r) => s + r.scored, 0);
  const darts = a.reduce((s, r) => s + r.darts, 0);
  const doubleAttempts = a.reduce((s, r) => s + r.doubleAttempts, 0);
  const doubleHits = a.reduce((s, r) => s + r.doubleHits, 0);
  const checkoutRounds = a.filter((r) => r.checkout);
  return {
    rounds: a.length,
    darts,
    average: per3(points, darts),
    firstNineAverage: firstNineOf(a),
    highestScore: a.reduce((m, r) => Math.max(m, r.scored), 0),
    count180: a.filter((r) => r.scored >= 180).length,
    count140: a.filter((r) => r.scored >= 140).length,
    count100: a.filter((r) => r.scored >= 100).length,
    busts: a.filter((r) => r.bust).length,
    checkouts: checkoutRounds.length,
    highestCheckout: checkoutRounds.reduce((m, r) => Math.max(m, r.scored), 0),
    doubleAttempts,
    doubleHits,
    doubleQuote:
      doubleAttempts > 0 ? (doubleHits / doubleAttempts) * 100 : undefined,
  };
};
