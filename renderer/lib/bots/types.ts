export type BotTier = "free" | "premium";

/** Everything a bot says is keyed by an event, so personalities stay data. */
export type BotEvent =
  | "greeting"
  | "playerScored100"
  | "player180"
  | "playerBust"
  | "botScored100"
  | "bot180"
  | "botBust"
  | "botWinsLeg"
  | "playerWinsLeg"
  | "botWinsMatch"
  | "playerWinsMatch"
  | "firstMeeting"
  | "rematchAfterBotWin"
  | "rematchAfterPlayerWin"
  | "styleManyMisses"
  | "styleTwentyFan"
  | "styleStrong"
  | "styleBeginner";

export type BotSkill = {
  /** 0 (beginner) … 1 (pro). Drives hit probabilities, see throwDart. */
  level: number;
};

export type BotProfile = {
  id: string;
  name: string;
  tagline: string;
  /** Emoji placeholder until real portraits exist. */
  avatar: string;
  color: string;
  /** Path of an SVG portrait under /public; falls back to the emoji. */
  portrait?: string;
  /** Segment the bot prefers when scoring (default 20). */
  favoriteZone?: number;
  /** Shown like the Elo on chess.com bots: rough 3-dart average the bot plays at. */
  rating: number;
  tier: BotTier;
  skill: BotSkill;
  /** Lines per event; picked at random, so give several. */
  lines: Partial<Record<BotEvent, string[]>>;
};

/** What the bot knows about previous games against this player. */
export type HeadToHead = {
  played: number;
  botWins: number;
  playerWins: number;
};

export type PlayStyle = {
  average: number;
  /** Share of darts that went to the 20 segment, 0–1. */
  twentyShare: number;
  /** Share of darts that were misses, 0–1. */
  missShare: number;
  dartsThrown: number;
};
