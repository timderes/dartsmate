import { describe, expect, it } from "vitest";
import type { DartThrow, Match, MatchRound } from "@/types/match";
import {
  bucketOf,
  classifyThrow,
  computeProfileInsights,
  percent,
} from "@/lib/playing/stats/profileInsights";

const dart = (p: Partial<DartThrow>): DartThrow => ({
  score: 20,
  isDouble: false,
  isTriple: false,
  isBullseye: false,
  isOuterBull: false,
  isMissed: false,
  dartboardZone: 20,
  ...p,
});

const round = (
  total: number,
  darts: DartThrow[],
  bust = false,
): MatchRound => ({
  elapsedTime: 1,
  isBust: bust,
  roundAverage: 0,
  roundTotal: total,
  throwDetails: darts,
});

const match = (
  status: Match["matchStatus"],
  win: boolean,
  rounds: MatchRound[],
  initialScore = 501,
): Match =>
  ({
    uuid: Math.random().toString(),
    createdAt: 1,
    initialScore,
    matchStatus: status,
    players: [{ uuid: "me", isWinner: win, rounds }],
  }) as unknown as Match;

describe("classifyThrow", () => {
  it("maps flags to kinds", () => {
    expect(classifyThrow(dart({ isTriple: true }))).toBe("triple");
    expect(classifyThrow(dart({ isDouble: true }))).toBe("double");
    expect(classifyThrow(dart({ isBullseye: true, score: 50 }))).toBe("bull");
    expect(classifyThrow(dart({ isOuterBull: true, score: 25 }))).toBe(
      "outerBull",
    );
    expect(classifyThrow(dart({ score: 0, isMissed: true }))).toBe("miss");
    expect(classifyThrow(dart({}))).toBe("single");
  });
});

describe("bucketOf / percent", () => {
  it("buckets boundaries", () => {
    expect(bucketOf(0)).toBe("0-19");
    expect(bucketOf(19)).toBe("0-19");
    expect(bucketOf(20)).toBe("20-39");
    expect(bucketOf(100)).toBe("100-139");
    expect(bucketOf(179)).toBe("140-179");
    expect(bucketOf(180)).toBe("180");
  });
  it("percent rounds and guards zero", () => {
    expect(percent(1, 3)).toBe(33);
    expect(percent(1, 0)).toBe(0);
  });
});

describe("computeProfileInsights", () => {
  it("counts only finished matches of the profile", () => {
    const r1 = round(60, [dart({ isTriple: true, score: 60 })]);
    const bust = round(80, [dart({ score: 0, isMissed: true })], true);
    const o = computeProfileInsights(
      [
        match("finished", true, [r1, bust]),
        match("finished", false, [round(180, [])], 301),
        match("aborted", false, [r1]),
      ],
      "me",
    );
    expect(o.wins).toBe(1);
    expect(o.losses).toBe(1);
    expect(o.rounds).toBe(3);
    expect(o.busts).toBe(1);
    expect(o.throwKinds.triple).toBe(1);
    expect(o.throwKinds.miss).toBe(1);
    expect(o.throwTotal).toBe(2);
    expect(o.scoreBuckets["60-79"]).toBe(1);
    expect(o.scoreBuckets["0-19"]).toBe(1);
    expect(o.scoreBuckets["180"]).toBe(1);
    expect(o.modes).toEqual([
      { mode: 301, played: 1, wins: 0 },
      { mode: 501, played: 1, wins: 1 },
    ]);
  });
  it("is empty for unknown profiles", () => {
    const o = computeProfileInsights([match("finished", true, [])], "x");
    expect(o.rounds).toBe(0);
    expect(o.modes).toEqual([]);
  });
});
