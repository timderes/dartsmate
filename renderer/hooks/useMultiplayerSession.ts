import { useCallback, useEffect, useRef, useState } from "react";
import { v4 as getUUID } from "uuid";
import type { GameState } from "@/types/GameState";
import type { Profile } from "@/types/profile";
import {
  createRemotePlayer,
  snapshotToMatch,
} from "@/lib/multiplayer/snapshotToMatch";
import createMatchPlayer from "@/lib/lobby/createMatchPlayer";
import saveMatchResult from "@/lib/db/matches/saveMatchResult";
import { createGuest, type MultiplayerGuest } from "@/lib/multiplayer/guest";
import { createHost, type MultiplayerHost } from "@/lib/multiplayer/host";
import type {
  Intent,
  MatchSnapshot,
  PublicProfile,
  RejectReason,
} from "@/lib/multiplayer/protocol";
import {
  generateRoomCode,
  generateRoomPassword,
  isValidRoomCode,
  isValidRoomPassword,
} from "@/lib/multiplayer/roomCredentials";
import { toSnapshot } from "@/lib/multiplayer/snapshot";
import { createTrysteroTransport } from "@/lib/multiplayer/trysteroTransport";
import type { Transport } from "@/lib/multiplayer/transport";
import { APP_VERSION } from "@/utils/constants";

export type SessionPhase = "menu" | "hosting" | "joining" | "playing" | "ended";

/** Something the player should be told about the connection. */
export type SessionNotice =
  | { kind: "opponentLeft" | "opponentLost"; name: string }
  | { kind: "hostClosed" | "hostLost" };

export type PendingJoin = {
  profile: PublicProfile;
  decide: (allow: boolean) => void;
};

const toPublicProfile = (profile: Profile): PublicProfile => ({
  uuid: profile.uuid,
  username: profile.username,
  color: profile.color,
});

/** Builds a player for a remote participant. Only the shared fields are known. */
const createLobbyState = (hostProfile: Profile): GameState => {
  const now = Date.now();
  const hostPlayer = createMatchPlayer(hostProfile);
  return {
    players: [{ ...hostPlayer, scoreLeft: 501 }],
    currentPlayerIndex: 0,
    currentLegIndex: 0,
    currentSetIndex: 0,
    currentLegStartingPlayerIndex: 0,
    matchRound: [],
    multiplier: { double: false, triple: false },
    matchStatus: "undefined",
    initialScore: 501,
    matchCheckout: "Double",
    uuid: getUUID(),
    appVersion: APP_VERSION,
    createdAt: now,
    updatedAt: now,
    isHydrated: true,
    legs: 3,
    sets: 1,
    checkout: undefined,
  };
};

/**
 * Owns one multiplayer connection, as host or as guest. The connection lives as long as the
 * component using this hook, so keep all multiplayer views inside one page.
 */
export const useMultiplayerSession = () => {
  const [phase, setPhase] = useState<SessionPhase>("menu");
  const [role, setRole] = useState<"host" | "guest" | undefined>();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [pendingJoin, setPendingJoin] = useState<PendingJoin | undefined>();
  const [snapshot, setSnapshot] = useState<MatchSnapshot | undefined>();
  const [rejection, setRejection] = useState<RejectReason | undefined>();
  const [myUuid, setMyUuid] = useState("");
  const [notice, setNotice] = useState<SessionNotice | undefined>();

  const [localStream, setLocalStream] = useState<MediaStream | undefined>();
  const [remoteStream, setRemoteStream] = useState<MediaStream | undefined>();
  const [cameraError, setCameraError] = useState(false);
  const localStreamRef = useRef<MediaStream | undefined>(undefined);

  const transportRef = useRef<Transport | undefined>(undefined);
  const hostRef = useRef<MultiplayerHost | undefined>(undefined);
  const guestRef = useRef<MultiplayerGuest | undefined>(undefined);
  const turnStartRef = useRef(Date.now());

  const stopCamera = useCallback(() => {
    const stream = localStreamRef.current;
    if (stream) {
      transportRef.current?.media?.removeStream(stream);
      stream.getTracks().forEach((track) => track.stop());
    }
    localStreamRef.current = undefined;
    setLocalStream(undefined);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, frameRate: 15 },
        audio: false,
      });
      if (!transportRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      localStreamRef.current = stream;
      setLocalStream(stream);
      transportRef.current.media?.addStream(stream);
    } catch {
      setCameraError(true);
    }
  }, []);

  const watchRemoteVideo = useCallback((transport: Transport) => {
    transport.media?.onStream((stream) => {
      setRemoteStream(stream);
      const clear = () => setRemoteStream(undefined);
      stream.getTracks().forEach((track) => {
        track.addEventListener("ended", clear);
        track.addEventListener("mute", clear);
        track.addEventListener("unmute", () => setRemoteStream(stream));
      });
    });
  }, []);

  const leave = useCallback(() => {
    stopCamera();
    setRemoteStream(undefined);
    // Tell the other side first, so it knows this was on purpose.
    hostRef.current?.closeRoom();
    guestRef.current?.leave();
    hostRef.current = undefined;
    guestRef.current = undefined;
    transportRef.current = undefined;
    setPhase("menu");
    setRole(undefined);
    setSnapshot(undefined);
    setPendingJoin(undefined);
    setRejection(undefined);
    setNotice(undefined);
  }, [stopCamera]);

  useEffect(() => leave, [leave]);

  const startHosting = useCallback(
    (profile: Profile) => {
      const roomCode = generateRoomCode();
      const roomPassword = generateRoomPassword();
      const transport = createTrysteroTransport({
        code: roomCode,
        password: roomPassword,
      });
      transportRef.current = transport;
      watchRemoteVideo(transport);
      const initialState = createLobbyState(profile);

      const host = createHost({
        transport,
        initialState,
        localPlayerUuid: profile.uuid,
        createPlayer: createRemotePlayer,
        getElapsedTime: () =>
          Math.round((Date.now() - turnStartRef.current) / 1000),
        approveJoin: (shared) =>
          new Promise<boolean>((resolve) => {
            setPendingJoin({
              profile: shared,
              decide: (allow) => {
                setPendingJoin(undefined);
                resolve(allow);
              },
            });
          }),
        onPlayerGone: (uuid, reason) => {
          const name =
            hostRef.current?.getState().players.find((p) => p.uuid === uuid)
              ?.username ?? "";
          setNotice({
            kind: reason === "left" ? "opponentLeft" : "opponentLost",
            name,
          });
        },
        onPlayerSeated: () => setNotice(undefined),
        onStateChange: (state) => {
          turnStartRef.current = Date.now();
          setSnapshot(toSnapshot(state));
        },
      });
      hostRef.current = host;
      setSnapshot(toSnapshot(initialState));
      setMyUuid(profile.uuid);
      setRole("host");
      setCode(roomCode);
      setPassword(roomPassword);
      setPhase("hosting");
    },
    [watchRemoteVideo],
  );

  const startMatch = useCallback(() => {
    hostRef.current?.startMatch();
    setPhase("playing");
  }, []);

  const joinRoom = useCallback(
    (roomCode: string, roomPassword: string, profile: Profile) => {
      if (!isValidRoomCode(roomCode) || !isValidRoomPassword(roomPassword)) {
        return false;
      }
      const transport = createTrysteroTransport({
        code: roomCode,
        password: roomPassword,
      });
      transportRef.current = transport;
      watchRemoteVideo(transport);
      const guest = createGuest({
        transport,
        profile: toPublicProfile(profile),
        onSnapshot: (next) => {
          setRejection(undefined);
          setSnapshot(next);
          setPhase(next.matchStatus === "undefined" ? "joining" : "playing");
        },
        onRejected: (reason) => {
          setRejection(reason);
        },
        onHostGone: (reason) => {
          setNotice({ kind: reason === "closed" ? "hostClosed" : "hostLost" });
        },
      });
      transport.onPeerJoin(() => guest.join());
      guestRef.current = guest;
      setMyUuid(profile.uuid);
      setRole("guest");
      setCode(roomCode);
      setRejection(undefined);
      setPhase("joining");
      return true;
    },
    [watchRemoteVideo],
  );

  const sendIntent = useCallback((intent: Intent) => {
    if (hostRef.current) hostRef.current.submitLocal(intent);
    else guestRef.current?.sendIntent(intent);
  }, []);

  const matchEnded = snapshot?.matchStatus === "finished";
  useEffect(() => {
    if (!matchEnded) return;
    setPhase("ended");
    // Both sides save the match: the host from its state, the guest from the last snapshot.
    // Stats are only updated for profiles that exist on this device.
    const host = hostRef.current;
    const match = host
      ? {
          appVersion: host.getState().appVersion,
          createdAt: host.getState().createdAt,
          initialScore: host.getState().initialScore,
          matchCheckout: host.getState().matchCheckout,
          matchStatus: "finished" as const,
          players: host.getState().players,
          updatedAt: Date.now(),
          uuid: host.getState().uuid,
          legs: host.getState().legs,
          sets: host.getState().sets,
        }
      : snapshot
        ? snapshotToMatch(snapshot, {
            appVersion: APP_VERSION,
            now: Date.now(),
          })
        : undefined;
    if (match) {
      void saveMatchResult(match).catch((err: unknown) =>
        console.error("Saving match failed", err),
      );
    }
  }, [matchEnded]);

  return {
    phase,
    role,
    code,
    password,
    pendingJoin,
    snapshot,
    rejection,
    notice,
    myUuid,
    localStream,
    remoteStream,
    cameraError,
    startCamera,
    stopCamera,
    startHosting,
    startMatch,
    joinRoom,
    sendIntent,
    leave,
  };
};
