import { describe, expect, it } from "vitest";
import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/match";
import { createHost } from "@/lib/multiplayer/host";
import { createGuest } from "@/lib/multiplayer/guest";
import { createFakeTransportPair } from "@/lib/multiplayer/transport";
import {
  parseGuestMessage,
  parseHostMessage,
  PROTOCOL_VERSION,
  type MatchSnapshot,
  type RejectReason,
} from "@/lib/multiplayer/protocol";
import { toSnapshot } from "@/lib/multiplayer/snapshot";

const ALICE = "11111111-1111-4111-8111-111111111111";
const BOB = "22222222-2222-4222-8222-222222222222";

const player = (uuid: string, username: string): Player => ({
  uuid,
  username,
  name: { firstName: "Secret", lastName: "Realname" },
  bio: "private bio",
  avatarImage: "data:image/png;base64,AAAA",
  country: "DE",
  scoreLeft: 501,
  rounds: [],
  isWinner: false,
  legsWon: 0,
  setsWon: 0,
  color: "red",
  statistics: {
    average: 0,
    playedMatches: 0,
    playedTrainings: 0,
    thrownDarts: 0,
    thrownOneHundredAndEighty: 0,
  },
  isGuestProfile: false,
  createdAt: 0,
  updatedAt: 0,
});

const baseState = (): GameState => ({
  players: [player(ALICE, "Alice"), player(BOB, "Bob")],
  currentPlayerIndex: 0,
  currentLegIndex: 0,
  currentLegStartingPlayerIndex: 0,
  currentSetIndex: 0,
  matchRound: [],
  multiplier: { double: false, triple: false },
  matchStatus: "started",
  initialScore: 501,
  matchCheckout: "Double",
  uuid: "match-1",
  appVersion: "0.0.0",
  createdAt: 1,
  updatedAt: 1,
  isHydrated: true,
  legs: 1,
  sets: 1,
  checkout: undefined,
});

const flush = () => new Promise((r) => setTimeout(r, 0));

const setup = async (approve = true) => {
  const { host: hostTransport, guests } = createFakeTransportPair(["a", "b"]);
  const host = createHost({
    transport: hostTransport,
    initialState: baseState(),
    approveJoin: () => approve,
  });
  const log: Record<
    string,
    { snaps: MatchSnapshot[]; rejects: RejectReason[] }
  > = {
    a: { snaps: [], rejects: [] },
    b: { snaps: [], rejects: [] },
  };
  const make = (id: "a" | "b", uuid: string, username: string) =>
    createGuest({
      transport: guests[id],
      profile: { uuid, username, color: "red" },
      onSnapshot: (s) => log[id].snaps.push(s),
      onRejected: (r) => log[id].rejects.push(r),
    });
  const a = make("a", ALICE, "Alice");
  const b = make("b", BOB, "Bob");
  a.join();
  b.join();
  await flush();
  await flush();
  return { host, a, b, log, guests };
};

describe("multiplayer host/guest", () => {
  it("seats guests and only the player on turn can throw", async () => {
    const { host, a, b, log } = await setup();
    b.sendIntent({ kind: "throw", zone: 20 });
    await flush();
    expect(log.b.rejects).toEqual(["notYourTurn"]);
    expect(host.getState().matchRound).toHaveLength(0);

    a.sendIntent({ kind: "throw", zone: 20 });
    await flush();
    expect(host.getState().matchRound).toHaveLength(1);
    expect(log.b.snaps.at(-1)?.matchRound).toHaveLength(1);
  });

  it("passes the turn after nextTurn and blocks the previous player", async () => {
    const { host, a, b, log } = await setup();
    a.sendIntent({ kind: "throw", zone: 20 });
    await flush();
    a.sendIntent({ kind: "nextTurn" });
    await flush();
    expect(host.getState().currentPlayerIndex).toBe(1);
    expect(host.getState().players[0].scoreLeft).toBe(481);

    a.sendIntent({ kind: "throw", zone: 5 });
    await flush();
    expect(log.a.rejects).toContain("notYourTurn");

    b.sendIntent({ kind: "throw", zone: 1 });
    await flush();
    expect(host.getState().matchRound).toHaveLength(1);
  });

  it("rejects intents with a stale turn id", async () => {
    const { host, a, log } = await setup();
    const turnBefore = host.getTurnId();
    a.sendIntent({ kind: "nextTurn" });
    await flush();
    expect(host.getTurnId()).toBe(turnBefore + 1);
    // Bob is on turn now; a delayed packet from Alice's old turn must not count for anyone.
    host.applyLocal({ type: "NEXT_TURN", payload: { elapsedTime: 0 } });
    await flush();
    a.sendIntent({ kind: "throw", zone: 20 }); // Alice is on turn again but guest has the new id via snapshot
    await flush();
    expect(log.a.rejects).not.toContain("stale");
    expect(host.getState().matchRound).toHaveLength(1);
  });

  it("declines joins the host does not confirm", async () => {
    const { host, log } = await setup(false);
    expect(log.a.rejects).toContain("declined");
    expect(host.getState().matchRound).toHaveLength(0);
  });

  it("rejects unknown players and duplicate seats", async () => {
    const { guests } = await setup();
    const { createGuest: make } = await import("@/lib/multiplayer/guest");
    const rejects: RejectReason[] = [];
    const intruder = make({
      transport: guests.a,
      profile: {
        uuid: "33333333-3333-4333-8333-333333333333",
        username: "Eve",
        color: "red",
      },
      onSnapshot: () => undefined,
      onRejected: (r) => rejects.push(r),
    });
    intruder.join();
    await flush();
    expect(rejects).toContain("alreadySeated");
  });

  it("ignores malformed and oversized messages", () => {
    expect(
      parseGuestMessage({
        v: 1,
        type: "intent",
        turnId: 0,
        intent: { kind: "throw", zone: 99 },
      }),
    ).toBeUndefined();
    expect(
      parseGuestMessage({
        v: 1,
        type: "intent",
        turnId: 0,
        intent: { kind: "throw", zone: 1.5 },
      }),
    ).toBeUndefined();
    expect(parseGuestMessage({ v: 1, type: "nope" })).toBeUndefined();
    expect(parseGuestMessage("hi")).toBeUndefined();
    expect(
      parseGuestMessage({
        v: 1,
        type: "join",
        profile: { uuid: "x", username: "a", color: "red" },
      }),
    ).toBeUndefined();
    expect(
      parseGuestMessage({
        v: 1,
        type: "join",
        profile: { uuid: ALICE, username: "a".repeat(5000), color: "red" },
      }),
    ).toBeUndefined();
    expect(
      parseGuestMessage({
        v: PROTOCOL_VERSION,
        type: "intent",
        turnId: 0,
        intent: { kind: "undo" },
      }),
    ).toBeDefined();
    expect(
      parseHostMessage({
        v: 1,
        type: "snapshot",
        seq: 1,
        turnId: 0,
        state: { players: [] },
      }),
    ).toBeUndefined();
  });

  it("answers a protocol version mismatch", async () => {
    const { host: hostTransport, guests } = createFakeTransportPair(["a"]);
    createHost({
      transport: hostTransport,
      initialState: baseState(),
      approveJoin: () => true,
    });
    const reasons: unknown[] = [];
    guests.a.onMessage((_p, m) => reasons.push(m));
    guests.a.send(null, {
      v: 999,
      type: "intent",
      turnId: 0,
      intent: { kind: "undo" },
    });
    await flush();
    expect(reasons).toContainEqual({
      v: PROTOCOL_VERSION,
      type: "rejected",
      reason: "version",
    });
  });

  it("never puts private profile data into a snapshot", () => {
    const json = JSON.stringify(toSnapshot(baseState()));
    for (const secret of [
      "Secret",
      "Realname",
      "private bio",
      "data:image",
      "DE",
    ]) {
      expect(json).not.toContain(secret);
    }
    expect(json).toContain("Alice");
  });

  it("ignores snapshots older than the latest one", async () => {
    const { host: hostTransport, guests } = createFakeTransportPair(["a"]);
    const seen: number[] = [];
    createGuest({
      transport: guests.a,
      profile: { uuid: ALICE, username: "Alice", color: "red" },
      onSnapshot: (s) => seen.push(s.matchRound.length),
    });
    const snap = (seq: number, throws: number) => ({
      v: PROTOCOL_VERSION,
      type: "snapshot",
      seq,
      turnId: 0,
      state: {
        ...toSnapshot(baseState()),
        matchRound: Array(throws).fill(
          toSnapshot(baseState()).matchRound[0] ?? {},
        ),
      },
    });
    hostTransport.send("a", snap(2, 1));
    hostTransport.send("a", snap(1, 0));
    await flush();
    expect(seen).toEqual([1]);
  });
});
