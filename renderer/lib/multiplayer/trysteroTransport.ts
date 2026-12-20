import { joinRoom } from "trystero";
import type { Transport } from "./transport";

const APP_ID = "dartsmate-multiplayer-v1";

export type RoomConfig = {
  /** Short code the players share, e.g. 6 digits. */
  code: string;
  /** Room password. Encrypts the connection setup; make it different from the code. */
  password: string;
  /**
   * Own Nostr relay URLs (wss://...). Leave empty to use Trystero's public defaults.
   * Pass EU relays here for stricter data protection.
   */
  relayUrls?: string[];
  /** Own STUN/TURN servers. Leave empty to use Trystero's defaults (Google/Cloudflare, US). */
  iceServers?: RTCIceServer[];
};

/**
 * WebRTC transport via Trystero. Only two peers per room. Game data flows peer-to-peer and
 * is DTLS-encrypted; the relays only see the encrypted connection setup.
 */
export const createTrysteroTransport = (config: RoomConfig): Transport => {
  const room = joinRoom(
    {
      appId: APP_ID,
      password: config.password,
      maxUsers: 2,
      ...(config.relayUrls?.length
        ? { relayConfig: { urls: config.relayUrls } }
        : {}),
      ...(config.iceServers?.length
        ? { rtcConfig: { iceServers: config.iceServers } }
        : {}),
    },
    config.code,
  );
  const action = room.makeAction("dm");
  const sharedStreams = new Set<MediaStream>();
  room.onPeerJoin(({ peerId }) => {
    for (const stream of sharedStreams) {
      void room.addStream(stream, { target: peerId });
    }
  });

  return {
    send: (peerId, message) => {
      void action.send(message as never, { target: peerId });
    },
    onMessage: (handler) => {
      action.onMessage((data: unknown, context) =>
        handler(context.peerId, data),
      );
    },
    onPeerJoin: (handler) => {
      room.onPeerJoin(({ peerId }) => handler(peerId));
    },
    onPeerLeave: (handler) => {
      room.onPeerLeave(({ peerId }) => handler(peerId));
    },
    media: {
      addStream: (stream) => {
        sharedStreams.add(stream);
        void room.addStream(stream);
      },
      removeStream: (stream) => {
        sharedStreams.delete(stream);
        void room.removeStream(stream);
      },
      onStream: (handler) => {
        room.onPeerStream((stream) => handler(stream));
      },
    },
    close: () => {
      sharedStreams.clear();
      void room.leave();
    },
  };
};
