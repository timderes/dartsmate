import type { Match, MatchRound, Player } from "@/types/match";
import { commentOnStyle, greet, say } from "./commentary";
import type { Rng } from "./throwDart";
import type { BotEvent, BotProfile, HeadToHead, PlayStyle } from "./types";

/** Past finished matches between this bot and this player. */
export const computeHeadToHead = (
  matches: Match[],
  botId: string,
  playerUuid: string,
): HeadToHead => {
  const h: HeadToHead = { played: 0, botWins: 0, playerWins: 0 };
  for (const m of matches) {
    if (m.matchStatus !== "finished") continue;
    const bot = m.players.find((p) => p.uuid === botId);
    const human = m.players.find((p) => p.uuid === playerUuid);
    if (!bot || !human) continue;
    h.played++;
    if (bot.isWinner) h.botWins++;
    else if (human.isWinner) h.playerWins++;
  }
  return h;
};

export const styleOf = (rounds: MatchRound[]): PlayStyle => {
  const darts = rounds.flatMap((r) => r.throwDetails);
  const n = darts.length;
  const total = rounds.reduce((s, r) => s + r.roundTotal, 0);
  return {
    dartsThrown: n,
    average: rounds.length ? total / rounds.length : 0,
    twentyShare: n ? darts.filter((d) => d.dartboardZone === 20).length / n : 0,
    missShare: n ? darts.filter((d) => d.isMissed).length / n : 0,
  };
};

export type RoundContext = {
  bot: BotProfile;
  /** Who just finished a round. */
  roundBy: "bot" | "player";
  round: MatchRound;
  legWon: boolean;
  matchWon: boolean;
  /** Human's rounds so far, for style comments. */
  playerRounds: MatchRound[];
  /** How many rounds ago the bot last spoke about style. */
  roundsSinceStyleComment: number;
};

export type Comment = { event: BotEvent; text: string; style?: boolean };

/**
 * Decides whether the bot says something after a round. Like on chess.com the bot
 * is not chatty: big moments always get a line, small ones only sometimes, and a
 * style remark comes at most every 6 rounds.
 */
export const commentAfterRound = (
  ctx: RoundContext,
  rng: Rng = Math.random,
): Comment | undefined => {
  const { bot, roundBy, round } = ctx;
  const mine = roundBy === "bot";
  let event: BotEvent | undefined;
  let always = true;

  if (ctx.matchWon) event = mine ? "botWinsMatch" : "playerWinsMatch";
  else if (ctx.legWon) event = mine ? "botWinsLeg" : "playerWinsLeg";
  else if (round.roundTotal === 180) event = mine ? "bot180" : "player180";
  else if (round.isBust) {
    event = mine ? "botBust" : "playerBust";
    always = false;
  } else if (round.roundTotal >= 100) {
    event = mine ? "botScored100" : "playerScored100";
    always = false;
  }

  if (event) {
    const text = say(bot, event, rng);
    if (text && (always || rng() < 0.5)) return { event, text };
  }

  if (roundBy === "player" && ctx.roundsSinceStyleComment >= 6 && rng() < 0.4) {
    const styleEvent = commentOnStyle(styleOf(ctx.playerRounds));
    const text = styleEvent ? say(bot, styleEvent, rng) : undefined;
    if (styleEvent && text) return { event: styleEvent, text, style: true };
  }
  return undefined;
};

export const openingLine = (
  bot: BotProfile,
  matches: Match[],
  player: Pick<Player, "uuid">,
  rng: Rng = Math.random,
): string | undefined =>
  greet(bot, computeHeadToHead(matches, bot.id, player.uuid), rng);
