import type { Checkout, MatchStatus } from "@/types/match";

/** Bump when the wire format changes in an incompatible way. */
export const PROTOCOL_VERSION = 1;

const MAX_USERNAME_LENGTH = 32;
const MAX_COLOR_LENGTH = 24;
const MAX_ZONE = 50;
export const MAX_INTENT_BYTES = 1024;
export const MAX_SNAPSHOT_BYTES = 512 * 1024;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The only profile data that ever leaves a device. No real name, bio, avatar or country. */
export type PublicProfile = {
  uuid: string;
  username: string;
  color: string;
};

export type Intent =
  | { kind: "throw"; zone: number }
  | { kind: "multiplier"; which: "double" | "triple" }
  | { kind: "undo" }
  | { kind: "nextTurn" };

export type RejectReason =
  | "version"
  | "invalid"
  | "declined"
  | "notExpected"
  | "alreadySeated"
  | "notSeated"
  | "notYourTurn"
  | "stale"
  | "matchOver";

export type NetThrow = {
  dartboardZone: number;
  score: number;
  isBullseye: boolean;
  isOuterBull: boolean;
  isMissed: boolean;
  isDouble: boolean;
  isTriple: boolean;
};

export type NetRound = {
  elapsedTime: number;
  isBust: boolean;
  roundAverage: number;
  roundTotal: number;
  throwDetails: NetThrow[];
};

export type NetPlayer = PublicProfile & {
  scoreLeft: number;
  isWinner: boolean;
  legsWon: number;
  setsWon: number;
  rounds: NetRound[];
};

/** What guests get to see of the match: everything needed to render it, nothing private. */
export type MatchSnapshot = {
  matchUuid: string;
  matchStatus: MatchStatus;
  initialScore: number;
  matchCheckout: Checkout;
  legs: number;
  sets: number;
  players: NetPlayer[];
  currentPlayerIndex: number;
  currentLegIndex: number;
  currentSetIndex: number;
  currentLegStartingPlayerIndex: number;
  matchRound: NetThrow[];
  multiplier: { double: boolean; triple: boolean };
};

export type GuestMessage =
  | { v: number; type: "join"; profile: PublicProfile }
  | { v: number; type: "intent"; turnId: number; intent: Intent }
  /** Guest leaves on purpose. */
  | { v: number; type: "leave" }
  /** Heartbeat. The host answers with `pong`. */
  | { v: number; type: "ping" }
  /** Guest noticed it missed a snapshot and asks for the current one. */
  | { v: number; type: "sync" };

export type HostMessage =
  | { v: number; type: "joined"; seat: number }
  | { v: number; type: "rejected"; reason: RejectReason }
  /** Heartbeat answer. `seq` lets the guest notice a missed snapshot. */
  | { v: number; type: "pong"; seq: number }
  /** The host closed the room on purpose. */
  | { v: number; type: "closed" }
  | {
      v: number;
      type: "snapshot";
      seq: number;
      turnId: number;
      state: MatchSnapshot;
    };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isShortString = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max;

const isInt = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max;

export const parsePublicProfile = (
  value: unknown,
): PublicProfile | undefined => {
  if (!isRecord(value)) return undefined;
  const { uuid, username, color } = value;
  if (typeof uuid !== "string" || !UUID_PATTERN.test(uuid)) return undefined;
  if (!isShortString(username, MAX_USERNAME_LENGTH)) return undefined;
  if (!isShortString(color, MAX_COLOR_LENGTH)) return undefined;
  return { uuid, username, color };
};

export const parseIntent = (value: unknown): Intent | undefined => {
  if (!isRecord(value)) return undefined;
  switch (value.kind) {
    case "throw":
      return isInt(value.zone, 0, MAX_ZONE)
        ? { kind: "throw", zone: value.zone }
        : undefined;
    case "multiplier":
      return value.which === "double" || value.which === "triple"
        ? { kind: "multiplier", which: value.which }
        : undefined;
    case "undo":
      return { kind: "undo" };
    case "nextTurn":
      return { kind: "nextTurn" };
    default:
      return undefined;
  }
};

const sizeOf = (value: unknown): number => {
  try {
    return JSON.stringify(value).length;
  } catch {
    return Infinity;
  }
};

/**
 * Validates anything a guest sends. Returns `undefined` for malformed, oversized or unknown
 * messages. The version is checked by the caller so it can answer with a `version` rejection.
 */
export const parseGuestMessage = (value: unknown): GuestMessage | undefined => {
  if (!isRecord(value) || sizeOf(value) > MAX_INTENT_BYTES) return undefined;
  if (typeof value.v !== "number") return undefined;
  if (value.type === "join") {
    const profile = parsePublicProfile(value.profile);
    return profile ? { v: value.v, type: "join", profile } : undefined;
  }
  if (value.type === "intent") {
    const intent = parseIntent(value.intent);
    if (!intent || !isInt(value.turnId, 0, Number.MAX_SAFE_INTEGER))
      return undefined;
    return { v: value.v, type: "intent", turnId: value.turnId, intent };
  }
  if (value.type === "leave" || value.type === "ping" || value.type === "sync")
    return { v: value.v, type: value.type };
  return undefined;
};

/** Validates anything the host sends. Snapshots are only checked structurally, not trusted for logic. */
export const parseHostMessage = (value: unknown): HostMessage | undefined => {
  if (!isRecord(value) || sizeOf(value) > MAX_SNAPSHOT_BYTES) return undefined;
  if (typeof value.v !== "number") return undefined;
  if (value.type === "joined") {
    return isInt(value.seat, 0, 64)
      ? { v: value.v, type: "joined", seat: value.seat }
      : undefined;
  }
  if (value.type === "closed") return { v: value.v, type: "closed" };
  if (value.type === "pong") {
    return isInt(value.seq, 0, Number.MAX_SAFE_INTEGER)
      ? { v: value.v, type: "pong", seq: value.seq }
      : undefined;
  }
  if (value.type === "rejected") {
    return typeof value.reason === "string"
      ? { v: value.v, type: "rejected", reason: value.reason as RejectReason }
      : undefined;
  }
  if (value.type === "snapshot") {
    const state = value.state;
    if (
      !isInt(value.seq, 0, Number.MAX_SAFE_INTEGER) ||
      !isInt(value.turnId, 0, Number.MAX_SAFE_INTEGER) ||
      !isRecord(state) ||
      !Array.isArray(state.players) ||
      state.players.length === 0 ||
      state.players.length > 8 ||
      !state.players.every((p) => parsePublicProfile(p) !== undefined)
    ) {
      return undefined;
    }
    return {
      v: value.v,
      type: "snapshot",
      seq: value.seq,
      turnId: value.turnId,
      state: state as MatchSnapshot,
    };
  }
  return undefined;
};
