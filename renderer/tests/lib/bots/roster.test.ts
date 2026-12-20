import { describe, expect, it } from "vitest";
import { BOTS } from "@/lib/bots/bots";
import { formOf } from "@/lib/bots/botTurn";
import { commentOnDart } from "@/lib/bots/director";

describe("roster", () => {
  it("has 14 bots with unique ids, countries and existing portraits", () => {
    expect(BOTS).toHaveLength(14);
    expect(new Set(BOTS.map((b) => b.id)).size).toBe(14);
    for (const b of BOTS) {
      expect(b.country).toMatch(/^[A-Z]{2}$/);
      expect(b.portrait).toMatch(/^\/bots\/[a-z]+\.svg$/);
    }
  });

  it("every talkative bot has small talk and reactions to rounds", () => {
    for (const b of BOTS.filter((x) => (x.chatty ?? 0) > 0)) {
      expect(b.lines.smallTalk?.length, b.name).toBeGreaterThan(0);
      expect(b.lines.playerPoorRound?.length, b.name).toBeGreaterThan(0);
    }
  });

  it("round form stays within [-1, 1] and varies", () => {
    const f = Array.from({ length: 50 }, (_, i) => formOf(i));
    expect(Math.min(...f)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...f)).toBeLessThanOrEqual(1);
    expect(new Set(f.map((x) => x.toFixed(2))).size).toBeGreaterThan(30);
  });

  it("only remarks on triples and misses, and never when the roll says no", () => {
    const dave = BOTS.find((b) => b.id === "bot-dave")!;
    expect(
      commentOnDart(dave, { zone: 20, multiplier: 3 }, () => 0),
    ).toBeTruthy();
    expect(
      commentOnDart(dave, { zone: 0, multiplier: 1 }, () => 0),
    ).toBeTruthy();
    expect(
      commentOnDart(dave, { zone: 5, multiplier: 1 }, () => 0),
    ).toBeUndefined();
    expect(
      commentOnDart(dave, { zone: 20, multiplier: 3 }, () => 0.99),
    ).toBeUndefined();
  });
});
