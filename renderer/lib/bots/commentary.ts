import type { BotEvent, BotProfile, HeadToHead, PlayStyle } from "./types";
import type { Rng } from "./throwDart";

const pick = <T>(list: T[], rng: Rng): T =>
  list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** The bot's line for an event, or undefined when this bot stays silent. */
export const say = (
  bot: BotProfile,
  event: BotEvent,
  rng: Rng = Math.random,
): string | undefined => {
  const lines = bot.lines[event];
  return lines && lines.length > 0 ? pick(lines, rng) : undefined;
};

/** Greeting that reacts to the shared history with the player. */
export const greet = (
  bot: BotProfile,
  history: HeadToHead,
  rng: Rng = Math.random,
): string | undefined => {
  if (history.played === 0)
    return say(bot, "firstMeeting", rng) ?? say(bot, "greeting", rng);
  if (history.botWins > history.playerWins)
    return say(bot, "rematchAfterBotWin", rng) ?? say(bot, "greeting", rng);
  if (history.playerWins > 0)
    return say(bot, "rematchAfterPlayerWin", rng) ?? say(bot, "greeting", rng);
  return say(bot, "greeting", rng);
};

/**
 * Observation about the player's style. Needs a few darts of data, otherwise
 * nothing is said (no comments from noise).
 */
export const commentOnStyle = (style: PlayStyle): BotEvent | undefined => {
  if (style.dartsThrown < 15) return undefined;
  if (style.missShare > 0.2) return "styleManyMisses";
  if (style.twentyShare > 0.45) return "styleTwentyFan";
  if (style.average >= 60) return "styleStrong";
  if (style.average < 30) return "styleBeginner";
  return undefined;
};
