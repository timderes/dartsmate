import type { Checkout, MatchRound } from "@/types/match";

export type AnalyzedRound = {
  /** 0-based index of the round within the player's rounds. */
  index: number;
  /** 0-based leg the round belongs to (a checkout ends a leg). */
  legIndex: number;
  /** Remaining score before / after the round (bust keeps the score). */
  startRemaining: number;
  endRemaining: number;
  /** Points that count: 0 for a bust. */
  scored: number;
  darts: number;
  bust: boolean;
  /** The round finished the leg. */
  checkout: boolean;
  doubleAttempts: number;
  doubleHits: number;
};

/** A remaining score that can be finished with a single double (2-40 even, or the bull). */
export const isDoubleOut = (remaining: number): boolean =>
  remaining === 50 ||
  (remaining >= 2 && remaining <= 40 && remaining % 2 === 0);

/**
 * Replays a player's rounds and derives remaining score, legs and dart-level
 * checkout attempts. Tolerates incomplete data (missing throw details,
 * inconsistent bust flags).
 */
export const analyzeRounds = (
  rounds: MatchRound[],
  initialScore: number,
  checkout: Checkout = "Double",
): AnalyzedRound[] => {
  const result: AnalyzedRound[] = [];
  let remaining = initialScore;
  let legIndex = 0;

  rounds.forEach((round, index) => {
    const details = round.throwDetails ?? [];
    const total = Number.isFinite(round.roundTotal) ? round.roundTotal : 0;
    const start = remaining;
    const after = start - total;
    // Treat impossible results as bust even if the flag is missing.
    const bust = round.isBust || after < 0;
    const finished = !bust && after === 0;

    let doubleAttempts = 0;
    let doubleHits = 0;
    if (checkout === "Double") {
      let rem = start;
      for (const dart of details) {
        if (isDoubleOut(rem)) {
          doubleAttempts++;
          if (
            finished &&
            (dart.isDouble || dart.isBullseye) &&
            dart.score === rem
          ) {
            doubleHits++;
          }
        }
        rem -= dart.score;
        if (rem <= 0) break;
      }
    }

    const endRemaining = bust ? start : after;
    result.push({
      index,
      legIndex,
      startRemaining: start,
      endRemaining,
      scored: bust ? 0 : total,
      darts: details.length > 0 ? details.length : 3,
      bust,
      checkout: finished,
      doubleAttempts,
      doubleHits,
    });

    if (finished) {
      legIndex++;
      remaining = initialScore;
    } else {
      remaining = endRemaining;
    }
  });

  return result;
};
