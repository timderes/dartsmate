import type { Match } from "@/types/match";
import { getBot } from "@/lib/bots/bots";
import {
  mergeMatchStats,
  per3,
  type PlayerMatchStats,
} from "./playerMatchStats";
import { analyzeMatch } from "./analyzeMatch";

export type OpponentRecord = {
  uuid: string;
  name: string;
  isBot: boolean;
  played: number;
  wins: number;
  losses: number;
  /** Own average against this opponent, per three darts. */
  average: number;
};

export type RecentMatch = {
  uuid: string;
  createdAt: number;
  won: boolean;
  average: number;
  opponents: string[];
  isBotMatch: boolean;
};

export type PlayerOverview = {
  matches: number;
  wins: number;
  /** 0-100, 0 without matches. */
  winRate: number;
  darts: number;
  average: number;
  firstNineAverage: number;
  bestAverage: number;
  highestScore: number;
  count180: number;
  count140: number;
  count100: number;
  checkouts: number;
  highestCheckout: number;
  doubleQuote: number | undefined;
  /** Chronological, one entry per match. */
  averageSeries: { createdAt: number; uuid: string; average: number }[];
  opponents: OpponentRecord[];
  botSummary: { played: number; wins: number };
  recent: RecentMatch[];
  /** Exact aggregate over all finished matches (checkout, legs, throw-in, heat map ...). */
  pro: PlayerMatchStats;
};

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** Aggregates all finished matches of one profile. Unfinished/aborted ones are ignored. */
export const computePlayerOverview = (
  allMatches: Match[],
  uuid: string,
  recentLimit = 8,
): PlayerOverview => {
  const matches = allMatches
    .filter(
      (m) =>
        m.matchStatus === "finished" && m.players.some((p) => p.uuid === uuid),
    )
    .sort((a, b) => a.createdAt - b.createdAt);

  const entries = matches.map((m) => {
    const analyzed = analyzeMatch(m);
    const mine = analyzed.players.find((p) => p.player.uuid === uuid)!;
    return { match: m, me: mine.player, stats: mine.stats };
  });

  const all: PlayerMatchStats[] = entries.map((e) => e.stats);
  const darts = sum(all.map((s) => s.darts));
  const points = sum(all.map((s) => s.average * (s.darts / 3)));
  const wins = entries.filter((e) => e.me.isWinner).length;
  const attempts = sum(all.map((s) => s.doubleAttempts));
  const hits = sum(all.map((s) => s.doubleHits));
  const firstNineWeighted = entries.filter((e) => e.stats.rounds > 0);

  const records = new Map<
    string,
    OpponentRecord & { points: number; d: number }
  >();
  for (const e of entries) {
    for (const p of e.match.players) {
      if (p.uuid === uuid) continue;
      const rec = records.get(p.uuid) ?? {
        uuid: p.uuid,
        name: p.username,
        isBot: getBot(p.uuid) !== undefined,
        played: 0,
        wins: 0,
        losses: 0,
        average: 0,
        points: 0,
        d: 0,
      };
      rec.played++;
      if (e.me.isWinner) rec.wins++;
      else if (p.isWinner) rec.losses++;
      rec.points += e.stats.average * (e.stats.darts / 3);
      rec.d += e.stats.darts;
      records.set(p.uuid, rec);
    }
  }
  const opponents = [...records.values()]
    .map(({ points: p, d, ...rec }) => ({ ...rec, average: per3(p, d) }))
    .sort((a, b) => b.played - a.played || a.name.localeCompare(b.name));

  const botEntries = entries.filter((e) =>
    e.match.players.some((p) => p.uuid !== uuid && getBot(p.uuid)),
  );

  return {
    pro: mergeMatchStats(all),
    matches: entries.length,
    wins,
    winRate: entries.length ? (wins / entries.length) * 100 : 0,
    darts,
    average: per3(points, darts),
    firstNineAverage: firstNineWeighted.length
      ? sum(firstNineWeighted.map((e) => e.stats.firstNineAverage)) /
        firstNineWeighted.length
      : 0,
    bestAverage: all.reduce((m, s) => Math.max(m, s.average), 0),
    highestScore: all.reduce((m, s) => Math.max(m, s.highestScore), 0),
    count180: sum(all.map((s) => s.count180)),
    count140: sum(all.map((s) => s.count140)),
    count100: sum(all.map((s) => s.count100)),
    checkouts: sum(all.map((s) => s.checkouts)),
    highestCheckout: all.reduce((m, s) => Math.max(m, s.highestCheckout), 0),
    doubleQuote: attempts > 0 ? (hits / attempts) * 100 : undefined,
    averageSeries: entries
      .filter((e) => e.stats.rounds > 0)
      .map((e) => ({
        createdAt: e.match.createdAt,
        uuid: e.match.uuid,
        average: e.stats.average,
      })),
    opponents,
    botSummary: {
      played: botEntries.length,
      wins: botEntries.filter((e) => e.me.isWinner).length,
    },
    recent: entries
      .slice(-recentLimit)
      .reverse()
      .map((e) => ({
        uuid: e.match.uuid,
        createdAt: e.match.createdAt,
        won: e.me.isWinner,
        average: e.stats.average,
        opponents: e.match.players
          .filter((p) => p.uuid !== uuid)
          .map((p) => p.username),
        isBotMatch: e.match.players.some(
          (p) => p.uuid !== uuid && getBot(p.uuid),
        ),
      })),
  };
};
