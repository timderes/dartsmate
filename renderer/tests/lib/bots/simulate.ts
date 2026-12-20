import { gameReducer } from "@/hooks/useDartGame";
import { botToProfile } from "@/lib/bots/botProfile";
import { nextBotDart } from "@/lib/bots/botTurn";
import type { BotProfile } from "@/lib/bots/types";
import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/match";

export const seeded = (seed: number) => () =>
  (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

/** Plays `legs` solo 501 legs for a bot; returns the 3-dart average and darts per leg. */
export const simulateBot = (bot: BotProfile, legs: number, seed = 1) => {
  const rng = seeded(seed);
  const p: Player = {
    ...botToProfile(bot),
    scoreLeft: 501,
    isWinner: false,
    rounds: [],
    legsWon: 0,
    setsWon: 0,
  };
  let s: GameState = {
    players: [p, { ...p, uuid: "dummy" }],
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
    legs,
    sets: 1,
    checkout: undefined,
  };
  let rounds = 0,
    points = 0,
    guard = 0;
  while (s.matchStatus !== "finished" && guard++ < 20000) {
    if (s.currentPlayerIndex === 1) {
      s = gameReducer(s, { type: "NEXT_TURN", payload: { elapsedTime: 0 } });
      continue;
    }
    for (let d = nextBotDart(s, bot, rng); d; d = nextBotDart(s, bot, rng)) {
      for (const i of d.intents) {
        s =
          i.kind === "multiplier"
            ? gameReducer(s, { type: "TOGGLE_MULTIPLIER", payload: i.which })
            : i.kind === "throw"
              ? gameReducer(s, {
                  type: "THROW_DART",
                  payload: { zone: i.zone },
                })
              : s;
      }
    }
    const before = s.players[0].rounds.length;
    s = gameReducer(s, { type: "NEXT_TURN", payload: { elapsedTime: 0 } });
    const r = s.players[0].rounds[before];
    rounds++;
    points += r.isBust ? 0 : r.roundTotal;
  }
  const darts = s.players[0].rounds.flatMap((r) => r.throwDetails);
  const share = (zones: number[]) =>
    darts.filter((d) => zones.includes(d.dartboardZone)).length / darts.length;
  return {
    share,
    average: points / rounds,
    finished: s.matchStatus === "finished",
    rounds,
  };
};
