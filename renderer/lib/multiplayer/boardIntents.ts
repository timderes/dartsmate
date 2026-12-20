import type { Intent } from "./protocol";

export type BoardMultiplier = "single" | "double" | "triple";

/**
 * Turns one tap on the dartboard into the intents the host understands. The multiplier
 * buttons are toggles, so we only send the toggles needed to reach the wanted state.
 */
export const boardTapToIntents = (
  current: { double: boolean; triple: boolean },
  zone: number,
  multiplier: BoardMultiplier,
): Intent[] => {
  const intents: Intent[] = [];
  // Bulls and misses have no multiplier.
  const wanted = zone === 0 || zone >= 25 ? "single" : multiplier;
  if (wanted === "single") {
    if (current.double) intents.push({ kind: "multiplier", which: "double" });
    if (current.triple) intents.push({ kind: "multiplier", which: "triple" });
  } else if (!current[wanted]) {
    intents.push({ kind: "multiplier", which: wanted });
  }
  intents.push({ kind: "throw", zone });
  return intents;
};
