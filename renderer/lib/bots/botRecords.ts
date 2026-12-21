import type { Match } from "@/types/match";
import { computeDuelStats } from "@/lib/playing/headToHead";
import type { BotProfile } from "./types";

export type DuelResult = "win" | "loss" | "draw";

/** The player's balance against one bot, always from the player's side. */
export type BotRecord = {
  played: number;
  wins: number;
  losses: number;
  /** Finished duels without a winner (aborted/tied). */
  draws: number;
  /** Wins / played, 0–1; undefined without duels. */
  winRate: number | undefined;
  playerAverage: number | undefined;
  botAverage: number | undefined;
  /** Oldest first, up to `recent` entries. */
  recent: DuelResult[];
  /** Player's per-duel 3-dart average, oldest first (undefined = no throws). */
  averageTrend: (number | undefined)[];
};

export type BotSort = "strength" | "strengthDesc" | "wins" | "winRate" | "name";
export type BotFilter = "all" | "played" | "unbeaten" | "unplayed" | "lost";

const toResult = (r: "a" | "b" | "none"): DuelResult =>
  r === "a" ? "win" : r === "b" ? "loss" : "draw";

export const emptyRecord = (): BotRecord => ({
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  winRate: undefined,
  playerAverage: undefined,
  botAverage: undefined,
  recent: [],
  averageTrend: [],
});

/** Per-duel player averages in chronological order (finished matches only). */
const trendAgainst = (
  matches: Match[],
  humanUuid: string,
  botId: string,
  limit: number,
): (number | undefined)[] =>
  matches
    .filter(
      (m) =>
        m.matchStatus === "finished" &&
        m.players.some((p) => p.uuid === humanUuid) &&
        m.players.some((p) => p.uuid === botId),
    )
    .sort((x, y) => x.createdAt - y.createdAt)
    .map((m) => {
      const rounds = m.players.find((p) => p.uuid === humanUuid)!.rounds;
      return rounds.length
        ? rounds.reduce((s, r) => s + r.roundTotal, 0) / rounds.length
        : undefined;
    })
    .slice(-limit);

export const computeBotRecord = (
  matches: Match[],
  humanUuid: string,
  botId: string,
  recent = 8,
): BotRecord => {
  if (humanUuid === botId) return emptyRecord();
  // Wide window so `recent` is the only limiter of the dots.
  const d = computeDuelStats(matches, humanUuid, botId, recent);
  return {
    played: d.played,
    wins: d.winsA,
    losses: d.winsB,
    draws: d.played - d.winsA - d.winsB,
    winRate: d.played ? d.winsA / d.played : undefined,
    playerAverage: d.averageA,
    botAverage: d.averageB,
    recent: d.recent.map(toResult),
    averageTrend: d.played
      ? trendAgainst(matches, humanUuid, botId, recent)
      : [],
  };
};

export const computeAllBotRecords = (
  matches: Match[],
  humanUuid: string,
  bots: BotProfile[],
): Record<string, BotRecord> =>
  Object.fromEntries(
    bots.map((b) => [b.id, computeBotRecord(matches, humanUuid, b.id)]),
  );

export type BotsOverview = {
  played: number;
  wins: number;
  losses: number;
  /** Bots beaten at least once / bots played at least once. */
  beaten: number;
  met: number;
  total: number;
  /** Highest-rated bot the player has beaten. */
  strongestBeaten: BotProfile | undefined;
  /** Most played bot (ties: higher rating). */
  favorite: BotProfile | undefined;
};

export const computeBotsOverview = (
  bots: BotProfile[],
  records: Record<string, BotRecord>,
): BotsOverview => {
  let played = 0;
  let wins = 0;
  let losses = 0;
  let beaten = 0;
  let met = 0;
  let strongestBeaten: BotProfile | undefined;
  let favorite: BotProfile | undefined;
  for (const b of bots) {
    const r = records[b.id];
    if (!r || r.played === 0) continue;
    played += r.played;
    wins += r.wins;
    losses += r.losses;
    met++;
    if (r.wins > 0) {
      beaten++;
      if (!strongestBeaten || b.rating > strongestBeaten.rating)
        strongestBeaten = b;
    }
    const fr = favorite ? records[favorite.id].played : -1;
    if (r.played > fr || (r.played === fr && b.rating > favorite!.rating))
      favorite = b;
  }
  return {
    played,
    wins,
    losses,
    beaten,
    met,
    total: bots.length,
    strongestBeaten,
    favorite,
  };
};

export const filterBots = (
  bots: BotProfile[],
  records: Record<string, BotRecord>,
  filter: BotFilter,
): BotProfile[] =>
  bots.filter((b) => {
    const r = records[b.id] ?? emptyRecord();
    switch (filter) {
      case "played":
        return r.played > 0;
      case "unplayed":
        return r.played === 0;
      case "unbeaten":
        return r.wins === 0;
      case "lost":
        return r.losses > 0;
      default:
        return true;
    }
  });

/** Stable, non-mutating sort; bots without data always sink for winRate. */
export const sortBots = (
  bots: BotProfile[],
  records: Record<string, BotRecord>,
  sort: BotSort,
): BotProfile[] => {
  const rec = (b: BotProfile): BotRecord => records[b.id] ?? emptyRecord();
  const cmp: Record<BotSort, (a: BotProfile, b: BotProfile) => number> = {
    strength: (a, b) => a.rating - b.rating,
    strengthDesc: (a, b) => b.rating - a.rating,
    wins: (a, b) => rec(b).wins - rec(a).wins,
    winRate: (a, b) => {
      const x = rec(a).winRate;
      const y = rec(b).winRate;
      if (x === undefined && y === undefined) return 0;
      if (x === undefined) return 1;
      if (y === undefined) return -1;
      return y - x || rec(b).played - rec(a).played;
    },
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return [...bots].sort(
    (a, b) =>
      cmp[sort](a, b) || a.rating - b.rating || a.id.localeCompare(b.id),
  );
};

/** Personality tags derived from the skill data, so they never go stale. */
export type BotTrait =
  "moody" | "overconfident" | "chatty" | "quiet" | "steady";

export const traitsOf = (bot: BotProfile): BotTrait[] => {
  const t: BotTrait[] = [];
  if ((bot.skill.streak ?? 0) >= 0.1) t.push("moody");
  else t.push("steady");
  if (bot.skill.overconfident) t.push("overconfident");
  if ((bot.chatty ?? 0.5) >= 0.6) t.push("chatty");
  else if ((bot.chatty ?? 0.5) <= 0.25) t.push("quiet");
  return t;
};

/** Strength stage 1–5 from the rating (bar display). */
export const strengthStars = (rating: number): number =>
  rating <= 30 ? 1 : rating <= 45 ? 2 : rating <= 60 ? 3 : rating <= 80 ? 4 : 5;
