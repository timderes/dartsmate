import { describe, expect, it } from "vitest";
import { gameReducer } from "@/hooks/useDartGame";
import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/match";

const mkPlayer = (i: number): Player => ({
  uuid: `p${i}`,
  username: `P${i}`,
  name: { firstName: `P${i}`, lastName: "X" },
  scoreLeft: 501,
  rounds: [],
  isWinner: false,
  legsWon: 0,
  setsWon: 0,
  color: "red",
  statistics: {
    average: 0,
    playedMatches: 0,
    playedTrainings: 0,
    thrownDarts: 0,
    thrownOneHundredAndEighty: 0,
  },
  isGuestProfile: false,
  bio: "",
  createdAt: 0,
  updatedAt: 0,
});

const start = (n: number, legs: number, sets: number): GameState => ({
  players: Array.from({ length: n }, (_, i) => mkPlayer(i)),
  currentPlayerIndex: 0,
  currentLegIndex: 0,
  currentSetIndex: 0,
  currentLegStartingPlayerIndex: 0,
  legStarters: [0],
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
  legs,
  sets,
  checkout: undefined,
});

/** The player whose turn it is checks out (scoreLeft forced to 40). */
const currentPlayerWinsLeg = (s: GameState): GameState => {
  const forced: GameState = {
    ...s,
    players: s.players.map((p, i) =>
      i === s.currentPlayerIndex ? { ...p, scoreLeft: 40 } : p,
    ),
  };
  const t = gameReducer(forced, {
    type: "SET_ROUND_TOTAL",
    payload: { total: 40 },
  });
  return gameReducer(t, { type: "NEXT_TURN", payload: { elapsedTime: 1 } });
};

/** A non-finishing turn of the current player. */
const miss = (s: GameState): GameState =>
  gameReducer(
    gameReducer(s, { type: "SET_ROUND_TOTAL", payload: { total: 20 } }),
    { type: "NEXT_TURN", payload: { elapsedTime: 1 } },
  );

describe("leg starter alternation", () => {
  it("2 players: starter alternates, regardless of who won", () => {
    // P0 starts leg 1 and wins it -> P1 starts leg 2
    let s = currentPlayerWinsLeg(start(2, 5, 1));
    expect(s.currentLegStartingPlayerIndex).toBe(1);
    expect(s.currentPlayerIndex).toBe(1);
    // P1 starts, P0 throws, P0 wins leg 2 (P1 started!) -> P0 starts leg 3
    s = miss(s);
    expect(s.currentPlayerIndex).toBe(0);
    s = currentPlayerWinsLeg(s);
    expect(s.currentLegStartingPlayerIndex).toBe(0);
    expect(s.currentPlayerIndex).toBe(0);
    expect(s.legStarters).toEqual([0, 1, 0]);
  });

  it("starter does not change within a leg and non-starters winning does not shift it", () => {
    let s = start(2, 5, 1);
    s = miss(s);
    s = currentPlayerWinsLeg(s); // P1 (non-starter) wins
    expect(s.currentLegIndex).toBe(1);
    expect(s.currentLegStartingPlayerIndex).toBe(1);
    expect(s.currentPlayerIndex).toBe(1);
  });

  it("scores are reset for new leg", () => {
    const s = currentPlayerWinsLeg(start(2, 3, 1));
    expect(s.players.map((p) => p.scoreLeft)).toEqual([501, 501]);
  });

  it("bust does not change the starter or the leg", () => {
    let s = start(2, 3, 1);
    s = {
      ...s,
      players: s.players.map((p, i) => (i === 0 ? { ...p, scoreLeft: 30 } : p)),
    };
    s = gameReducer(s, { type: "SET_ROUND_TOTAL", payload: { total: 60 } });
    s = gameReducer(s, { type: "NEXT_TURN", payload: { elapsedTime: 1 } });
    expect(s.players[0].rounds[0].isBust).toBe(true);
    expect(s.currentLegStartingPlayerIndex).toBe(0);
    expect(s.currentLegIndex).toBe(0);
    expect(s.currentPlayerIndex).toBe(1);
    expect(s.legStarters).toEqual([0]);
  });

  it("3 players: starter rotates 0,1,2,0", () => {
    let s = start(3, 10, 1);
    const seen = [s.currentPlayerIndex];
    for (let i = 0; i < 3; i++) {
      s = currentPlayerWinsLeg(s);
      seen.push(s.currentPlayerIndex);
    }
    expect(seen).toEqual([0, 1, 2, 0]);
    expect(s.legStarters).toEqual([0, 1, 2, 0]);
  });

  it("4 players: starter rotates through all, and turn order follows", () => {
    let s = start(4, 10, 1);
    for (let i = 0; i < 5; i++) s = currentPlayerWinsLeg(s);
    expect(s.legStarters).toEqual([0, 1, 2, 3, 0, 1]);
    expect(s.currentPlayerIndex).toBe(1);
    s = miss(s);
    expect(s.currentPlayerIndex).toBe(2);
  });

  it("keeps alternating into the next set", () => {
    // legs=1 per set, 3 sets: every leg ends a set
    let s = start(2, 1, 3);
    s = currentPlayerWinsLeg(s); // set 1 by P0
    expect(s.currentSetIndex).toBe(1);
    expect(s.currentLegIndex).toBe(0);
    expect(s.currentLegStartingPlayerIndex).toBe(1);
    expect(s.currentPlayerIndex).toBe(1);
    s = currentPlayerWinsLeg(s); // set 2 by P1
    expect(s.currentLegStartingPlayerIndex).toBe(0);
    expect(s.legStarters).toEqual([0, 1, 0]);
  });

  it("does not add a starter when the match finishes", () => {
    let s = start(2, 1, 1);
    s = currentPlayerWinsLeg(s);
    expect(s.matchStatus).toBe("finished");
    expect(s.legStarters).toEqual([0]);
    expect(s.currentLegStartingPlayerIndex).toBe(0);
  });

  it("abort keeps recorded starters", () => {
    let s = currentPlayerWinsLeg(start(2, 5, 1));
    s = gameReducer(s, { type: "ABORT_MATCH" });
    expect(s.matchStatus).toBe("aborted");
    expect(s.legStarters).toEqual([0, 1]);
  });

  it("old matches without legStarters still progress", () => {
    let s: GameState = { ...start(2, 5, 1), legStarters: undefined };
    s = currentPlayerWinsLeg(s);
    expect(s.legStarters).toEqual([0, 1]);
    const loaded = gameReducer(s, {
      type: "INIT_GAME",
      payload: {
        appVersion: "0",
        createdAt: 0,
        initialScore: 501,
        players: s.players,
        matchCheckout: "Double",
        matchStatus: "started",
        uuid: "x",
        updatedAt: 0,
        legs: 5,
        sets: 1,
      },
    });
    expect(loaded.legStarters).toEqual([0]);
  });
});

describe("round total marker", () => {
  it("marks quick-input rounds as round totals", () => {
    const s = miss(start(2, 5, 1));
    const r = s.players[0].rounds[0];
    expect(r.isRoundTotal).toBe(true);
    expect(r.throwDetails[0].isRoundTotal).toBe(true);
  });
});
