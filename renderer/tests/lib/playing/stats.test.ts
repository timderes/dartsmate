import { describe, expect, it } from "vitest";
import type { DartThrow, Match, MatchRound, Player } from "@/types/match";
import { analyzeRounds, isDoubleOut } from "@/lib/playing/stats/analyzeRounds";
import {
  computePlayerMatchStats,
  firstNineOf,
} from "@/lib/playing/stats/playerMatchStats";
import { computePlayerOverview } from "@/lib/playing/stats/playerOverview";

const dart = (
  score: number,
  kind: "s" | "d" | "t" | "bull" = "s",
): DartThrow => ({
  score,
  isDouble: kind === "d",
  isTriple: kind === "t",
  isBullseye: kind === "bull",
  isOuterBull: false,
  isMissed: score === 0,
  dartboardZone: score,
});

const round = (darts: DartThrow[], bust = false): MatchRound => {
  const total = darts.reduce((s, d) => s + d.score, 0);
  const padded = [...darts];
  while (padded.length < 3 && bust) padded.push(dart(0));
  return {
    elapsedTime: 1,
    isBust: bust,
    roundAverage: 0,
    roundTotal: total,
    throwDetails: padded,
  };
};

const miss = () => dart(0);

describe("isDoubleOut", () => {
  it("accepts even <=40 and bull, rejects the rest", () => {
    expect(isDoubleOut(40)).toBe(true);
    expect(isDoubleOut(50)).toBe(true);
    expect(isDoubleOut(2)).toBe(true);
    expect(isDoubleOut(1)).toBe(false);
    expect(isDoubleOut(41)).toBe(false);
    expect(isDoubleOut(42)).toBe(false);
    expect(isDoubleOut(0)).toBe(false);
  });
});

describe("analyzeRounds", () => {
  it("returns nothing for no rounds", () => {
    expect(analyzeRounds([], 501)).toEqual([]);
    expect(computePlayerMatchStats([], 501).average).toBe(0);
    expect(computePlayerMatchStats([], 501).doubleQuote).toBeUndefined();
  });

  it("tracks the remaining score and ignores bust points", () => {
    const a = analyzeRounds(
      [
        round([dart(60, "t"), dart(60, "t"), dart(60, "t")]),
        round([dart(60, "t"), dart(60, "t"), dart(60, "t")], true),
      ],
      501,
    );
    expect(a[0].endRemaining).toBe(321);
    expect(a[1].bust).toBe(true);
    expect(a[1].endRemaining).toBe(321);
    expect(a[1].scored).toBe(0);
  });

  it("detects a checkout and starts a new leg", () => {
    const a = analyzeRounds([round([dart(40, "d")]), round([dart(10)])], 40);
    expect(a[0].checkout).toBe(true);
    expect(a[0].darts).toBe(1);
    expect(a[0].doubleAttempts).toBe(1);
    expect(a[0].doubleHits).toBe(1);
    expect(a[1].legIndex).toBe(1);
    expect(a[1].startRemaining).toBe(40);
  });

  it("treats an impossible overshoot without bust flag as bust", () => {
    const a = analyzeRounds([round([dart(60, "t")])], 40);
    expect(a[0].bust).toBe(true);
    expect(a[0].endRemaining).toBe(40);
  });

  it("counts missed doubles as attempts but not darts at odd scores", () => {
    // 40 left: miss, miss, hit D20
    const a = analyzeRounds([round([miss(), miss(), dart(40, "d")])], 40);
    expect(a[0].doubleAttempts).toBe(3);
    expect(a[0].doubleHits).toBe(1);
    // 41 left: first dart is no double attempt, after single 1 the remaining 40 is
    const b = analyzeRounds([round([dart(1), dart(40, "d")])], 41);
    expect(b[0].doubleAttempts).toBe(1);
    expect(b[0].doubleHits).toBe(1);
  });

  it("counts the bullseye as a double finish", () => {
    const a = analyzeRounds([round([dart(50, "bull")])], 50);
    expect(a[0].checkout).toBe(true);
    expect(a[0].doubleHits).toBe(1);
  });

  it("does not count a non-double finishing score as hit", () => {
    // Single-out mode does not collect double stats at all
    const a = analyzeRounds([round([dart(20)])], 20, "Single");
    expect(a[0].checkout).toBe(true);
    expect(a[0].doubleAttempts).toBe(0);
  });

  it("falls back to three darts without throw details", () => {
    const r = {
      ...round([dart(20)]),
      throwDetails: undefined,
    } as unknown as MatchRound;
    expect(analyzeRounds([r], 501)[0].darts).toBe(3);
  });
});

describe("computePlayerMatchStats", () => {
  it("averages per three darts including a short checkout round", () => {
    const s = computePlayerMatchStats(
      [round([dart(20), dart(20), dart(20)]), round([dart(40, "d")])],
      100,
    );
    expect(s.darts).toBe(4);
    expect(s.average).toBeCloseTo((100 / 4) * 3);
    expect(s.checkouts).toBe(1);
    expect(s.highestCheckout).toBe(40);
  });

  it("counts 180s, 140+, 100+ and busts", () => {
    const s = computePlayerMatchStats(
      [
        round([dart(60, "t"), dart(60, "t"), dart(60, "t")]),
        round([dart(60, "t"), dart(60, "t"), dart(20)]),
        round([dart(20), dart(20), dart(60, "t")]),
        round([dart(60, "t"), dart(60, "t"), dart(60, "t")], true),
      ],
      1001,
    );
    expect(s.count180).toBe(1);
    expect(s.count140).toBe(2);
    expect(s.count100).toBe(3);
    expect(s.busts).toBe(1);
    expect(s.highestScore).toBe(180);
  });
});

describe("firstNineOf", () => {
  it("uses the first three rounds of every leg", () => {
    const rounds = [
      round([dart(20), dart(20), dart(20)]),
      round([dart(20), dart(20), dart(20)]),
      round([dart(20), dart(20), dart(20)]),
      round([dart(60, "t"), dart(60, "t"), dart(60, "t")]),
    ];
    expect(firstNineOf(analyzeRounds(rounds, 1001))).toBeCloseTo(60);
    expect(firstNineOf([])).toBe(0);
  });
});

const player = (
  uuid: string,
  rounds: MatchRound[],
  isWinner: boolean,
): Player =>
  ({
    uuid,
    username: uuid,
    rounds,
    isWinner,
    scoreLeft: 0,
    legsWon: 0,
    setsWon: 0,
  }) as unknown as Player;

const match = (
  id: string,
  at: number,
  players: Player[],
  status: Match["matchStatus"] = "finished",
): Match =>
  ({
    uuid: id,
    createdAt: at,
    matchStatus: status,
    initialScore: 40,
    matchCheckout: "Double",
    players,
  }) as unknown as Match;

describe("computePlayerOverview", () => {
  it("is empty without matches", () => {
    const o = computePlayerOverview([], "me");
    expect(o.matches).toBe(0);
    expect(o.winRate).toBe(0);
    expect(o.average).toBe(0);
    expect(o.recent).toEqual([]);
  });

  it("ignores aborted matches and matches without the player", () => {
    const o = computePlayerOverview(
      [
        match(
          "a",
          1,
          [player("me", [], true), player("x", [], false)],
          "aborted",
        ),
        match("b", 2, [player("x", [], true), player("y", [], false)]),
      ],
      "me",
    );
    expect(o.matches).toBe(0);
  });

  it("aggregates wins, opponents and chronological order", () => {
    const win = [round([dart(40, "d")])];
    const loss = [round([miss(), miss(), miss()], true)];
    const o = computePlayerOverview(
      [
        match("m2", 20, [player("me", loss, false), player("bob", win, true)]),
        match("m1", 10, [player("me", win, true), player("bob", loss, false)]),
        match("m3", 30, [
          player("me", win, true),
          player("bot-dave", loss, false),
        ]),
      ],
      "me",
    );
    expect(o.matches).toBe(3);
    expect(o.wins).toBe(2);
    expect(o.winRate).toBeCloseTo(66.666, 2);
    expect(o.averageSeries.map((s) => s.uuid)).toEqual(["m1", "m2", "m3"]);
    expect(o.recent[0].uuid).toBe("m3");
    const bob = o.opponents.find((p) => p.uuid === "bob");
    expect(bob).toMatchObject({ played: 2, wins: 1, losses: 1 });
    expect(o.checkouts).toBe(2);
    expect(o.doubleQuote).toBeCloseTo((2 / 5) * 100);
    expect(o.highestScore).toBe(40);
  });
});
