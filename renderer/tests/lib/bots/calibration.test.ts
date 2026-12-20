import { describe, expect, it } from "vitest";
import { BOTS, difficultyOf } from "@/lib/bots/bots";
import { simulateBot } from "./simulate";

describe("bot calibration", () => {
  for (const bot of BOTS) {
    it(`${bot.name} plays close to its rating of ${bot.rating}`, () => {
      const { average, finished } = simulateBot(bot, 200, 7);
      expect(finished).toBe(true);
      expect(Math.abs(average - bot.rating)).toBeLessThan(6);
    });
  }

  it("stronger rating means stronger play", () => {
    const sorted = [...BOTS].sort((a, b) => a.rating - b.rating);
    const avgs = sorted.map((b) => simulateBot(b, 200, 11).average);
    for (let i = 1; i < avgs.length; i++)
      expect(avgs[i]).toBeGreaterThan(avgs[i - 1]);
  });

  it("Lukas clearly favours the 19 and its neighbours", () => {
    const lukas = BOTS.find((b) => b.id === "bot-lukas")!;
    const { share } = simulateBot(lukas, 200, 3);
    expect(share([19])).toBeGreaterThan(0.25);
    expect(share([19])).toBeGreaterThan(share([20]) * 2);
    expect(share([19, 3, 7])).toBeGreaterThan(0.4);
  });

  it("a bot without a favourite does not drift to the 19", () => {
    const tomasz = BOTS.find((b) => b.id === "bot-tomasz")!;
    const { share } = simulateBot(tomasz, 200, 3);
    expect(share([19])).toBeLessThan(0.12);
  });

  it("difficulty follows the rating", () => {
    expect(difficultyOf(30)).toBe("easy");
    expect(difficultyOf(45)).toBe("light");
    expect(difficultyOf(50)).toBe("medium");
    expect(difficultyOf(75)).toBe("hard");
  });
});
