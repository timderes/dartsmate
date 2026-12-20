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
};

/** Guest side: sends the join request and intents, renders whatever snapshots the host sends. */
export const createGuest = (options: GuestOptions) => {
  const { transport } = options;
  let lastSeq = 0;
  let turnId = 0;
  let seat: number | undefined;

  transport.onMessage((_peer, raw) => {
    const message = parseHostMessage(raw);
    if (message?.v !== PROTOCOL_VERSION) return;
    if (message.type === "joined") {
      seat = message.seat;
      options.onJoined?.(message.seat);
    } else if (message.type === "rejected") {
      options.onRejected?.(message.reason);
    } else if (message.seq > lastSeq) {
      lastSeq = message.seq;
      turnId = message.turnId;
      options.onSnapshot(message.state);
    }
  });

  const sendIntent = (intent: Intent) =>
    transport.send(null, {
      v: PROTOCOL_VERSION,
      type: "intent",
      turnId,
      intent,
    });

  return {
    join: () =>
      transport.send(null, {
        v: PROTOCOL_VERSION,
        type: "join",
        profile: options.profile,
      }),
    sendIntent,
    getSeat: () => seat,
    close: () => transport.close(),
  };
};

export type MultiplayerGuest = ReturnType<typeof createGuest>;
