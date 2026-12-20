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
  | "styleBeginner"
  | "playerGoodRound"
  | "playerPoorRound"
  | "botGoodRound"
  | "botPoorRound"
  | "botDartTriple"
  | "botDartMiss"
  | "smallTalk";

export type BotSkill = {
  /** 0 (beginner) … 1 (pro). Drives hit probabilities, see throwDart. */
  level: number;
  /** Form swings from round to round by up to ±streak (a moody player). */
  streak?: number;
  /** Aims at triples even though the skill does not justify it. */
  overconfident?: boolean;
};

export type BotProfile = {
  id: string;
  name: string;
  /** ISO 3166-1 alpha-2, same codes as profile.country. */
  country: string;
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
  /** 0–1: how much the bot talks (extra comments and small talk). */
  chatty?: number;
  /** Rounds between remarks on the player's style (default 6). */
  styleEvery?: number;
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
