import { useEffect, useRef, useState } from "react";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import { getBot } from "@/lib/bots/bots";
import { nextBotDart } from "@/lib/bots/botTurn";
import {
  commentAfterRound,
  commentOnDart,
  openingLine,
} from "@/lib/bots/director";
import type { BotProfile } from "@/lib/bots/types";
import type { GameState } from "@/types/GameState";

type Actions = {
  throwDart: (zone: number) => void;
  toggleMultiplier: (type: "double" | "triple") => void;
  nextTurn: () => void;
};

export type BotMessage = { id: number; bot: BotProfile; text: string };

const DART_DELAY = 1000;
const TURN_DELAY = 1400;

/**
 * Lets bots throw in the local match and speak. A bot is a player whose uuid is a bot id.
 * Returns whether a bot is on turn (inputs should be locked) and its latest message.
 */
export const useBotDriver = (state: GameState, actions: Actions) => {
  const stateRef = useRef(state);
  stateRef.current = state;
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  const [message, setMessage] = useState<BotMessage | undefined>();
  const messageId = useRef(0);
  const prevRounds = useRef<number[] | undefined>(undefined);
  const prevLegs = useRef<number[]>([]);
  const roundsSinceStyle = useRef(6);
  const greeted = useRef(false);

  const speaker = state.players
    .map((p) => getBot(p.uuid))
    .find((b): b is BotProfile => b !== undefined);
  const current = state.players[state.currentPlayerIndex];
  const currentBot = current ? getBot(current.uuid) : undefined;
  const finished =
    state.matchStatus === "finished" || state.matchStatus === "aborted";
  const isBotTurn = Boolean(currentBot) && !finished && state.isHydrated;

  const say = (bot: BotProfile, text: string) =>
    setMessage({ id: ++messageId.current, bot, text });

  // Opening line, once, using the history against the human opponent.
  useEffect(() => {
    if (!state.isHydrated || greeted.current || !speaker) return;
    const human = state.players.find((p) => !getBot(p.uuid));
    if (!human) return;
    greeted.current = true;
    getAllMatchesFromDatabase()
      .then((matches) => {
        const text = openingLine(speaker, matches, human);
        if (text) say(speaker, text);
      })
      .catch(() => undefined);
  }, [state.isHydrated, speaker?.id]);

  // Throw darts and end the turn.
  useEffect(() => {
    if (!isBotTurn || !currentBot) return;
    const timer = setTimeout(
      () => {
        const s = stateRef.current;
        const dart = nextBotDart(s, currentBot);
        if (dart) {
          const remark = commentOnDart(currentBot, dart.result);
          if (remark) say(currentBot, remark);
          for (const intent of dart.intents) {
            if (intent.kind === "multiplier")
              actionsRef.current.toggleMultiplier(intent.which);
            else if (intent.kind === "throw")
              actionsRef.current.throwDart(intent.zone);
          }
        } else if (s.matchRound.length > 0) {
          actionsRef.current.nextTurn();
        }
      },
      state.matchRound.length === 0
        ? TURN_DELAY / 2
        : nextBotDart(state, currentBot)
          ? DART_DELAY
          : TURN_DELAY,
    );
    return () => clearTimeout(timer);
  }, [isBotTurn, currentBot, state]);

  // Comment on finished rounds.
  useEffect(() => {
    if (!speaker) return;
    const counts = state.players.map((p) => p.rounds.length);
    const legs = state.players.map((p) => p.legsWon + p.setsWon * 1000);
    const before = prevRounds.current;
    prevRounds.current = counts;
    const prevLeg = prevLegs.current;
    prevLegs.current = legs;
    const prev = before ?? [];
    if (prev.length !== counts.length) return;

    const idx = counts.findIndex((c, i) => c > prev[i]);
    if (idx === -1) return;
    const player = state.players[idx];
    const round = player.rounds[player.rounds.length - 1];
    const byBot = getBot(player.uuid) !== undefined;
    const human = state.players.find((p) => !getBot(p.uuid));
    roundsSinceStyle.current += byBot ? 0 : 1;
    const comment = commentAfterRound({
      bot: speaker,
      roundBy: byBot ? "bot" : "player",
      round,
      legWon: legs[idx] > (prevLeg[idx] ?? 0),
      matchWon: player.isWinner,
      playerRounds: human?.rounds ?? [],
      roundsSinceStyleComment: roundsSinceStyle.current,
    });
    if (comment) {
      if (comment.style) roundsSinceStyle.current = 0;
      say(speaker, comment.text);
    }
  }, [state.players]);

  return { isBotTurn, message };
};
