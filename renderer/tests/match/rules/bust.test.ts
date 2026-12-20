import { describe, expect, it } from "vitest";
import { gameReducer } from "@/hooks/useDartGame";
import type { GameState } from "@/types/GameState";
import type { Checkout, Player } from "@/types/match";

const createState = (checkout: Checkout, scoreLeft: number) =>
  ({
    players: ["1", "2"].map((uuid) => ({
      uuid,
      scoreLeft,
      rounds: [],
      legsWon: 0,
      setsWon: 0,
      isWinner: false,
    })) as unknown as Player[],
    currentPlayerIndex: 0,
    currentLegIndex: 0,
    currentSetIndex: 0,
    currentLegStartingPlayerIndex: 0,
    matchRound: [],
    multiplier: { double: false, triple: false },
    matchStatus: "started",
    matchCheckout: checkout,
    initialScore: 501,
    legs: 1,
    sets: 1,
  }) as unknown as GameState;

const playDouble20 = (state: GameState) => {
  const doubled = gameReducer(state, {
    type: "TOGGLE_MULTIPLIER",
    payload: "double",
  });
  const thrown = gameReducer(doubled, {
    type: "THROW_DART",
    payload: { zone: 20 },
  });

  return gameReducer(thrown, {
    type: "NEXT_TURN",
    payload: { elapsedTime: 1 },
  }).players[0];
};

describe("bust and checkout", () => {
  it.each<Checkout>(["Double", "Any"])(
    "does not mark a winning turn as bust (%s)",
    (checkout) => {
      const player = playDouble20(createState(checkout, 40));

      expect(player.isWinner).toBe(true);
      expect(player.rounds[0].isBust).toBe(false);
    },
  );

  it.each<Checkout>(["Single", "Triple"])(
    "treats reaching 0 with the wrong dart as bust (%s)",
    (checkout) => {
      const player = playDouble20(createState(checkout, 40));

      expect(player.isWinner).toBe(false);
      expect(player.rounds[0].isBust).toBe(true);
      expect(player.scoreLeft).toBe(40);
    },
  );
});
