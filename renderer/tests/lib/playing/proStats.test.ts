import { describe, expect, it } from "vitest";
import type { DartThrow, Match, MatchRound, Player } from "@/types/match";
import { analyzeMatch } from "@/lib/playing/stats/analyzeMatch";
import {
  analyzeRounds,
  isRoundTotalRound,
} from "@/lib/playing/stats/analyzeRounds";
import {
  computePlayerMatchStats,
  mergeMatchStats,
} from "@/lib/playing/stats/playerMatchStats";
import { reconstructLegs } from "@/lib/playing/stats/reconstructLegs";
import { computePlayerOverview } from "@/lib/playing/stats/playerOverview";

const mk = (
  zone: number,
  score: number,
  kind: "s" | "d" | "t" | "bull" | "outer" = "s",
): DartThrow => ({
  dartboardZone: zone,
  score,
  isDouble: kind === "d",
  isTriple: kind === "t",
  isBullseye: kind === "bull",
  isOuterBull: kind === "outer",
  isMissed: score === 0,
});
const S = (n: number) => mk(n, n);
const D = (n: number) => mk(n, n * 2, "d");
const T = (n: number) => mk(n, n * 3, "t");
const BULL = mk(50, 50, "bull");
const MISS = mk(0, 0);

const round = (
  darts: DartThrow[],
  opts: { bust?: boolean; time?: number } = {},
): MatchRound => {
  const padded = [...darts];
  while (padded.length < 3 && !opts.bust === false) padded.push(MISS);
  return {
    elapsedTime: opts.time ?? 0,
    isBust: !!opts.bust,
    roundAverage: 0,
    roundTotal: darts.reduce((s, d) => s + d.score, 0),
    throwDetails: opts.bust ? padded : darts.length === 3 ? darts : padded,
  };
};
/** Non-finishing round, padded to three darts. */
const pad = (darts: DartThrow[], time = 0): MatchRound => {
  const p = [...darts];
  while (p.length < 3) p.push(MISS);
  return round(p, { time });
};
/** Sum-input round (one synthetic dart without a zone). */
const sum = (total: number): MatchRound => ({
  elapsedTime: 0,
  isBust: false,
  roundAverage: total,
  roundTotal: total,
  throwDetails: [mk(0, total)],
});

const player = (uuid: string, rounds: MatchRound[], win = false): Player =>
  ({
    uuid,
    username: uuid,
    rounds,
    isWinner: win,
    scoreLeft: 0,
    legsWon: 0,
    setsWon: 0,
  }) as unknown as Player;

const match = (
  players: Player[],
  extra: Partial<Match> = {},
  initialScore = 40,
): Match =>
  ({
    uuid: "m",
    createdAt: 1,
    matchStatus: "finished",
    initialScore,
    matchCheckout: "Double",
    players,
    ...extra,
  }) as unknown as Match;

describe("reconstructLegs", () => {
  it("uses stored starters", () => {
    const m = match(
      [
        player("a", [pad([]), round([D(20)])]),
        player("b", [round([D(20)]), pad([])]),
      ],
      { legStarters: [0, 1] },
    );
    const r = reconstructLegs(m)!;
    expect(r.source).toBe("stored");
    expect(r.legs).toEqual([
      { starter: 0, winner: 1 },
      { starter: 1, winner: 0 },
    ]);
    expect(r.legOfRound).toEqual([
      [0, 1],
      [0, 1],
    ]);
  });

  it("falls back to alternation for old matches", () => {
    const m = match([
      player("a", [pad([]), round([D(20)])]),
      player("b", [round([D(20)]), pad([])]),
    ]);
    const r = reconstructLegs(m)!;
    expect(r.source).toBe("alternating");
    expect(r.legs.map((l) => l.starter)).toEqual([0, 1]);
  });

  it("recognises the legacy rule (winner + 1 throws first)", () => {
    // leg 1 starter a, b wins; legacy: a starts leg 2 again, a wins
    const m = match([
      player("a", [pad([]), pad([]), round([D(20)])]),
      player("b", [round([D(20)]), pad([])]),
    ]);
    const r = reconstructLegs(m)!;
    expect(r.source).toBe("legacy");
    expect(r.legs).toEqual([
      { starter: 0, winner: 1 },
      { starter: 0, winner: 0 },
    ]);
  });

  it("returns undefined for contradictory data", () => {
    const m = match([
      player("a", [pad([]), pad([]), pad([])]),
      player("b", []),
    ]);
    expect(reconstructLegs(m)).toBeUndefined();
  });

  it("handles a match without rounds and an unfinished last leg", () => {
    expect(
      reconstructLegs(match([player("a", []), player("b", [])]))?.legs,
    ).toEqual([]);
    const m = match([player("a", [pad([]), pad([])]), player("b", [pad([])])], {
      matchStatus: "aborted",
    });
    const r = reconstructLegs(m)!;
    expect(r.legs).toEqual([{ starter: 0, winner: undefined }]);
  });

  it("works for 3 players", () => {
    const m = match(
      [
        player("a", [pad([]), pad([])]),
        player("b", [pad([]), round([D(20)])]),
        player("c", [round([D(20)])]),
      ],
      { legStarters: [0, 1] },
    );
    // leg1 (a,b,c): c wins on its first round; leg2 starter b: b miss? b has 2 rounds
    const r = reconstructLegs(m)!;
    expect(r.legs[0]).toEqual({ starter: 0, winner: 2 });
  });
});

describe("analyzeMatch with legs", () => {
  const m = match(
    [
      player("a", [round([T(20)]), round([T(20), D(20)])], false),
      player("b", [round([T(20), D(20)]), pad([])], false),
    ],
    { legStarters: [0, 1] },
    100,
  );

  it("resets the remaining score after a leg lost to the opponent", () => {
    const a = analyzeMatch(m);
    const r1 = a.players[0].rounds[1];
    expect(r1.legIndex).toBe(1);
    expect(r1.startRemaining).toBe(100);
    expect(r1.bust).toBe(false);
    expect(r1.checkout).toBe(true);
    expect(r1.finishField).toBe(20);
  });

  it("computes throw-in and break of throw", () => {
    const [a, b] = analyzeMatch(m).players;
    expect(a.stats.ownStart).toEqual({ played: 1, won: 0, quote: 0 });
    expect(a.stats.breakOfThrow).toEqual({ played: 1, won: 1, quote: 100 });
    expect(b.stats.ownStart).toEqual({ played: 1, won: 0, quote: 0 });
    expect(b.stats.breakOfThrow?.quote).toBe(100);
    expect(a.stats.legsWon).toBe(1);
    expect(a.stats.bestLegDarts).toBe(2);
  });

  it("omits throw-in stats when legs can't be rebuilt", () => {
    const bad = match([
      player("a", [pad([]), pad([]), pad([])]),
      player("b", []),
    ]);
    const [a] = analyzeMatch(bad).players;
    expect(a.stats.ownStart).toBeUndefined();
    expect(a.stats.breakOfThrow).toBeUndefined();
  });

  it("does not count unfinished legs for throw-in", () => {
    const part = match([player("a", [pad([])]), player("b", [])], {
      matchStatus: "aborted",
    });
    expect(analyzeMatch(part).players[0].stats.ownStart).toBeUndefined();
  });
});

describe("checkout quote (PDC style)", () => {
  it("counts visits with a possible finish", () => {
    const s = computePlayerMatchStats(
      [
        pad([T(20), T(20), MISS]), // 170 -> 50, attempt, no finish
        round([BULL]), // 50 -> 0
      ],
      170,
    );
    expect(s.checkoutAttempts).toBe(2);
    expect(s.checkouts).toBe(1);
    expect(s.checkoutQuote).toBe(50);
    expect(s.doubleFields).toEqual([
      { field: 25, attempts: 2, hits: 1, quote: 50 },
    ]);
    expect(s.favouriteDouble).toBe(25);
  });

  it("does not count bogey numbers or far-away scores", () => {
    const s = computePlayerMatchStats([pad([S(20), S(20), S(20)])], 169);
    expect(s.checkoutAttempts).toBe(0);
    expect(s.checkoutQuote).toBeUndefined();
    const far = computePlayerMatchStats([pad([S(20)])], 501);
    expect(far.checkoutAttempts).toBe(0);
  });

  it("tracks busts on a double as failed attempt", () => {
    const s = computePlayerMatchStats(
      [round([S(20), S(20)], { bust: true })], // 40 -> bust on the way
      40,
    );
    expect(s.checkoutAttempts).toBe(1);
    expect(s.checkouts).toBe(0);
    expect(s.checkoutQuote).toBe(0);
  });

  it("builds per-double stats and the favourite double", () => {
    const s = computePlayerMatchStats(
      [pad([MISS, MISS, MISS]), round([D(16)])],
      32,
    );
    const d16 = s.doubleFields.find((d) => d.field === 16)!;
    expect(d16.attempts).toBe(4);
    expect(d16.hits).toBe(1);
    expect(d16.quote).toBe(25);
    expect(s.favouriteDouble).toBe(16);
    expect(s.checkoutAttempts).toBe(2);
    expect(s.checkoutQuote).toBe(50);
  });

  it("is undefined for non-double checkouts", () => {
    const s = computePlayerMatchStats([round([S(20)])], 20, "Single");
    expect(s.checkouts).toBe(1);
    expect(s.checkoutAttempts).toBe(0);
    expect(s.checkoutQuote).toBeUndefined();
  });

  it("sum input: attempt by start score, no dart-level data", () => {
    const s = computePlayerMatchStats([sum(60), sum(41)], 101);
    expect(s.checkoutAttempts).toBe(2);
    expect(s.checkouts).toBe(1);
    expect(s.doubleAttempts).toBe(0);
    expect(s.knownDarts).toBe(0);
    expect(s.doubleShare).toBeUndefined();
    expect(analyzeRounds([sum(60)], 101)[0].darts).toBe(3);
  });
});

describe("legs and darters", () => {
  const legs: MatchRound[] = [
    // leg 1 in 7 darts (301)
    round([T(20), T(20), T(20)]),
    round([T(20), T(19), mk(0, 0)]), // 117 -> rem 4
    round([D(2)]),
    // leg 2 in 14 darts
    pad([S(20), S(20), S(20)]),
    pad([S(20), S(20), S(20)]),
    pad([S(20), S(20), S(20)]),
    pad([S(20), S(20), S(20)]),
    round([T(17), D(5)]),
  ];
  it("computes dart counts per won leg", () => {
    const s = computePlayerMatchStats(legs, 301);
    expect(s.legsWon).toBe(2);
    expect(s.bestLegDarts).toBe(7);
    expect(s.worstLegDarts).toBe(14);
    expect(s.avgDartsPerLeg).toBe(10.5);
    expect(s.legsIn9).toBe(1);
    expect(s.legsIn12).toBe(1);
    expect(s.legsIn15).toBe(2);
  });
  it("ignores darter counts for small start scores", () => {
    const s = computePlayerMatchStats([round([D(20)])], 40);
    expect(s.legsWon).toBe(1);
    expect(s.legsIn9).toBe(0);
  });
  it("has no leg values without finished legs", () => {
    const s = computePlayerMatchStats([pad([S(1)])], 40);
    expect(s.avgDartsPerLeg).toBeUndefined();
    expect(s.bestLegDarts).toBeUndefined();
    expect(s.worstLegDarts).toBeUndefined();
  });
});

describe("scoring, consistency, real average, time", () => {
  it("counts 60+/100+/140+/180 and busts as 0", () => {
    const s = computePlayerMatchStats(
      [
        pad([T(20), T(20), T(20)]),
        pad([T(20), S(20)]),
        pad([S(20)]),
        round([T(20), T(20), T(20)], { bust: true }),
      ],
      501,
    );
    expect(s.count180).toBe(1);
    expect(s.count100).toBe(1);
    expect(s.count60).toBe(2);
    expect(s.busts).toBe(1);
  });

  it("standard deviation excludes the checkout round", () => {
    const s = computePlayerMatchStats(
      [pad([S(20), S(20), S(20)]), pad([T(20), T(20), T(20)]), round([D(20)])],
      60 + 180 + 40,
    );
    // rounds 60 and 180 -> mean 120, sd 60
    expect(s.consistency).toBeCloseTo(60);
    expect(s.realAverage).toBeCloseTo(120);
    expect(s.average).toBeCloseTo((280 / 7) * 3);
  });

  it("is undefined for one round or no rounds", () => {
    expect(computePlayerMatchStats([], 501).consistency).toBeUndefined();
    expect(computePlayerMatchStats([], 501).realAverage).toBeUndefined();
    expect(
      computePlayerMatchStats([pad([S(20)])], 501).consistency,
    ).toBeUndefined();
    expect(computePlayerMatchStats([], 501).checkoutQuote).toBeUndefined();
  });

  it("averages round time only where time exists", () => {
    const s = computePlayerMatchStats(
      [pad([S(1)], 10), pad([S(1)], 20), pad([S(1)], 0)],
      501,
    );
    expect(s.avgRoundSeconds).toBe(15);
    expect(
      computePlayerMatchStats([pad([S(1)])], 501).avgRoundSeconds,
    ).toBeUndefined();
  });
});

describe("heat map and shares", () => {
  it("counts fields and shares of doubles/triples", () => {
    const s = computePlayerMatchStats(
      [
        pad([T(20), T(20), S(5)]),
        pad([D(16), BULL, mk(25, 25, "outer")]),
        pad([MISS, MISS, S(1)]),
      ],
      1001,
    );
    expect(s.knownDarts).toBe(9);
    expect(s.heat.triples[20]).toBe(2);
    expect(s.heat.singles[5]).toBe(1);
    expect(s.heat.doubles[16]).toBe(1);
    expect(s.heat.bull).toBe(1);
    expect(s.heat.outerBull).toBe(1);
    expect(s.heat.misses).toBe(2);
    expect(s.tripleShare).toBeCloseTo((2 / 9) * 100);
    expect(s.doubleShare).toBeCloseTo((2 / 9) * 100); // D16 + bull
  });

  it("does not count padding after a bust", () => {
    const s = computePlayerMatchStats([round([T(20)], { bust: true })], 50);
    expect(s.knownDarts).toBe(1);
  });
});

describe("merge and overview", () => {
  it("merges tallies exactly", () => {
    const a = computePlayerMatchStats([pad([T(20), T(20), T(20)])], 501);
    const b = computePlayerMatchStats(
      [pad([S(20), S(20), S(20)]), round([D(20)])],
      100,
    );
    const m = mergeMatchStats([a, b]);
    expect(m.rounds).toBe(3);
    expect(m.highestScore).toBe(180);
    expect(m.heat.triples[20]).toBe(3);
    expect(m.average).toBeCloseTo(((180 + 60 + 40) / 7) * 3);
    expect(mergeMatchStats([]).average).toBe(0);
    expect(mergeMatchStats([]).checkoutQuote).toBeUndefined();
  });

  it("provides aggregate stats in the overview", () => {
    const m1 = match(
      [
        player("me", [pad([]), round([D(20)])], true),
        player("bot", [round([D(20)]), pad([])]),
      ],
      { legStarters: [0, 1] },
    );
    const o = computePlayerOverview([m1], "me");
    expect(o.pro.legsWon).toBe(1);
    expect(o.pro.ownStart?.played).toBe(1);
    expect(o.pro.breakOfThrow?.quote).toBe(100);
    expect(computePlayerOverview([], "me").pro.ownStart).toBeUndefined();
  });
});

describe("exact vs. round-total input", () => {
  const stats = (rounds: MatchRound[], initial = 40) =>
    computePlayerMatchStats(rounds, initial, "Double");
  const flagged = (total: number): MatchRound => {
    const r = sum(total);
    return {
      ...r,
      isRoundTotal: true,
      throwDetails: [{ ...r.throwDetails[0], isRoundTotal: true }],
    };
  };

  it("exact only: 100 % exact, dart values present", () => {
    const s = stats([pad([S(20)]), round([D(10)])]);
    expect(s.exactRounds).toBe(2);
    expect(s.exactShare).toBe(100);
    expect(s.legsWonExact).toBe(1);
    expect(s.knownDarts).toBeGreaterThan(0);
    expect(s.bestLegDarts).toBeDefined();
  });

  it("sums only: 0 % exact, no dart-level values, sum values kept", () => {
    const s = stats([sum(20), sum(20)]);
    expect(s.exactRounds).toBe(0);
    expect(s.exactShare).toBe(0);
    expect(s.knownDarts).toBe(0);
    expect(s.doubleAttempts).toBe(0);
    expect(s.doubleQuote).toBeUndefined();
    expect(s.favouriteDouble).toBeUndefined();
    expect(s.doubleShare).toBeUndefined();
    expect(s.average).toBeGreaterThan(0);
    expect(s.highestScore).toBe(20);
  });

  it("sum checkout counts as checkout but not as leg dart data", () => {
    const s = stats([sum(20), sum(20)]);
    expect(s.checkouts).toBe(1);
    expect(s.legsWon).toBe(1);
    expect(s.legsWonExact).toBe(0);
    expect(s.avgDartsPerLeg).toBeUndefined();
    expect(s.bestLegDarts).toBeUndefined();
    expect(s.legsIn9 + s.legsIn12 + s.legsIn15).toBe(0);
    expect(s.doubleFields).toEqual([]);
  });

  it("mixed: share is exact/rounds, dart values only from exact rounds", () => {
    const s = stats([sum(20), pad([S(20)]), round([D(10)])]);
    expect(s.rounds).toBe(3);
    expect(s.exactRounds).toBe(2);
    expect(s.exactShare).toBeCloseTo(66.67, 1);
    // leg contains a sum round -> dart count unknown
    expect(s.legsWon).toBe(1);
    expect(s.legsWonExact).toBe(0);
    expect(s.bestLegDarts).toBeUndefined();
    expect(s.knownDarts).toBeGreaterThan(0);
    expect(s.knownDarts).toBeLessThanOrEqual(6);
  });

  it("old data without the field is detected by shape", () => {
    const old = sum(20);
    expect(old.isRoundTotal).toBeUndefined();
    expect(isRoundTotalRound(old)).toBe(true);
    expect(isRoundTotalRound(flagged(20))).toBe(true);
    expect(isRoundTotalRound(pad([S(20)]))).toBe(false);
    expect(isRoundTotalRound(round([D(10)]))).toBe(false);
    expect(stats([old]).exactRounds).toBe(0);
  });

  it("an explicit flag also works for a zero-zone dart with score", () => {
    expect(stats([flagged(20), flagged(20)]).exactRounds).toBe(0);
  });

  it("merging keeps the exact share across matches", () => {
    const a = stats([sum(20), sum(20)]);
    const b = stats([pad([S(20)]), round([D(10)])]);
    const m = mergeMatchStats([a, b]);
    expect(m.rounds).toBe(4);
    expect(m.exactRounds).toBe(2);
    expect(m.exactShare).toBe(50);
    expect(m.legsWon).toBe(2);
    expect(m.legsWonExact).toBe(1);
    expect(m.avgDartsPerLeg).toBe(b.avgDartsPerLeg);
  });
});
