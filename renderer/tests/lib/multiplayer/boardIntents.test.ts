import { describe, expect, it } from "vitest";
import { boardTapToIntents } from "@/lib/multiplayer/boardIntents";

const none = { double: false, triple: false };

describe("boardTapToIntents", () => {
  it("sends only the throw for a single", () => {
    expect(boardTapToIntents(none, 20, "single")).toEqual([
      { kind: "throw", zone: 20 },
    ]);
  });

  it("switches the multiplier on before throwing a triple", () => {
    expect(boardTapToIntents(none, 20, "triple")).toEqual([
      { kind: "multiplier", which: "triple" },
      { kind: "throw", zone: 20 },
    ]);
  });

  it("does not toggle a multiplier that is already set", () => {
    expect(
      boardTapToIntents({ double: true, triple: false }, 16, "double"),
    ).toEqual([{ kind: "throw", zone: 16 }]);
  });

  it("clears a leftover multiplier for a single", () => {
    expect(
      boardTapToIntents({ double: false, triple: true }, 5, "single"),
    ).toEqual([
      { kind: "multiplier", which: "triple" },
      { kind: "throw", zone: 5 },
    ]);
  });

  it("ignores the multiplier for bulls and misses", () => {
    expect(boardTapToIntents(none, 50, "double")).toEqual([
      { kind: "throw", zone: 50 },
    ]);
    expect(boardTapToIntents(none, 0, "triple")).toEqual([
      { kind: "throw", zone: 0 },
    ]);
    expect(
      boardTapToIntents({ double: true, triple: false }, 25, "single"),
    ).toEqual([
      { kind: "multiplier", which: "double" },
      { kind: "throw", zone: 25 },
    ]);
  });
});
