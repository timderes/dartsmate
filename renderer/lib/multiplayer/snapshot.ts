import type { GameState } from "@/types/GameState";
import type { DartThrow, Player } from "@/types/match";
import type { MatchSnapshot, NetPlayer, NetThrow } from "./protocol";

const toNetThrow = (t: DartThrow): NetThrow => ({
  dartboardZone: t.dartboardZone,
  score: t.score,
  isBullseye: t.isBullseye,
  isOuterBull: t.isOuterBull,
  isMissed: t.isMissed,
  isDouble: t.isDouble,
  isTriple: t.isTriple,
});

const toNetPlayer = (p: Player): NetPlayer => ({
  uuid: p.uuid,
  username: p.username,
  color: p.color,
  scoreLeft: p.scoreLeft,
  isWinner: p.isWinner,
  legsWon: p.legsWon,
  setsWon: p.setsWon,
  rounds: p.rounds.map((r) => ({
    elapsedTime: r.elapsedTime,
    isBust: r.isBust,
    roundAverage: r.roundAverage,
    roundTotal: r.roundTotal,
    throwDetails: r.throwDetails.map(toNetThrow),
  })),
});

/** Builds the guest-facing view of a game. Private profile fields are dropped here. */
export const toSnapshot = (state: GameState): MatchSnapshot => ({
  matchUuid: state.uuid,
  matchStatus: state.matchStatus,
  initialScore: state.initialScore,
  matchCheckout: state.matchCheckout,
  legs: state.legs,
  sets: state.sets,
  players: state.players.map(toNetPlayer),
  currentPlayerIndex: state.currentPlayerIndex,
  currentLegIndex: state.currentLegIndex,
  currentSetIndex: state.currentSetIndex,
  currentLegStartingPlayerIndex: state.currentLegStartingPlayerIndex,
  matchRound: state.matchRound.map(toNetThrow),
  multiplier: { ...state.multiplier },
});
