import type { Checkout, DartThrow, MatchRound } from "@/types/match";
import { DEFAULT_CHECKOUTS } from "@/utils/match/checkouts/default";

export type DoubleAttempt = {
  /** Board number of the double (1-20) or 25 for the bullseye. */
  field: number;
  hit: boolean;
};

export type AnalyzedRound = {
  /** 0-based index of the round within the player's rounds. */
  index: number;
  /** 0-based leg the round belongs to. */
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
  /** Dart-level attempts at a single-dart double, per double field. */
  doubleDetails: DoubleAttempt[];
  /**
   * Visit-level checkout attempt (PDC style): at least one dart was thrown
   * while the remaining score could be finished with the darts left.
   */
  checkoutAttempt: boolean;
  /** Double field that finished the leg (1-20, 25 = bull); undefined if unknown. */
  finishField: number | undefined;
  /** Real darts thrown (no padding after a bust; empty for sum input). */
  thrown: DartThrow[];
  /** Round was entered as a sum, there is no per-dart information. */
  synthetic: boolean;
  elapsedTime: number;
};

/** A remaining score that can be finished with a single double (2-40 even, or the bull). */
export const isDoubleOut = (remaining: number): boolean =>
  remaining === 50 ||
  (remaining >= 2 && remaining <= 40 && remaining % 2 === 0);

/** Board number of a double-out remaining score (1-20, 25 for the bull). */
export const doubleFieldOf = (remaining: number): number =>
  remaining === 50 ? 25 : remaining / 2;

/** Whether `remaining` can be finished (double out) with `dartsLeft` darts. */
export const canFinishWith = (
  remaining: number,
  dartsLeft: number,
): boolean => {
  const route = DEFAULT_CHECKOUTS[remaining];
  return !!route && route.length <= dartsLeft;
};

/**
 * Round entered as a total (quick input): one synthetic dart without a board
 * zone. Marked explicitly in newer matches, recognised by shape in older ones.
 */
export const isRoundTotalRound = (round: MatchRound): boolean => {
  if (round.isRoundTotal) return true;
  const d = round.throwDetails ?? [];
  return (
    d.length === 1 &&
    (d[0].isRoundTotal === true || (d[0].dartboardZone === 0 && d[0].score > 0))
  );
};

/**
 * Replays a player's rounds and derives remaining score, legs and dart-level
 * checkout attempts. Tolerates incomplete data (missing throw details,
 * inconsistent bust flags).
 *
 * `legOfRound` (optional) gives the real leg of every round, so legs won by an
 * opponent reset the remaining score too. Without it a leg ends only with the
 * player's own checkout.
 */
export const analyzeRounds = (
  rounds: MatchRound[],
  initialScore: number,
  checkout: Checkout = "Double",
  legOfRound?: number[],
): AnalyzedRound[] => {
  const result: AnalyzedRound[] = [];
  let remaining = initialScore;
  let legIndex = 0;

  rounds.forEach((round, index) => {
    const mappedLeg = legOfRound?.[index];
    if (mappedLeg !== undefined) {
      if (mappedLeg !== legIndex) remaining = initialScore;
      legIndex = mappedLeg;
    }
    const details = round.throwDetails ?? [];
    const synthetic = isRoundTotalRound(round);
    const total = Number.isFinite(round.roundTotal) ? round.roundTotal : 0;
    const start = remaining;
    const after = start - total;
    // Treat impossible results as bust even if the flag is missing.
    const bust = round.isBust || after < 0;
    const finished = !bust && after === 0;

    let doubleAttempts = 0;
    let doubleHits = 0;
    const doubleDetails: DoubleAttempt[] = [];
    const thrown: DartThrow[] = [];
    let checkoutAttempt = false;
    let finishField: number | undefined;

    if (checkout === "Double") {
      if (synthetic) {
        checkoutAttempt = canFinishWith(start, 3);
      } else {
        let rem = start;
        details.forEach((dart, i) => {
          if (rem <= 0) return;
          thrown.push(dart);
          if (canFinishWith(rem, 3 - i)) {
            checkoutAttempt = true;
          }
          if (isDoubleOut(rem)) {
            const hit =
              finished &&
              (dart.isDouble || dart.isBullseye) &&
              dart.score === rem;
            doubleAttempts++;
            if (hit) doubleHits++;
            doubleDetails.push({ field: doubleFieldOf(rem), hit });
          }
          if (finished && i === details.length - 1) {
            if ((dart.isDouble || dart.isBullseye) && dart.score === rem) {
              finishField = doubleFieldOf(rem);
            }
          }
          rem -= dart.score;
          if (rem < 0 || rem === 1) rem = -1; // bust, later darts are padding
        });
      }
    } else if (!synthetic) {
      let rem = start;
      for (const dart of details) {
        if (rem <= 0) break;
        thrown.push(dart);
        rem -= dart.score;
      }
    }

    const endRemaining = bust ? start : after;
    result.push({
      index,
      legIndex,
      startRemaining: start,
      endRemaining,
      scored: bust ? 0 : total,
      darts: synthetic ? 3 : details.length > 0 ? details.length : 3,
      bust,
      checkout: finished,
      doubleAttempts,
      doubleHits,
      doubleDetails,
      checkoutAttempt,
      finishField,
      thrown,
      synthetic,
      elapsedTime: Number.isFinite(round.elapsedTime) ? round.elapsedTime : 0,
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
