import type { DartThrow, Match } from "@/types/match";

export type ThrowKind =
  "single" | "double" | "triple" | "bull" | "outerBull" | "miss";

export const THROW_KINDS: ThrowKind[] = [
  "single",
  "double",
  "triple",
  "outerBull",
  "bull",
  "miss",
];

export const SCORE_BUCKETS = [
  "0-19",
  "20-39",
  "40-59",
  "60-79",
  "80-99",
  "100-139",
  "140-179",
  "180",
] as const;
export type ScoreBucket = (typeof SCORE_BUCKETS)[number];

export type ModeRecord = { mode: number; played: number; wins: number };

export type ProfileInsights = {
  throwKinds: Record<ThrowKind, number>;
  throwTotal: number;
  /** Round totals (busts count as 0) grouped into buckets. */
  scoreBuckets: Record<ScoreBucket, number>;
  rounds: number;
  busts: number;
  /** Finished matches per initial score, ascending. */
  modes: ModeRecord[];
  /** Finished matches with / without a win. */
  wins: number;
  losses: number;
};

export const classifyThrow = (d: DartThrow): ThrowKind => {
  if (d.isMissed || d.score === 0) return "miss";
  if (d.isBullseye) return "bull";
  if (d.isOuterBull) return "outerBull";
  if (d.isTriple) return "triple";
  if (d.isDouble) return "double";
  return "single";
};

export const bucketOf = (total: number): ScoreBucket => {
  if (total >= 180) return "180";
  if (total >= 140) return "140-179";
  if (total >= 100) return "100-139";
  if (total >= 80) return "80-99";
  if (total >= 60) return "60-79";
  if (total >= 40) return "40-59";
  if (total >= 20) return "20-39";
  return "0-19";
};

/** Share in whole percent (0 when `total` is 0). */
export const percent = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * 100) : 0;

/** Throw- and round-level distributions over all finished matches of a profile. */
export const computeProfileInsights = (
  allMatches: Match[],
  uuid: string,
): ProfileInsights => {
  const throwKinds = Object.fromEntries(
    THROW_KINDS.map((k) => [k, 0]),
  ) as Record<ThrowKind, number>;
  const scoreBuckets = Object.fromEntries(
    SCORE_BUCKETS.map((b) => [b, 0]),
  ) as Record<ScoreBucket, number>;
  const modes = new Map<number, ModeRecord>();
  let rounds = 0;
  let busts = 0;
  let wins = 0;
  let losses = 0;

  for (const match of allMatches) {
    if (match.matchStatus !== "finished") continue;
    const me = match.players.find((p) => p.uuid === uuid);
    if (!me) continue;

    const mode = modes.get(match.initialScore) ?? {
      mode: match.initialScore,
      played: 0,
      wins: 0,
    };
    mode.played++;
    if (me.isWinner) {
      mode.wins++;
      wins++;
    } else {
      losses++;
    }
    modes.set(match.initialScore, mode);

    for (const r of me.rounds) {
      rounds++;
      if (r.isBust) busts++;
      scoreBuckets[bucketOf(r.isBust ? 0 : r.roundTotal)]++;
      for (const d of r.throwDetails ?? []) throwKinds[classifyThrow(d)]++;
    }
  }

  return {
    throwKinds,
    throwTotal: THROW_KINDS.reduce((s, k) => s + throwKinds[k], 0),
    scoreBuckets,
    rounds,
    busts,
    modes: [...modes.values()].sort((a, b) => a.mode - b.mode),
    wins,
    losses,
  };
};
