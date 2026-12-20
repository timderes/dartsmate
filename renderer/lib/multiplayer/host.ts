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
  /** A seated player left on purpose or stopped answering. */
  onPlayerGone?: (uuid: string, reason: "left" | "timeout") => void;
  /** A player was seated (first join or rejoin). */
  onPlayerSeated?: (uuid: string) => void;
  /** Milliseconds a guest may stay silent before it counts as gone. 0 disables the check. */
  timeoutMs?: number;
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
  const approvedUuids = new Set<string>(); // joined once, may rejoin without asking
  const lastSeen = new Map<string, number>(); // peerId -> timestamp of last message
  const now = () => Date.now();

  const dropPeer = (peerId: string, reason: "left" | "timeout") => {
    const uuid = seats.get(peerId);
    seats.delete(peerId);
    pending.delete(peerId);
    lastSeen.delete(peerId);
    if (uuid && peerId !== "local") options.onPlayerGone?.(uuid, reason);
  };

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
      approved =
        approvedUuids.has(profile.uuid) || (await options.approveJoin(profile));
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
    approvedUuids.add(profile.uuid);
    seats.set(peerId, profile.uuid);
    lastSeen.set(peerId, now());
    options.onPlayerSeated?.(profile.uuid);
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
    if (seats.has(peerId)) lastSeen.set(peerId, now());
    if (message.type === "join") void handleJoin(peerId, message.profile);
    else if (message.type === "intent")
      handleIntent(peerId, message.turnId, message.intent);
    else if (message.type === "leave") dropPeer(peerId, "left");
    else if (message.type === "ping")
      reply(peerId, { v: PROTOCOL_VERSION, type: "pong", seq });
    else if (seats.has(peerId)) {
      // sync: send the current snapshot to this guest only
      reply(peerId, {
        v: PROTOCOL_VERSION,
        type: "snapshot",
        seq,
        turnId,
        state: toSnapshot(state),
      });
    }
  });

  transport.onPeerLeave((peerId) => dropPeer(peerId, "left"));

  const timeoutMs = options.timeoutMs ?? 10_000;
  const watchdog =
    timeoutMs > 0
      ? setInterval(
          () => {
            for (const [peerId, seen] of lastSeen) {
              if (peerId !== LOCAL && now() - seen > timeoutMs)
                dropPeer(peerId, "timeout");
            }
          },
          Math.max(250, timeoutMs / 4),
        )
      : undefined;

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
      // INIT_GAME sets scores, starting player and checkout state like a normal match start.
      apply({
        type: "INIT_GAME",
        payload: {
          appVersion: state.appVersion,
          createdAt: state.createdAt,
          initialScore: state.initialScore,
          legs: state.legs,
          matchCheckout: state.matchCheckout,
          matchStatus: "started",
          players: state.players.map((p) => ({ ...p, scoreLeft: -1 })),
          sets: state.sets,
          updatedAt: Date.now(),
          uuid: state.uuid,
        },
      });
    },
    /** Tells everyone the room is closed, then disconnects. */
    closeRoom: () => {
      transport.send(null, { v: PROTOCOL_VERSION, type: "closed" });
      clearInterval(watchdog);
      // Give the message a moment to leave before the connection is torn down.
      setTimeout(() => transport.close(), 300);
    },
    close: () => {
      clearInterval(watchdog);
      transport.close();
    },
  };
};

export type MultiplayerHost = ReturnType<typeof createHost>;
