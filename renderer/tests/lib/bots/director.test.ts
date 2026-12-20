import { describe, expect, it } from "vitest";
import { BOTS } from "@/lib/bots/bots";
import { botToProfile } from "@/lib/bots/botProfile";
import { nextBotDart } from "@/lib/bots/botTurn";
import {
  commentAfterRound,
  computeHeadToHead,
  styleOf,
} from "@/lib/bots/director";
import type { GameState } from "@/types/GameState";
import type { Match, MatchRound, Player } from "@/types/match";
import { gameReducer } from "@/hooks/useDartGame";

const lukas = BOTS.find((b) => b.id === "bot-lukas")!;
const round = (total: number, over: Partial<MatchRound> = {}): MatchRound => ({
  elapsedTime: 1,
  isBust: false,
  roundAverage: total / 3,
  roundTotal: total,
  throwDetails: [],
  ...over,
});
const player = (uuid: string, isWinner: boolean): Player => ({
  ...botToProfile(lukas),
  uuid,
  scoreLeft: 0,
  isWinner,
  rounds: [],
  legsWon: 0,
  setsWon: 0,
});
const match = (status: Match["matchStatus"], botWins: boolean): Match => ({
  appVersion: "0",
  createdAt: 0,
  updatedAt: 0,
  initialScore: 501,
  matchCheckout: "Double",
  matchStatus: status,
  uuid: "x",
  legs: 1,
  sets: 1,
  players: [
    player("lukas-id".replace("lukas-id", "bot-lukas"), botWins),
    player("me", !botWins),
  ],
});

describe("computeHeadToHead", () => {
  it("counts only finished matches with both players", () => {
    const h = computeHeadToHead(
      [
        match("finished", true),
        match("finished", false),
        match("aborted", true),
        { ...match("finished", true), players: [player("me", true)] },
      ],
      "bot-lukas",
      "me",
    );
    expect(h).toEqual({ played: 2, botWins: 1, playerWins: 1 });
  });
});

describe("commentAfterRound", () => {
  const base = {
    bot: lukas,
    roundBy: "player" as const,
    round: round(60),
    legWon: false,
    matchWon: false,
    playerRounds: [],
    roundsSinceStyleComment: 0,
  };
  it("always reacts to a 180 and to match end", () => {
    expect(
      commentAfterRound({ ...base, round: round(180) }, () => 0.99)?.event,
    ).toBe("player180");
    expect(
      commentAfterRound({ ...base, matchWon: true }, () => 0.99)?.event,
    ).toBe("playerWinsMatch");
  });
  it("match end beats 180", () => {
    expect(
      commentAfterRound({ ...base, round: round(180), matchWon: true }, () => 0)
        ?.event,
    ).toBe("playerWinsMatch");
  });
  it("stays quiet on an ordinary round", () => {
    expect(commentAfterRound(base, () => 0.99)).toBeUndefined();
  });
  it("small events only sometimes", () => {
    expect(
      commentAfterRound({ ...base, round: round(100) }, () => 0.9),
    ).toBeUndefined();
    expect(
      commentAfterRound({ ...base, round: round(100) }, () => 0.1)?.event,
    ).toBe("playerScored100");
  });
  it("style remark needs the cooldown and enough darts", () => {
    const misses = Array.from({ length: 30 }, () => ({
      dartboardZone: 0,
      score: 0,
      isMissed: true,
      isBullseye: false,
      isDouble: false,
      isTriple: false,
      isOuterBull: false,
    }));
    const rounds = [round(0, { throwDetails: misses })];
    expect(
      commentAfterRound(
        {
          ...base,
          bot: BOTS.find((b) => b.id === "bot-ironhand")!,
          round: round(40),
          playerRounds: rounds,
          roundsSinceStyleComment: 2,
        },
        () => 0,
      ),
    ).toBeUndefined();
    expect(
      commentAfterRound(
        {
          ...base,
          bot: BOTS.find((b) => b.id === "bot-ironhand")!,
          round: round(40),
          playerRounds: rounds,
          roundsSinceStyleComment: 8,
        },
        () => 0,
      )?.event,
    ).toBe("styleManyMisses");
    expect(
      commentAfterRound(
        {
          ...base,
          bot: BOTS.find((b) => b.id === "bot-ironhand")!,
          round: round(40),
          playerRounds: [round(0)],
          roundsSinceStyleComment: 8,
        },
        () => 0,
      ),
    ).toBeUndefined();
  });
  it("silent bot lines never produce an empty comment", () => {
    const iron = BOTS.find((b) => b.id === "bot-ironhand")!;
    expect(
      commentAfterRound(
        { ...base, bot: iron, round: round(0, { isBust: true }) },
        () => 0,
      ),
    ).toBeUndefined();
  });
});

describe("styleOf", () => {
  it("handles no rounds", () => {
    expect(styleOf([])).toEqual({
      dartsThrown: 0,
      average: 0,
      twentyShare: 0,
      missShare: 0,
    });
  });
});

describe("nextBotDart", () => {
  const state = (scoreLeft: number): GameState => ({
    players: [
      { ...player("bot-lukas", false), scoreLeft },
      player("me", false),
    ],
    currentPlayerIndex: 0,
    currentLegIndex: 0,
    currentLegStartingPlayerIndex: 0,
    currentSetIndex: 0,
    matchRound: [],
    multiplier: { double: false, triple: false },
    matchStatus: "started",
    initialScore: 501,
    matchCheckout: "Double",
    uuid: "m",
    appVersion: "0",
    createdAt: 0,
    updatedAt: 0,
    isHydrated: true,
    legs: 1,
    sets: 1,
    checkout: undefined,
  });
  it("does nothing on the human's turn", () => {
    expect({ ...state(501), currentPlayerIndex: 1 }).toBeDefined();
    expect(
      nextBotDart({ ...state(501), currentPlayerIndex: 1 }, lukas),
    ).toBeUndefined();
  });
  it("produces intents the reducer can apply", () => {
    let s = state(501);
    for (let i = 0; i < 3; i++) {
      const d = nextBotDart(s, lukas, () => 0)!;
      for (const intent of d.intents) {
        s =
          intent.kind === "multiplier"
            ? gameReducer(s, {
                type: "TOGGLE_MULTIPLIER",
                payload: intent.which,
              })
            : intent.kind === "throw"
              ? gameReducer(s, {
                  type: "THROW_DART",
                  payload: { zone: intent.zone },
                })
              : s;
      }
    }
    expect(s.matchRound).toHaveLength(3);
    expect(nextBotDart(s, lukas)).toBeUndefined();
    // rng 0 = always hits: T19 three times
    expect(s.matchRound.every((d) => d.score === 57)).toBe(true);
  });
  it("stops when the round is already a bust", () => {
    let s = state(40);
    s = gameReducer(s, { type: "THROW_DART", payload: { zone: 20 } });
    s = gameReducer(s, { type: "THROW_DART", payload: { zone: 20 } });
    // 40 - 40 = 0 without a double finishing dart counts as bust on NEXT_TURN
    expect(nextBotDart(s, lukas)).toBeUndefined();
  });
});
