import type { Match, Player } from "@/types/match";

/** Result of a match from the point of view of one profile. */
export type MatchOutcome = "won" | "lost" | "aborted" | "open";

export type ResultFilter = "all" | "won" | "lost" | "aborted";

export type HistoryFilter = {
  /** uuid of the opponent, "all" for no restriction */
  opponent: string;
  /** initial score as string (e.g. "501"), "all" for no restriction */
  mode: string;
  result: ResultFilter;
};

export const DEFAULT_HISTORY_FILTER: HistoryFilter = {
  opponent: "all",
  mode: "all",
  result: "all",
};

/** Returns the outcome of `match` for the profile `uuid`. */
export const getMatchOutcome = (match: Match, uuid?: string): MatchOutcome => {
  if (match.matchStatus === "aborted") return "aborted";
  if (match.matchStatus !== "finished") return "open";
  const winner = match.players.find((player) => player.isWinner);
  if (!winner || !uuid) return "open";
  return winner.uuid === uuid ? "won" : "lost";
};

export const isParticipant = (match: Match, uuid?: string): boolean =>
  !!uuid && match.players.some((player) => player.uuid === uuid);

/** Players of the match except the profile itself. */
export const getOpponents = (match: Match, uuid?: string): Player[] =>
  match.players.filter((player) => player.uuid !== uuid);

/** Newest match first. Does not mutate the input. */
export const sortNewestFirst = (matches: Match[]): Match[] =>
  [...matches].sort((a, b) => b.createdAt - a.createdAt);

/** All distinct opponents of the profile, sorted by name. */
export const collectOpponents = (matches: Match[], uuid?: string): Player[] => {
  const byUuid = new Map<string, Player>();
  for (const match of matches) {
    for (const opponent of getOpponents(match, uuid)) {
      if (!byUuid.has(opponent.uuid)) byUuid.set(opponent.uuid, opponent);
    }
  }
  return [...byUuid.values()].sort((a, b) =>
    a.username.localeCompare(b.username),
  );
};

/** Distinct initial scores, ascending. */
export const collectModes = (matches: Match[]): number[] =>
  [...new Set(matches.map((match) => match.initialScore))].sort(
    (a, b) => a - b,
  );

export const filterMatches = (
  matches: Match[],
  filter: HistoryFilter,
  uuid?: string,
): Match[] =>
  matches.filter((match) => {
    if (
      filter.opponent !== "all" &&
      !match.players.some((player) => player.uuid === filter.opponent)
    ) {
      return false;
    }
    if (filter.mode !== "all" && String(match.initialScore) !== filter.mode) {
      return false;
    }
    if (filter.result !== "all") {
      const outcome = getMatchOutcome(match, uuid);
      if (outcome !== filter.result) return false;
    }
    return true;
  });

export const isFilterActive = (filter: HistoryFilter): boolean =>
  filter.opponent !== "all" || filter.mode !== "all" || filter.result !== "all";

export type HistorySummary = {
  played: number;
  wins: number;
  losses: number;
  aborted: number;
  /** Share of won matches among decided (won + lost) matches, 0-100. */
  winRate: number;
};

export const summarizeMatches = (
  matches: Match[],
  uuid?: string,
): HistorySummary => {
  let wins = 0;
  let losses = 0;
  let aborted = 0;
  for (const match of matches) {
    const outcome = getMatchOutcome(match, uuid);
    if (outcome === "won") wins += 1;
    else if (outcome === "lost") losses += 1;
    else if (outcome === "aborted") aborted += 1;
  }
  const decided = wins + losses;
  return {
    played: matches.length,
    wins,
    losses,
    aborted,
    winRate: decided === 0 ? 0 : Math.round((wins / decided) * 100),
  };
};
