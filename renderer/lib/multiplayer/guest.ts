import {
  PROTOCOL_VERSION,
  parseHostMessage,
  type Intent,
  type MatchSnapshot,
  type PublicProfile,
  type RejectReason,
} from "./protocol";
import type { Transport } from "./transport";

export type GuestOptions = {
  transport: Transport;
  profile: PublicProfile;
  onSnapshot: (snapshot: MatchSnapshot) => void;
  onJoined?: (seat: number) => void;
  onRejected?: (reason: RejectReason) => void;
  /** The host closed the room, left, or stopped answering. */
  onHostGone?: (reason: "closed" | "timeout") => void;
  /** Heartbeat interval in milliseconds. 0 disables heartbeat and timeout. */
  heartbeatMs?: number;
  /** Milliseconds without any message from the host until it counts as gone. */
  timeoutMs?: number;
};

/** Guest side: sends the join request and intents, renders whatever snapshots the host sends. */
export const createGuest = (options: GuestOptions) => {
  const { transport } = options;
  let lastSeq = 0;
  let turnId = 0;
  let seat: number | undefined;
  let lastHeard = Date.now();
  let gone = false;

  const send = (message: object) =>
    transport.send(null, { v: PROTOCOL_VERSION, ...message });

  const hostGone = (reason: "closed" | "timeout") => {
    if (gone) return;
    gone = true;
    clearInterval(timer);
    options.onHostGone?.(reason);
  };

  transport.onMessage((_peer, raw) => {
    const message = parseHostMessage(raw);
    if (message?.v !== PROTOCOL_VERSION) return;
    lastHeard = Date.now();
    if (message.type === "joined") {
      seat = message.seat;
      options.onJoined?.(message.seat);
    } else if (message.type === "rejected") {
      options.onRejected?.(message.reason);
    } else if (message.type === "closed") {
      hostGone("closed");
    } else if (message.type === "pong") {
      // The host is ahead of us: we missed a snapshot, ask for the current one.
      if (message.seq > lastSeq && seat !== undefined) send({ type: "sync" });
    } else if (message.seq > lastSeq) {
      lastSeq = message.seq;
      turnId = message.turnId;
      options.onSnapshot(message.state);
    }
  });

  // The host leaving the connection (closed tab, lost network) counts as gone as well.
  transport.onPeerLeave(() => hostGone("timeout"));

  const heartbeatMs = options.heartbeatMs ?? 3000;
  const timeoutMs = options.timeoutMs ?? 10_000;
  const timer: ReturnType<typeof setInterval> | undefined =
    heartbeatMs > 0
      ? setInterval(() => {
          if (Date.now() - lastHeard > timeoutMs) return hostGone("timeout");
          if (seat !== undefined) send({ type: "ping" });
        }, heartbeatMs)
      : undefined;

  const sendIntent = (intent: Intent) =>
    send({ type: "intent", turnId, intent });

  return {
    join: () => send({ type: "join", profile: options.profile }),
    sendIntent,
    getSeat: () => seat,
    /** Leaves on purpose so the host knows it wasn't a connection problem. */
    leave: () => {
      send({ type: "leave" });
      clearInterval(timer);
      setTimeout(() => transport.close(), 300);
    },
    close: () => {
      clearInterval(timer);
      transport.close();
    },
  };
};

export type MultiplayerGuest = ReturnType<typeof createGuest>;
