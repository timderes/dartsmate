import { describe, expect, it } from "vitest";
import { BOTS } from "@/lib/bots/bots";
import {
  computeAllBotRecords,
  computeBotRecord,
  computeBotsOverview,
  filterBots,
  sortBots,
  strengthStars,
  traitsOf,
} from "@/lib/bots/botRecords";
import type { Match, Player } from "@/types/match";

const mk = (
  id: string,
  at: number,
  humanWins: boolean | "none",
  botId: string,
  humanTotals: number[] = [60],
  botTotals: number[] = [30],
  status: Match["matchStatus"] = "finished",
): Match => {
  const p = (uuid: string, win: boolean, totals: number[]) =>
    ({
      uuid,
      isWinner: win,
      rounds: totals.map((roundTotal) => ({ roundTotal })),
    }) as unknown as Player;
  return {
    id,
    createdAt: at,
    matchStatus: status,
    players: [
      p("me", humanWins === true, humanTotals),
      p(botId, humanWins === false, botTotals),
    ],
  } as unknown as Match;
};

describe("computeBotRecord", () => {
  it("is empty without duels", () => {
    const r = computeBotRecord([], "me", "bot-fiete");
    expect(r.played).toBe(0);
    expect(r.winRate).toBeUndefined();
    expect(r.recent).toEqual([]);
    expect(r.averageTrend).toEqual([]);
  });

  it("counts wins, losses, draws from the player's side in order", () => {
    const ms = [
      mk("3", 3, false, "bot-fiete"),
      mk("1", 1, true, "bot-fiete"),
      mk("2", 2, "none", "bot-fiete"),
    ];
    const r = computeBotRecord(ms, "me", "bot-fiete");
    expect(r).toMatchObject({ played: 3, wins: 1, losses: 1, draws: 1 });
    expect(r.recent).toEqual(["win", "draw", "loss"]);
    expect(r.winRate).toBeCloseTo(1 / 3);
  });

  it("ignores unfinished matches and other bots", () => {
    const ms = [
      mk("1", 1, true, "bot-fiete", [60], [30], "playing" as never),
      mk("2", 2, true, "bot-lukas"),
    ];
    expect(computeBotRecord(ms, "me", "bot-fiete").played).toBe(0);
  });

  it("limits recent dots and trend to the newest, averages over all", () => {
    const ms = Array.from({ length: 12 }, (_, i) =>
      mk(String(i), i, i % 2 === 0, "bot-fiete", [i * 10]),
    );
    const r = computeBotRecord(ms, "me", "bot-fiete", 5);
    expect(r.played).toBe(12);
    expect(r.recent).toHaveLength(5);
    expect(r.averageTrend).toEqual([70, 80, 90, 100, 110]);
  });

  it("yields undefined trend entries for matches without throws", () => {
    const r = computeBotRecord(
      [mk("1", 1, true, "bot-fiete", [])],
      "me",
      "bot-fiete",
    );
    expect(r.averageTrend).toEqual([undefined]);
    expect(r.playerAverage).toBeUndefined();
  });

  it("returns empty for a human equal to the bot id", () => {
    expect(computeBotRecord([], "x", "x").played).toBe(0);
  });
});

describe("overview, filter, sort", () => {
  const bots = BOTS.slice(0, 4);
  const [a, b, c, d] = bots;
  const ms = [
    mk("1", 1, true, a.id),
    mk("2", 2, true, a.id),
    mk("3", 3, false, b.id),
    mk("4", 4, true, c.id),
  ];
  const recs = computeAllBotRecords(ms, "me", bots);

  it("aggregates", () => {
    const o = computeBotsOverview(bots, recs);
    expect(o).toMatchObject({
      played: 4,
      wins: 3,
      losses: 1,
      beaten: 2,
      met: 3,
      total: 4,
    });
    expect(o.favorite?.id).toBe(a.id);
    expect(o.strongestBeaten?.id).toBe(
      [a, c].sort((x, y) => y.rating - x.rating)[0].id,
    );
  });

  it("handles no data", () => {
    const o = computeBotsOverview(bots, {});
    expect(o.played).toBe(0);
    expect(o.favorite).toBeUndefined();
    expect(o.strongestBeaten).toBeUndefined();
  });

  it("filters", () => {
    expect(filterBots(bots, recs, "unplayed").map((x) => x.id)).toEqual([d.id]);
    expect(filterBots(bots, recs, "played")).toHaveLength(3);
    expect(filterBots(bots, recs, "lost").map((x) => x.id)).toEqual([b.id]);
    expect(filterBots(bots, recs, "unbeaten").map((x) => x.id)).toEqual([
      b.id,
      d.id,
    ]);
    expect(filterBots(bots, recs, "all")).toHaveLength(4);
  });

  it("sorts without mutating and sinks bots without data on winRate", () => {
    const copy = [...bots];
    const s = sortBots(bots, recs, "winRate");
    expect(bots).toEqual(copy);
    expect(s[s.length - 1].id).toBe(d.id);
    expect(s[s.length - 2].id).toBe(b.id); // 0 % beats "no data"
    expect(sortBots(bots, recs, "wins")[0].id).toBe(a.id);
    const desc = sortBots(bots, recs, "strengthDesc").map((x) => x.rating);
    expect(desc).toEqual([...desc].sort((x, y) => y - x));
    const names = sortBots(bots, {}, "name").map((x) => x.name);
    expect(names).toEqual([...names].sort((x, y) => x.localeCompare(y)));
  });
});

describe("traits and strength", () => {
  it("derives traits for every bot without throwing", () => {
    for (const bot of BOTS) expect(traitsOf(bot).length).toBeGreaterThan(0);
  });
  it("maps ratings to 1–5 stars monotonically", () => {
    const stars = BOTS.map((x) => strengthStars(x.rating));
    expect(Math.min(...stars)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...stars)).toBeLessThanOrEqual(5);
    expect(strengthStars(30)).toBe(1);
    expect(strengthStars(31)).toBe(2);
    expect(strengthStars(500)).toBe(5);
  });
});
