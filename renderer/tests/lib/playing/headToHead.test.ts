import { describe, expect, it } from "vitest";
import { computeDuelStats } from "@/lib/playing/headToHead";
import type { Match, Player } from "@/types/match";

const player = (uuid: string, win: boolean, totals: number[]): Player =>
  ({
    uuid,
    isWinner: win,
    rounds: totals.map((roundTotal) => ({ roundTotal })),
  }) as unknown as Player;

const match = (
  createdAt: number,
  status: Match["matchStatus"],
  players: Player[],
): Match => ({ createdAt, matchStatus: status, players }) as unknown as Match;

describe("computeDuelStats", () => {
  it("returns zeros without shared matches", () => {
    const s = computeDuelStats([], "a", "b");
    expect(s).toMatchObject({ played: 0, winsA: 0, winsB: 0, recent: [] });
    expect(s.averageA).toBeUndefined();
  });

  it("counts only finished matches containing both players", () => {
    const ms = [
      match(1, "finished", [
        player("a", true, [60, 40]),
        player("b", false, [30]),
      ]),
      match(2, "aborted", [player("a", true, [100]), player("b", false, [1])]),
      match(3, "finished", [player("a", true, [100]), player("c", false, [1])]),
      match(4, "finished", [player("b", true, [80]), player("a", false, [20])]),
    ];
    const s = computeDuelStats(ms, "a", "b");
    expect(s.played).toBe(2);
    expect(s.winsA).toBe(1);
    expect(s.winsB).toBe(1);
    expect(s.averageA).toBeCloseTo((60 + 40 + 20) / 3);
    expect(s.averageB).toBeCloseTo((30 + 80) / 2);
  });

  it("is symmetric when swapping sides", () => {
    const ms = [
      match(1, "finished", [player("a", true, [60]), player("b", false, [30])]),
    ];
    const ab = computeDuelStats(ms, "a", "b");
    const ba = computeDuelStats(ms, "b", "a");
    expect(ba.winsA).toBe(ab.winsB);
    expect(ba.recent).toEqual(["b"]);
  });

  it("keeps the most recent results in chronological order", () => {
    const ms = [1, 2, 3, 4, 5, 6, 7].map((t) =>
      match(t, "finished", [
        player("a", t % 2 === 0, [1]),
        player("b", t % 2 === 1, [1]),
      ]),
    );
    const s = computeDuelStats(ms.reverse(), "a", "b", 3);
    expect(s.recent).toEqual(["b", "a", "b"]);
  });
});
