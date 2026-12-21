import type { Match } from "@/types/match";

export type DuelStats = {
  played: number;
  winsA: number;
  winsB: number;
  /** Per-round (3-dart) average of each side across all shared matches; undefined without throws. */
  averageA: number | undefined;
  averageB: number | undefined;
  /** Most recent last, up to `recent` entries. */
  recent: ("a" | "b" | "none")[];
};

const avg = (totals: number[], rounds: number): number | undefined =>
  rounds ? totals.reduce((s, t) => s + t, 0) / rounds : undefined;

/** Direct duels between two players (any uuid, bot or human), finished matches only. */
export const computeDuelStats = (
  matches: Match[],
  uuidA: string,
  uuidB: string,
  recent = 5,
): DuelStats => {
  const shared = matches
    .filter((m) => m.matchStatus === "finished")
    .filter(
      (m) =>
        m.players.some((p) => p.uuid === uuidA) &&
        m.players.some((p) => p.uuid === uuidB),
    )
    .sort((x, y) => x.createdAt - y.createdAt);

  let winsA = 0;
  let winsB = 0;
  const totalsA: number[] = [];
  const totalsB: number[] = [];
  let roundsA = 0;
  let roundsB = 0;
  const results: DuelStats["recent"] = [];

  for (const m of shared) {
    const a = m.players.find((p) => p.uuid === uuidA);
    const b = m.players.find((p) => p.uuid === uuidB);
    if (!a || !b) continue;
    if (a.isWinner) winsA++;
    else if (b.isWinner) winsB++;
    results.push(a.isWinner ? "a" : b.isWinner ? "b" : "none");
    for (const r of a.rounds) {
      totalsA.push(r.roundTotal);
      roundsA++;
    }
    for (const r of b.rounds) {
      totalsB.push(r.roundTotal);
      roundsB++;
    }
  }

  return {
    played: shared.length,
    winsA,
    winsB,
    averageA: avg(totalsA, roundsA),
    averageB: avg(totalsB, roundsB),
    recent: results.slice(-recent),
  };
};
