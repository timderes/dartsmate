import { beforeEach, describe, expect, it, vi } from "vitest";
import saveMatchResult from "@/lib/db/matches/saveMatchResult";
import type { Match, Player } from "@/types/match";
import type { Profile } from "@/types/profile";

const store = vi.hoisted(() => ({
  matches: new Map<string, unknown>(),
  profiles: new Map<string, unknown>(),
}));

// Minimal in-memory stand-in, as there is no IndexedDB in the test environment
vi.mock("@/lib/db/database", () => ({
  default: {
    matches: {
      get: (uuid: string) => Promise.resolve(store.matches.get(uuid)),
      add: (match: { uuid: string }) =>
        Promise.resolve(store.matches.set(match.uuid, match)),
    },
    profiles: {
      get: (uuid: string) => Promise.resolve(store.profiles.get(uuid)),
      update: (uuid: string, changes: object) =>
        Promise.resolve(
          store.profiles.set(uuid, {
            ...(store.profiles.get(uuid) as object),
            ...changes,
          }),
        ),
    },
    transaction: async (...args: unknown[]) =>
      (args[args.length - 1] as () => Promise<void>)(),
  },
}));

const statistics: Profile["statistics"] = {
  average: 0,
  playedMatches: 0,
  playedTrainings: 0,
  thrownDarts: 0,
  thrownOneHundredAndEighty: 0,
};

const player = {
  uuid: "player-1",
  statistics,
  rounds: [],
} as unknown as Player;

const createMatch = (uuid: string) =>
  ({ uuid, players: [player] }) as unknown as Match;

const playedMatches = () =>
  (store.profiles.get("player-1") as Profile).statistics.playedMatches;

describe("saveMatchResult", () => {
  beforeEach(() => {
    store.matches.clear();
    store.profiles.clear();
    store.profiles.set("player-1", { uuid: "player-1", statistics });
  });

  it("builds on the stored statistics, not on the copy inside the match", async () => {
    await saveMatchResult(createMatch("match-1"));
    await saveMatchResult(createMatch("match-2"));

    expect(store.matches.size).toBe(2);
    expect(playedMatches()).toBe(2);
  });

  it("counts a match only once when it is saved again", async () => {
    await saveMatchResult(createMatch("match-1"));
    await saveMatchResult(createMatch("match-1"));

    expect(store.matches.size).toBe(1);
    expect(playedMatches()).toBe(1);
  });

  it("saves the match of a player without a stored profile", async () => {
    store.profiles.clear();

    await saveMatchResult(createMatch("match-1"));

    expect(store.matches.size).toBe(1);
    expect(store.profiles.size).toBe(0);
  });
});
