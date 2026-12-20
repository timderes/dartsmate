import { gameReducer } from "@/hooks/useDartGame";
import type { GameAction, GameState } from "@/types/GameState";
import type { Player } from "@/types/match";
import {
  PROTOCOL_VERSION,
  parseGuestMessage,
  type HostMessage,
  type Intent,
  type PublicProfile,
  type RejectReason,
} from "./protocol";
import { toSnapshot } from "./snapshot";
import type { Transport } from "./transport";

export type HostOptions = {
  transport: Transport;
  initialState: GameState;
  /** The host user confirms every join. Return false to decline. */
  approveJoin: (profile: PublicProfile) => boolean | Promise<boolean>;
  onStateChange?: (state: GameState) => void;
  /** Uuid of the player sitting at the host device. Its intents go through `submitLocal`. */
  localPlayerUuid?: string;
  /**
   * Lobby mode: while the match has not started, guests who are not yet in the match are
   * added as players built by this function.
   */
  createPlayer?: (profile: PublicProfile) => Player;
  /** Maximum number of players in lobby mode. */
  maxPlayers?: number;
  /** Seconds since the current turn started, used for `NEXT_TURN`. */
  getElapsedTime?: () => number;
};

const intentToAction = (intent: Intent, elapsedTime: number): GameAction => {
  switch (intent.kind) {
    case "throw":
      return { type: "THROW_DART", payload: { zone: intent.zone } };
    case "multiplier":
      return { type: "TOGGLE_MULTIPLIER", payload: intent.which };
    case "undo":
      return { type: "UNDO_THROW" };
    case "nextTurn":
      return { type: "NEXT_TURN", payload: { elapsedTime } };
  }
};

/**
 * Authoritative side of a multiplayer match. Guests only send intents; this class decides
 * whether they are allowed (seated, on turn, match running) and applies them with the
 * regular `gameReducer`. Only the player whose turn it is can change anything.
 */
export const createHost = (options: HostOptions) => {
  const { transport } = options;
  let state = options.initialState;
  let seq = 0;
  let turnId = 0;
  const seats = new Map<string, string>(); // peerId -> player uuid
  const pending = new Set<string>(); // peers whose join is being confirmed

  const LOCAL = "local";
  if (options.localPlayerUuid) seats.set(LOCAL, options.localPlayerUuid);

  const reply = (peerId: string, message: HostMessage) => {
    if (peerId !== LOCAL) transport.send(peerId, message);
  };
  const reject = (peerId: string, reason: RejectReason) =>
    reply(peerId, { v: PROTOCOL_VERSION, type: "rejected", reason });

  const broadcast = () => {
    seq += 1;
    transport.send(null, {
      v: PROTOCOL_VERSION,
      type: "snapshot",
      seq,
      turnId,
      state: toSnapshot(state),
    } satisfies HostMessage);
    options.onStateChange?.(state);
  };

  const apply = (action: GameAction) => {
    const before = state;
    state = gameReducer(state, action);
    if (action.type === "NEXT_TURN" || action.type === "ABORT_MATCH")
      turnId += 1;
    if (state !== before) broadcast();
  };

  const handleJoin = async (peerId: string, profile: PublicProfile) => {
    if (pending.has(peerId) || seats.has(peerId))
      return reject(peerId, "alreadySeated");
    const known = state.players.find((p) => p.uuid === profile.uuid);
    const canAdd =
      !known &&
      options.createPlayer !== undefined &&
      state.matchStatus === "undefined" &&
      state.players.length < (options.maxPlayers ?? 2);
    if (!known && !canAdd) return reject(peerId, "notExpected");
    if ([...seats.values()].includes(profile.uuid))
      return reject(peerId, "alreadySeated");
    pending.add(peerId);
    let approved = false;
    try {
      approved = await options.approveJoin(profile);
    } finally {
      pending.delete(peerId);
    }
    if (!approved) return reject(peerId, "declined");
    if (!known && options.createPlayer) {
      const created = options.createPlayer(profile);
      state = {
        ...state,
        players: [
          ...state.players,
          { ...created, scoreLeft: state.initialScore },
        ],
      };
    }
    seats.set(peerId, profile.uuid);
    reply(peerId, {
      v: PROTOCOL_VERSION,
      type: "joined",
      seat: state.players.findIndex((p) => p.uuid === profile.uuid),
    });
    broadcast();
  };

  const handleIntent = (
    peerId: string,
    intentTurnId: number,
    intent: Intent,
  ) => {
    const seat = seats.get(peerId);
    if (!seat) return reject(peerId, "notSeated");
    if (state.matchStatus !== "started") return reject(peerId, "matchOver");
    if (state.players[state.currentPlayerIndex]?.uuid !== seat)
      return reject(peerId, "notYourTurn");
    if (intentTurnId !== turnId) return reject(peerId, "stale");
    apply(intentToAction(intent, options.getElapsedTime?.() ?? 0));
  };

  transport.onMessage((peerId, raw) => {
    const message = parseGuestMessage(raw);
    if (!message) return reject(peerId, "invalid");
    if (message.v !== PROTOCOL_VERSION) return reject(peerId, "version");
    if (message.type === "join") void handleJoin(peerId, message.profile);
    else handleIntent(peerId, message.turnId, message.intent);
  });

  transport.onPeerLeave((peerId) => {
    seats.delete(peerId);
    pending.delete(peerId);
  });

  return {
    getState: () => state,
    getTurnId: () => turnId,
    /** The host's own input, for the player on the host device. Same rules as guests. */
    applyLocal: (action: GameAction) => apply(action),
    /** Sends the current state to everyone, e.g. after the match was started. */
    publish: broadcast,
    /** Intent of the host's own player. Same rules as for guests: only on turn. */
    submitLocal: (intent: Intent) => handleIntent(LOCAL, turnId, intent),
    /** Starts the match once everyone has joined. */
    startMatch: () => {
      if (state.matchStatus === "started" || state.players.length < 2) return;
      state = { ...state, matchStatus: "started" };
      broadcast();
    },
    close: () => transport.close(),
  };
};

export type MultiplayerHost = ReturnType<typeof createHost>;
