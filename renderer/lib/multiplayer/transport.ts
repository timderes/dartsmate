/**
 * Minimal transport the multiplayer logic talks to. The real one wraps WebRTC (Trystero),
 * tests use the in-memory pair below.
 */
export type Transport = {
  /** Sends to one peer, or to all peers when `peerId` is `null`. */
  send: (peerId: string | null, message: unknown) => void;
  onMessage: (handler: (peerId: string, message: unknown) => void) => void;
  onPeerLeave: (handler: (peerId: string) => void) => void;
  onPeerJoin: (handler: (peerId: string) => void) => void;
  close: () => void;
  /** Optional live video. Absent in the in-memory test transport. */
  media?: MediaChannel;
};

export type MediaChannel = {
  /** Sends the stream to every peer now and to peers who join later. */
  addStream: (stream: MediaStream) => void;
  removeStream: (stream: MediaStream) => void;
  onStream: (handler: (stream: MediaStream) => void) => void;
};

type Handlers = {
  message: ((peerId: string, message: unknown) => void)[];
  leave: ((peerId: string) => void)[];
};

/** In-memory host/guest link for tests. Messages are JSON round-tripped like a real channel. */
export const createFakeTransportPair = (
  guestIds: string[] = ["guest"],
): {
  host: Transport;
  guests: Record<
    string,
    Transport & { drop: () => void; dropHost: () => void }
  >;
} => {
  const hostHandlers: Handlers = { message: [], leave: [] };
  const guestHandlers: Record<string, Handlers> = {};
  const clone = (m: unknown): unknown => JSON.parse(JSON.stringify(m));

  const guests: Record<
    string,
    Transport & { drop: () => void; dropHost: () => void }
  > = {};
  for (const id of guestIds) {
    const handlers: Handlers = { message: [], leave: [] };
    guestHandlers[id] = handlers;
    guests[id] = {
      send: (_peer, message) => {
        const copy = clone(message);
        queueMicrotask(() => hostHandlers.message.forEach((h) => h(id, copy)));
      },
      onMessage: (h) => handlers.message.push(h),
      onPeerLeave: (h) => handlers.leave.push(h),
      onPeerJoin: () => undefined,
      close: () => undefined,
      drop: () => hostHandlers.leave.forEach((h) => h(id)),
      dropHost: () => handlers.leave.forEach((h) => h("host")),
    };
  }

  const host: Transport = {
    send: (peerId, message) => {
      const targets = peerId === null ? Object.keys(guestHandlers) : [peerId];
      for (const id of targets) {
        const copy = clone(message);
        queueMicrotask(() =>
          guestHandlers[id]?.message.forEach((h) => h("host", copy)),
        );
      }
    },
    onMessage: (h) => hostHandlers.message.push(h),
    onPeerLeave: (h) => hostHandlers.leave.push(h),
    onPeerJoin: () => undefined,
    close: () => undefined,
  };

  return { host, guests };
};
