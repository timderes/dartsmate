import { DEFAULT_CHECKOUTS } from "@/utils/match/checkouts/default";
import type { BotSkill } from "./types";
import type { Target } from "./throwDart";

export const parseToken = (token: string): Target | undefined => {
  if (token === "BULL") return { zone: 50, multiplier: 1 };
  const m = /^([SDT])(\d{1,2})$/.exec(token);
  if (!m) return undefined;
  return {
    zone: Number(m[2]),
    multiplier: m[1] === "T" ? 3 : m[1] === "D" ? 2 : 1,
  };
};

/**
 * Chooses where the bot aims with the next dart.
 * Uses the default double-out table when a finish fits into the remaining darts.
 */
export const planTarget = (
  scoreLeft: number,
  dartsLeft: number,
  checkout: string,
  skill: BotSkill,
  favoriteZone = 20,
): Target => {
  if (checkout === "Double") {
    const route = DEFAULT_CHECKOUTS[scoreLeft];
    // A player with a favourite number prefers a route that starts on it.
    if (favoriteZone !== 20 && dartsLeft >= 2 && scoreLeft > 60) {
      const rest = DEFAULT_CHECKOUTS[scoreLeft - 3 * favoriteZone];
      if (rest && rest.length <= dartsLeft - 1)
        return { zone: favoriteZone, multiplier: 3 };
    }
    if (route && route.length <= dartsLeft) {
      const t = parseToken(route[0] ?? "");
      if (t) return t;
    }
    // Odd or awkward remainder: leave a double with a single dart.
    if (scoreLeft <= 60 && scoreLeft > 40) {
      const t = parseToken(`S${scoreLeft - 40}`);
      if (t && t.zone >= 1 && t.zone <= 20) return t;
    }
    if (scoreLeft <= 40 && scoreLeft % 2 === 1)
      return { zone: 1, multiplier: 1 };
  } else if (scoreLeft <= 20) {
    return { zone: scoreLeft, multiplier: 1 };
  }
  // Weak players do not gamble on the triple.
  return skill.level < 0.25 && !skill.overconfident
    ? { zone: favoriteZone, multiplier: 1 }
    : { zone: favoriteZone, multiplier: 3 };
};
