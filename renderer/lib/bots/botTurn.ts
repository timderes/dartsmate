import { boardTapToIntents } from "@/lib/multiplayer/boardIntents";
import type { Intent } from "@/lib/multiplayer/protocol";
import type { GameState } from "@/types/GameState";
import { THROWS_PER_ROUND } from "@/utils/constants";
import { planTarget } from "./planTarget";
import { throwDart, type Rng, type ThrowResult } from "./throwDart";
import type { BotProfile } from "./types";

export type BotDart = { result: ThrowResult; intents: Intent[] };

/**
 * Next dart of the bot whose turn it is: aim, simulate the throw with the bot's skill
 * and translate it to the same intents a human tap would produce.
 * Returns undefined when it is not a bot's turn to throw.
 */
export const nextBotDart = (
  state: GameState,
  bot: BotProfile,
  rng: Rng = Math.random,
): BotDart | undefined => {
  const player = state.players[state.currentPlayerIndex];
  if (player?.uuid !== bot.id) return undefined;
  if (state.matchStatus === "finished" || state.matchStatus === "aborted")
    return undefined;
  const dartsLeft = THROWS_PER_ROUND - state.matchRound.length;
  if (dartsLeft <= 0) return undefined;

  // Points already thrown this round count against the remaining score.
  const thrown = state.matchRound.reduce((sum, d) => sum + d.score, 0);
  const scoreLeft = player.scoreLeft - thrown;
  // A bust or a won leg ends the round early: nothing left to throw.
  if (scoreLeft <= 0 || (scoreLeft === 1 && state.matchCheckout === "Double"))
    return undefined;

  const target = planTarget(
    scoreLeft,
    dartsLeft,
    state.matchCheckout,
    bot.skill,
    bot.favoriteZone,
  );
  const result = throwDart(target, bot.skill, rng);
  const mult =
    result.multiplier === 3
      ? "triple"
      : result.multiplier === 2
        ? "double"
        : "single";
  return {
    result,
    intents: boardTapToIntents(state.multiplier, result.zone, mult),
  };
};
