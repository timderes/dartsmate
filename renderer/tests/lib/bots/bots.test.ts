import { describe, expect, it } from "vitest";
import { BOTS } from "@/lib/bots/bots";
import { commentOnStyle, greet, say } from "@/lib/bots/commentary";
import { planTarget, parseToken } from "@/lib/bots/planTarget";
import {
  fieldAt,
  resultScore,
  spreadOf,
  throwDart,
} from "@/lib/bots/throwDart";

const seq = (...v: number[]) => {
  let i = 0;
  return () => v[i++ % v.length];
};

describe("throwDart", () => {
  const triple20 = { zone: 20, multiplier: 3 as const };

  it("maps board coordinates to the right field", () => {
    expect(fieldAt(0, 0)).toEqual({ zone: 50, multiplier: 1 });
    expect(fieldAt(0, 103)).toEqual(triple20);
    expect(fieldAt(0, 166)).toEqual({ zone: 20, multiplier: 2 });
    expect(fieldAt(0, 135)).toEqual({ zone: 20, multiplier: 1 });
    expect(fieldAt(0, 200)).toEqual({ zone: 0, multiplier: 1 });
    expect(fieldAt(103, 0)).toEqual({ zone: 6, multiplier: 3 });
    expect(fieldAt(0, -103)).toEqual({ zone: 3, multiplier: 3 });
  });

  it("misses land next to the target, not anywhere on the board", () => {
    let state = 99;
    const rng = () =>
      (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const near = new Set([20, 1, 5, 18, 12, 0]);
    let off = 0;
    for (let i = 0; i < 3000; i++) {
      const r = throwDart(triple20, { level: 0.6 }, rng);
      if (!near.has(r.zone)) off++;
    }
    expect(off / 3000).toBeLessThan(0.1);
  });

  it("stronger bots hit more often (statistically)", () => {
    const run = (level: number) => {
      let hits = 0;
      let state = 12345;
      const rng = () =>
        (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
      for (let i = 0; i < 4000; i++) {
        const r = throwDart(triple20, { level }, rng);
        if (r.zone === 20 && r.multiplier === 3) hits++;
      }
      return hits;
    };
    expect(run(0.9)).toBeGreaterThan(run(0.2) * 2);
  });

  it("spread shrinks with skill and stays sane for out-of-range skill", () => {
    expect(spreadOf({ level: 1 })).toBeLessThan(spreadOf({ level: 0.2 }));
    expect(spreadOf({ level: 5 })).toBeGreaterThan(0);
    expect(spreadOf({ level: -5 })).toBeLessThan(100);
  });

  it("results are never invalid zones or scores", () => {
    let state = 7;
    const rng = () =>
      (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
    for (let i = 0; i < 2000; i++) {
      const r = throwDart(
        {
          zone: [20, 16, 50, 25, 1][i % 5],
          multiplier: ([1, 2, 3] as const)[i % 3],
        },
        { level: (i % 10) / 10 },
        rng,
      );
      expect(resultScore(r)).toBeGreaterThanOrEqual(0);
      expect(resultScore(r)).toBeLessThanOrEqual(60);
    }
  });
});

describe("planTarget", () => {
  const s = { level: 0.8 };
  it("starts the finish when it fits into the darts left", () => {
    expect(planTarget(40, 3, "Double", s)).toEqual({ zone: 20, multiplier: 2 });
    expect(planTarget(170, 3, "Double", s)).toEqual({
      zone: 20,
      multiplier: 3,
    });
  });
  it("does not start a 3-dart finish with one dart left", () => {
    expect(planTarget(170, 1, "Double", s).zone).toBe(20);
    expect(planTarget(170, 1, "Double", s).multiplier).toBe(3);
  });
  it("sets up a double from an awkward score", () => {
    const t = planTarget(45, 1, "Double", s);
    expect(t).toEqual({ zone: 5, multiplier: 1 });
  });
  it("never aims at an impossible 1", () => {
    for (let n = 2; n <= 60; n++) {
      const t = planTarget(n, 3, "Double", s);
      expect(t.zone).toBeGreaterThanOrEqual(1);
    }
  });
  it("beginners avoid the triple", () => {
    expect(planTarget(301, 3, "Double", { level: 0.1 }).multiplier).toBe(1);
  });
  it("parses tokens", () => {
    expect(parseToken("T19")).toEqual({ zone: 19, multiplier: 3 });
    expect(parseToken("BULL")).toEqual({ zone: 50, multiplier: 1 });
    expect(parseToken("x")).toBeUndefined();
  });
});

describe("Lukas", () => {
  const lukas = BOTS.find((b) => b.name === "Lukas");
  it("exists, prefers the 19 and has a portrait", () => {
    expect(lukas?.favoriteZone).toBe(19);
    expect(lukas?.portrait).toBe("/bots/lukas.svg");
  });
  it("aims at the 19 when scoring, 20 stays default for others", () => {
    expect(planTarget(301, 3, "Double", { level: 0.8 }, 19)).toEqual({
      zone: 19,
      multiplier: 3,
    });
    expect(planTarget(301, 3, "Double", { level: 0.1 }, 19)).toEqual({
      zone: 19,
      multiplier: 1,
    });
    expect(planTarget(301, 3, "Double", { level: 0.8 }).zone).toBe(20);
  });
  it("still finishes on the correct double", () => {
    expect(planTarget(32, 3, "Double", { level: 0.4 }, 19)).toEqual({
      zone: 16,
      multiplier: 2,
    });
  });
  it("is friendly: reacts to a loss and mentions beer", () => {
    expect(lukas?.lines.playerWinsMatch?.length).toBeGreaterThan(0);
    expect(
      Object.values(lukas?.lines ?? {})
        .flat()
        .some((l) => /Bier|Prost/.test(l)),
    ).toBe(true);
  });
});

describe("commentary", () => {
  const bot = BOTS[0];
  it("greets by history", () => {
    expect(greet(bot, { played: 0, botWins: 0, playerWins: 0 }, seq(0))).toBe(
      bot.lines.firstMeeting?.[0],
    );
    expect(greet(bot, { played: 2, botWins: 2, playerWins: 0 }, seq(0))).toBe(
      bot.lines.rematchAfterBotWin?.[0],
    );
    expect(greet(bot, { played: 2, botWins: 0, playerWins: 2 }, seq(0))).toBe(
      bot.lines.rematchAfterPlayerWin?.[0],
    );
  });
  it("is silent for events a bot has no lines for", () => {
    expect(
      say(
        BOTS.find((b) => b.id === "bot-ironhand")!,
        "playerBust",
      ),
    ).toBeUndefined();
  });
  it("has a safe pick for rng = 1", () => {
    expect(say(bot, "greeting", () => 1)).toBeDefined();
  });
  it("makes no style comment from too little data", () => {
    expect(
      commentOnStyle({
        average: 90,
        twentyShare: 0.9,
        missShare: 0.5,
        dartsThrown: 6,
      }),
    ).toBeUndefined();
  });
  it("detects styles", () => {
    expect(
      commentOnStyle({
        average: 40,
        twentyShare: 0.1,
        missShare: 0.3,
        dartsThrown: 30,
      }),
    ).toBe("styleManyMisses");
    expect(
      commentOnStyle({
        average: 65,
        twentyShare: 0.1,
        missShare: 0.05,
        dartsThrown: 30,
      }),
    ).toBe("styleStrong");
  });
  it("every bot has unique id, skill in range and greeting or first-meeting line", () => {
    expect(new Set(BOTS.map((b) => b.id)).size).toBe(BOTS.length);
    for (const b of BOTS) {
      expect(b.skill.level).toBeGreaterThan(0);
      expect(b.skill.level).toBeLessThanOrEqual(1.5);
      expect(b.lines.greeting ?? b.lines.firstMeeting).toBeDefined();
    }
  });
});
