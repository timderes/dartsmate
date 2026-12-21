import type { Match } from "@/types/match";

export type LegInfo = {
  /** Index of the player who threw first in this leg. */
  starter: number;
  /** Index of the player who finished the leg; undefined for an unfinished leg. */
  winner: number | undefined;
};

export type LegReconstruction = {
  legs: LegInfo[];
  /** Per player: leg index of each of their rounds. */
  legOfRound: number[][];
  /** Where the starters come from. */
  source: "stored" | "legacy" | "alternating";
};

type StarterRule = (
  leg: number,
  previous: LegInfo | undefined,
  playerCount: number,
) => number;

/** A round finishes the leg when it is not a bust and takes the remaining score to exactly 0. */
const replay = (
  match: Match,
  rule: StarterRule,
): LegReconstruction | undefined => {
  const n = match.players.length;
  if (n === 0) return undefined;
  const pointer = match.players.map(() => 0);
  const legOfRound: number[][] = match.players.map(() => []);
  const legs: LegInfo[] = [];
  const allRounds = match.players.reduce((s, p) => s + p.rounds.length, 0);
  let consumed = 0;

  while (consumed < allRounds) {
    const leg = legs.length;
    const starter = rule(leg, legs[leg - 1], n);
    const info: LegInfo = { starter, winner: undefined };
    legs.push(info);
    const remaining = match.players.map(() => match.initialScore);
    let current = starter;

    for (;;) {
      const player = match.players[current];
      const round = player.rounds[pointer[current]];
      if (!round) return undefined; // turn order contradicts the data
      pointer[current]++;
      consumed++;
      legOfRound[current].push(leg);
      const roundTotal = Number.isFinite(round.roundTotal)
        ? round.roundTotal
        : 0;
      const after = remaining[current] - roundTotal;
      const bust = round.isBust || after < 0;
      if (!bust) remaining[current] = after;
      if (!bust && after === 0) {
        info.winner = current;
        break;
      }
      current = (current + 1) % n;
      if (consumed >= allRounds) break; // unfinished last leg
    }
  }
  // A finished match ends with a leg that has a winner.
  if (
    match.matchStatus === "finished" &&
    legs.length > 0 &&
    legs[legs.length - 1].winner === undefined
  ) {
    return undefined;
  }
  return { legs, legOfRound, source: "alternating" };
};

/**
 * Rebuilds the leg structure of a match from the players' rounds and the turn
 * order (who threw first in a leg). Uses the stored `legStarters` when present,
 * otherwise derives the starter: first the rule of older app versions (the
 * player after the previous leg's winner), then plain alternation. A rule is
 * only accepted when it consumes every recorded round, so a wrong guess is
 * rejected. Returns undefined when no rule fits the data.
 */
export const reconstructLegs = (
  match: Match,
): LegReconstruction | undefined => {
  const candidates: {
    source: LegReconstruction["source"];
    rule: StarterRule;
  }[] = [];
  const stored = match.legStarters;
  if (stored && stored.length > 0) {
    candidates.push({
      source: "stored",
      rule: (leg, prev, n) =>
        stored[leg] !== undefined
          ? stored[leg] % n
          : prev
            ? (prev.starter + 1) % n
            : 0,
    });
  }
  candidates.push({
    source: "legacy",
    rule: (leg, prev, n) =>
      leg === 0 || !prev
        ? 0
        : prev.winner !== undefined
          ? (prev.winner + 1) % n
          : (prev.starter + 1) % n,
  });
  candidates.push({
    source: "alternating",
    rule: (leg, prev, n) => (leg === 0 || !prev ? 0 : (prev.starter + 1) % n),
  });

  for (const c of candidates) {
    const result = replay(match, c.rule);
    if (result) return { ...result, source: c.source };
  }
  return undefined;
};
