import { describe, expect, it, vi } from "vitest";
import type { GameState } from "@/types/GameState";
import type { Player } from "@/types/match";
import { createHost } from "@/lib/multiplayer/host";
import { createGuest } from "@/lib/multiplayer/guest";
import { createFakeTransportPair } from "@/lib/multiplayer/transport";
import {
  parseGuestMessage,
  parseHostMessage,
} from "@/lib/multiplayer/protocol";

const ALICE = "11111111-1111-4111-8111-111111111111";
const BOB = "22222222-2222-4222-8222-222222222222";

const player = (uuid: string, username: string): Player =>
  ({
    uuid,
    username,
    name: { firstName: "", lastName: "" },
    bio: "",
    avatarImage: "",
    country: "",
    scoreLeft: 501,
    rounds: [],
    isWinner: false,
    legsWon: 0,
    setsWon: 0,
    color: "red",
    statistics: {},
    isGuestProfile: false,
    createdAt: 0,
    updatedAt: 0,
  }) as unknown as Player;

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

describe("presence", () => {
  it("parses the new messages", () => {
    expect(parseGuestMessage({ v: 1, type: "leave" })).toEqual({
      v: 1,
      type: "leave",
    });
    expect(parseGuestMessage({ v: 1, type: "ping" })?.type).toBe("ping");
    expect(parseGuestMessage({ v: 1, type: "sync" })?.type).toBe("sync");
    expect(parseHostMessage({ v: 1, type: "closed" })?.type).toBe("closed");
    expect(parseHostMessage({ v: 1, type: "pong", seq: -1 })).toBeUndefined();
  });

  it("tells the host when a guest leaves on purpose", async () => {
    const { host: ht, guests } = createFakeTransportPair(["a"]);
    const gone: [string, string][] = [];
    createHost({
      transport: ht,
      initialState: baseState(),
      approveJoin: () => true,
      timeoutMs: 0,
      onPlayerGone: (u, r) => gone.push([u, r]),
    });
    const a = createGuest({
      transport: guests.a,
      profile: { uuid: ALICE, username: "Alice", color: "red" },
      onSnapshot: () => undefined,
      heartbeatMs: 0,
    });
    a.join();
    await flush();
    await flush();
    a.leave();
    await flush();
    expect(gone).toEqual([[ALICE, "left"]]);
  });

  it("reports a connection drop and a silent guest as gone", async () => {
    vi.useFakeTimers();
    const { host: ht, guests } = createFakeTransportPair(["a"]);
    const gone: [string, string][] = [];
    createHost({
      transport: ht,
      initialState: baseState(),
      approveJoin: () => true,
      timeoutMs: 1000,
      onPlayerGone: (u, r) => gone.push([u, r]),
    });
    const a = createGuest({
      transport: guests.a,
      profile: { uuid: ALICE, username: "Alice", color: "red" },
      onSnapshot: () => undefined,
      heartbeatMs: 0,
    });
    a.join();
    await vi.advanceTimersByTimeAsync(10);
    await vi.advanceTimersByTimeAsync(2000);
    expect(gone).toEqual([[ALICE, "timeout"]]);
    vi.useRealTimers();
  });

  it("lets the guest notice a closed room and a silent host", async () => {
    vi.useFakeTimers();
    const { host: ht, guests } = createFakeTransportPair(["a"]);
    const h = createHost({
      transport: ht,
      initialState: baseState(),
      approveJoin: () => true,
      timeoutMs: 0,
    });
    const reasons: string[] = [];
    const a = createGuest({
      transport: guests.a,
      profile: { uuid: ALICE, username: "Alice", color: "red" },
      onSnapshot: () => undefined,
      onHostGone: (r) => reasons.push(r),
      heartbeatMs: 0,
    });
    a.join();
    await vi.advanceTimersByTimeAsync(10);
    h.closeRoom();
    await vi.advanceTimersByTimeAsync(10);
    expect(reasons).toEqual(["closed"]);

    const pair = createFakeTransportPair(["b"]);
    const silent: string[] = [];
    createGuest({
      transport: pair.guests.b,
      profile: { uuid: BOB, username: "Bob", color: "red" },
      onSnapshot: () => undefined,
      onHostGone: (r) => silent.push(r),
      heartbeatMs: 500,
      timeoutMs: 1000,
    });
    await vi.advanceTimersByTimeAsync(2000);
    expect(silent).toEqual(["timeout"]);
    vi.useRealTimers();
  });

  it("answers sync with the current snapshot and lets a left player rejoin", async () => {
    const { host: ht, guests } = createFakeTransportPair(["a"]);
    const h = createHost({
      transport: ht,
      initialState: baseState(),
      approveJoin: () => true,
      timeoutMs: 0,
    });
    const seqs: number[] = [];
    const a = createGuest({
      transport: guests.a,
      profile: { uuid: ALICE, username: "Alice", color: "red" },
      onSnapshot: () => seqs.push(1),
      heartbeatMs: 0,
    });
    a.join();
    await flush();
    await flush();
    const before = seqs.length;
    h.applyLocal({ type: "TOGGLE_MULTIPLIER", payload: "double" });
    await flush();
    expect(seqs.length).toBeGreaterThan(before);
    a.leave();
    await flush();
    a.join(); // rejoin without a second approval
    await flush();
    await flush();
    expect(a.getSeat()).toBe(0);
  });

  describe("hostile and odd situations", () => {
    const setupTwo = (approve: () => boolean = () => true) => {
      const { host: ht, guests } = createFakeTransportPair(["a", "b"]);
      const gone: [string, string][] = [];
      const approvals: string[] = [];
      const host = createHost({
        transport: ht,
        initialState: baseState(),
        approveJoin: (p) => {
          approvals.push(p.uuid);
          return approve();
        },
        timeoutMs: 0,
        onPlayerGone: (u, r) => gone.push([u, r]),
      });
      const mk = (id: "a" | "b", uuid: string, name: string) => {
        const rejects: string[] = [];
        const guest = createGuest({
          transport: guests[id],
          profile: { uuid, username: name, color: "red" },
          onSnapshot: () => undefined,
          onRejected: (r) => rejects.push(r),
          heartbeatMs: 0,
        });
        return { guest, rejects };
      };
      return { host, guests, gone, approvals, mk };
    };

    it("ignores leave, sync and ping from a peer that never joined", async () => {
      const { host, guests, gone } = setupTwo();
      const stranger = guests.a;
      for (const type of ["leave", "sync", "ping"])
        stranger.send(null, { v: 1, type });
      await flush();
      expect(gone).toEqual([]);
      expect(host.getState().players).toHaveLength(2);
    });

    it("a stranger's leave cannot kick a seated player", async () => {
      const { guests, gone, mk } = setupTwo();
      const alice = mk("a", ALICE, "Alice");
      alice.guest.join();
      await flush();
      await flush();
      guests.b.send(null, { v: 1, type: "leave" });
      await flush();
      expect(gone).toEqual([]);
      alice.guest.sendIntent({ kind: "throw", zone: 20 });
      await flush();
      expect(alice.rejects).toEqual([]);
    });

    it("does not let a second peer take over a seated uuid", async () => {
      const { mk, gone } = setupTwo();
      const alice = mk("a", ALICE, "Alice");
      const thief = mk("b", ALICE, "Mallory");
      alice.guest.join();
      await flush();
      await flush();
      thief.guest.join();
      await flush();
      await flush();
      expect(thief.rejects).toContain("alreadySeated");
      expect(thief.guest.getSeat()).toBeUndefined();
      expect(gone).toEqual([]);
    });

    it("asks again when a left player comes back with a different uuid", async () => {
      const { mk, approvals } = setupTwo();
      const first = mk("a", ALICE, "Alice");
      first.guest.join();
      await flush();
      await flush();
      first.guest.leave();
      await flush();
      const other = mk("a", BOB, "Bob");
      other.guest.join();
      await flush();
      await flush();
      expect(approvals).toEqual([ALICE, BOB]);
    });

    it("a declined player is not remembered as approved", async () => {
      let answer = false;
      const { mk, approvals } = setupTwo(() => answer);
      const a = mk("a", ALICE, "Alice");
      a.guest.join();
      await flush();
      await flush();
      expect(a.rejects).toContain("declined");
      answer = true;
      a.guest.join();
      await flush();
      await flush();
      expect(approvals).toEqual([ALICE, ALICE]);
      expect(a.guest.getSeat()).toBeDefined();
    });

    it("a left player cannot throw any more", async () => {
      const { host, mk, guests } = setupTwo();
      const alice = mk("a", ALICE, "Alice");
      alice.guest.join();
      await flush();
      await flush();
      alice.guest.leave();
      await flush();
      // a raw intent from the same peer after leaving
      guests.a.send(null, {
        v: 1,
        type: "intent",
        turnId: host.getTurnId(),
        intent: { kind: "throw", zone: 20 },
      });
      await flush();
      expect(host.getState().matchRound).toHaveLength(0);
    });

    it("reports a silent guest exactly once, even if the connection drops afterwards", async () => {
      vi.useFakeTimers();
      const { host: ht, guests } = createFakeTransportPair(["a"]);
      const gone: string[] = [];
      createHost({
        transport: ht,
        initialState: baseState(),
        approveJoin: () => true,
        timeoutMs: 1000,
        onPlayerGone: (_u, r) => gone.push(r),
      });
      const a = createGuest({
        transport: guests.a,
        profile: { uuid: ALICE, username: "Alice", color: "red" },
        onSnapshot: () => undefined,
        heartbeatMs: 0,
      });
      a.join();
      await vi.advanceTimersByTimeAsync(10);
      await vi.advanceTimersByTimeAsync(5000);
      guests.a.drop();
      a.leave();
      await vi.advanceTimersByTimeAsync(5000);
      expect(gone).toEqual(["timeout"]);
      vi.useRealTimers();
    });

    it("a guest with a working heartbeat is not timed out", async () => {
      vi.useFakeTimers();
      const { host: ht, guests } = createFakeTransportPair(["a"]);
      const gone: string[] = [];
      createHost({
        transport: ht,
        initialState: baseState(),
        approveJoin: () => true,
        timeoutMs: 1000,
        onPlayerGone: (_u, r) => gone.push(r),
      });
      const hostGone: string[] = [];
      createGuest({
        transport: guests.a,
        profile: { uuid: ALICE, username: "Alice", color: "red" },
        onSnapshot: () => undefined,
        onHostGone: (r) => hostGone.push(r),
        heartbeatMs: 300,
        timeoutMs: 1000,
      }).join();
      await vi.advanceTimersByTimeAsync(20_000);
      expect(gone).toEqual([]);
      expect(hostGone).toEqual([]);
      vi.useRealTimers();
    });

    it("the host vanishing mid-turn leaves the guest informed and unable to act", async () => {
      vi.useFakeTimers();
      const { host: ht, guests } = createFakeTransportPair(["a"]);
      const host = createHost({
        transport: ht,
        initialState: baseState(),
        approveJoin: () => true,
        timeoutMs: 0,
      });
      const reasons: string[] = [];
      const a = createGuest({
        transport: guests.a,
        profile: { uuid: ALICE, username: "Alice", color: "red" },
        onSnapshot: () => undefined,
        onHostGone: (r) => reasons.push(r),
        heartbeatMs: 0,
      });
      a.join();
      await vi.advanceTimersByTimeAsync(10);
      host.applyLocal({ type: "TOGGLE_MULTIPLIER", payload: "double" });
      // host process dies: the transport tells the guest only that the peer left
      guests.a.dropHost();
      await vi.advanceTimersByTimeAsync(10);
      expect(reasons).toEqual(["timeout"]);
      vi.useRealTimers();
    });

    it("rejects oversized and malformed leave-like messages without side effects", async () => {
      const { host, guests, gone, mk } = setupTwo();
      const alice = mk("a", ALICE, "Alice");
      alice.guest.join();
      await flush();
      await flush();
      guests.a.send(null, { v: 1, type: "leave", junk: "x".repeat(5000) });
      guests.a.send(null, { v: 1, type: "pong", seq: 1 });
      guests.a.send(null, "leave");
      guests.a.send(null, null);
      await flush();
      expect(gone).toEqual([]);
      expect(host.getState().players).toHaveLength(2);
      expect(parseGuestMessage({ v: "1", type: "leave" })).toBeUndefined();
    });

    it("a guest ignores pong/closed messages of a wrong protocol version", async () => {
      const { host: ht, guests } = createFakeTransportPair(["a"]);
      const reasons: string[] = [];
      createGuest({
        transport: guests.a,
        profile: { uuid: ALICE, username: "Alice", color: "red" },
        onSnapshot: () => undefined,
        onHostGone: (r) => reasons.push(r),
        heartbeatMs: 0,
      });
      ht.send(null, { v: 99, type: "closed" });
      await flush();
      expect(reasons).toEqual([]);
    });
  });
});
