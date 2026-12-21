import { describe, expect, it } from "vitest";
import {
  DEFAULT_HISTORY_FILTER,
  collectModes,
  collectOpponents,
  filterMatches,
  getMatchOutcome,
  isFilterActive,
  sortNewestFirst,
  summarizeMatches,
} from "@/lib/history/matchHistory";
import type { Match, Player } from "@/types/match";

const player = (uuid: string, isWinner = false): Player =>
  ({
    uuid,
    username: uuid,
    isWinner,
    name: { firstName: uuid, lastName: "" },
  }) as unknown as Player;

const match = (
  uuid: string,
  opts: Partial<Match> & { winner?: string; others?: string[] } = {},
): Match => {
  const others = opts.others ?? ["bot-a"];
  return {
    uuid,
    createdAt: 1,
    initialScore: 501,
    matchStatus: "finished",
    players: [
      player("me", opts.winner === "me"),
      ...others.map((o) => player(o, opts.winner === o)),
    ],
    ...opts,
  } as Match;
};

describe("getMatchOutcome", () => {
  it("detects win and loss from the profile perspective", () => {
    expect(getMatchOutcome(match("1", { winner: "me" }), "me")).toBe("won");
    expect(getMatchOutcome(match("1", { winner: "bot-a" }), "me")).toBe("lost");
  });
  it("handles aborted, open and missing profile", () => {
    expect(getMatchOutcome(match("1", { matchStatus: "aborted" }), "me")).toBe(
      "aborted",
    );
    expect(getMatchOutcome(match("1", { matchStatus: "started" }), "me")).toBe(
      "open",
    );
    expect(getMatchOutcome(match("1", { winner: "me" }), undefined)).toBe(
      "open",
    );
    expect(getMatchOutcome(match("1"), "me")).toBe("open");
  });
});

describe("filtering", () => {
  const matches = [
    match("1", { winner: "me", createdAt: 10 }),
    match("2", { winner: "bot-a", createdAt: 30, initialScore: 301 }),
    match("3", { winner: "me", createdAt: 20, others: ["bot-b"] }),
    match("4", { matchStatus: "aborted", createdAt: 5 }),
  ];

  it("returns everything for the default filter", () => {
    expect(filterMatches(matches, DEFAULT_HISTORY_FILTER, "me")).toHaveLength(
      4,
    );
    expect(isFilterActive(DEFAULT_HISTORY_FILTER)).toBe(false);
  });
  it("filters by opponent, mode and result and combines them", () => {
    const f = (patch: object) =>
      filterMatches(matches, { ...DEFAULT_HISTORY_FILTER, ...patch }, "me").map(
        (m) => m.uuid,
      );
    expect(f({ opponent: "bot-b" })).toEqual(["3"]);
    expect(f({ mode: "301" })).toEqual(["2"]);
    expect(f({ result: "won" })).toEqual(["1", "3"]);
    expect(f({ result: "aborted" })).toEqual(["4"]);
    expect(f({ result: "won", opponent: "bot-a" })).toEqual(["1"]);
    expect(isFilterActive({ ...DEFAULT_HISTORY_FILTER, mode: "301" })).toBe(
      true,
    );
  });
  it("sorts newest first without mutating", () => {
    const sorted = sortNewestFirst(matches).map((m) => m.uuid);
    expect(sorted).toEqual(["2", "3", "1", "4"]);
    expect(matches[0].uuid).toBe("1");
  });
  it("collects distinct opponents and modes", () => {
    expect(collectOpponents(matches, "me").map((p) => p.uuid)).toEqual([
      "bot-a",
      "bot-b",
    ]);
    expect(collectModes(matches)).toEqual([301, 501]);
  });
});

describe("summarizeMatches", () => {
  it("counts results and computes the win rate over decided matches", () => {
    const s = summarizeMatches(
      [
        match("1", { winner: "me" }),
        match("2", { winner: "me" }),
        match("3", { winner: "bot-a" }),
        match("4", { matchStatus: "aborted" }),
      ],
      "me",
    );
    expect(s).toEqual({
      played: 4,
      wins: 2,
      losses: 1,
      aborted: 1,
      winRate: 67,
    });
  });
  it("returns a zero win rate without decided matches", () => {
    expect(summarizeMatches([], "me").winRate).toBe(0);
  });
});
