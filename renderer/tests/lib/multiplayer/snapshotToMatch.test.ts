import { describe, expect, it } from "vitest";
import { snapshotToMatch } from "@/lib/multiplayer/snapshotToMatch";
import type { MatchSnapshot } from "@/lib/multiplayer/protocol";

const snapshot = (): MatchSnapshot => ({
  matchUuid: "match-1",
  matchStatus: "finished",
  initialScore: 501,
  matchCheckout: "Double",
  legs: 1,
  sets: 1,
  currentPlayerIndex: 0,
  currentLegIndex: 0,
  currentSetIndex: 0,
  currentLegStartingPlayerIndex: 0,
  matchRound: [],
  multiplier: { double: false, triple: false },
  players: [
    {
      uuid: "11111111-1111-4111-8111-111111111111",
      username: "Alice",
      color: "red",
      scoreLeft: 0,
      isWinner: true,
      legsWon: 1,
      setsWon: 1,
      rounds: [
        {
          elapsedTime: 3,
          isBust: false,
          roundAverage: 60,
          roundTotal: 180,
          throwDetails: [],
        },
      ],
    },
    {
      uuid: "22222222-2222-4222-8222-222222222222",
      username: "Bob",
      color: "blue",
      scoreLeft: 120,
      isWinner: false,
      legsWon: 0,
      setsWon: 0,
      rounds: [],
    },
  ],
});

describe("snapshotToMatch", () => {
  it("keeps the result, winner and throw history", () => {
    const match = snapshotToMatch(snapshot(), { appVersion: "9.9.9", now: 42 });
    expect(match.uuid).toBe("match-1");
    expect(match.matchStatus).toBe("finished");
    expect(match.appVersion).toBe("9.9.9");
    expect(match.players.map((p) => p.isWinner)).toEqual([true, false]);
    expect(match.players[0].rounds).toHaveLength(1);
    expect(match.players[1].scoreLeft).toBe(120);
  });

  it("never invents private data about other players", () => {
    const match = snapshotToMatch(snapshot(), { appVersion: "x", now: 1 });
    for (const p of match.players) {
      expect(p.name).toEqual({ firstName: "", lastName: "" });
      expect(p.bio).toBe("");
    }
  });
});
