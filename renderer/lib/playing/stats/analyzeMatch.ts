import type { Match, Player } from "@/types/match";
import { analyzeRounds, type AnalyzedRound } from "./analyzeRounds";
import {
  computePlayerMatchStats,
  type PlayerMatchStats,
} from "./playerMatchStats";
import { reconstructLegs, type LegInfo } from "./reconstructLegs";

export type AnalyzedPlayer = {
  player: Player;
  rounds: AnalyzedRound[];
  stats: PlayerMatchStats;
};

export type AnalyzedMatch = {
  players: AnalyzedPlayer[];
  /** Legs with their starter and winner; undefined when the turn order can't be rebuilt. */
  legs: LegInfo[] | undefined;
};

/**
 * Analyses every player of a match. Legs and throw-in are rebuilt from the
 * turn order, which also makes the remaining score correct after legs lost
 * to an opponent. Falls back to per-player analysis for inconsistent data.
 */
export const analyzeMatch = (match: Match): AnalyzedMatch => {
  const rebuilt = reconstructLegs(match);
  return {
    legs: rebuilt?.legs,
    players: match.players.map((player, playerIndex) => {
      const legOfRound = rebuilt?.legOfRound[playerIndex];
      return {
        player,
        rounds: analyzeRounds(
          player.rounds,
          match.initialScore,
          match.matchCheckout,
          legOfRound,
        ),
        stats: computePlayerMatchStats(
          player.rounds,
          match.initialScore,
          match.matchCheckout,
          rebuilt && legOfRound
            ? { playerIndex, legOfRound, legs: rebuilt.legs }
            : undefined,
        ),
      };
    }),
  };
};
