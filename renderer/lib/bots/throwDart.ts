import type { BotSkill } from "./types";

export type Target = { zone: number; multiplier: 1 | 2 | 3 };
export type ThrowResult = { zone: number; multiplier: 1 | 2 | 3 };
export type Rng = () => number;

/** Clockwise board order, used to land in a neighbouring segment. */
const RING = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
];

const clamp = (n: number) => Math.min(0.97, Math.max(0.01, n));

/** Probability of hitting exactly the aimed ring/segment. */
export const hitChance = (target: Target, skill: BotSkill): number => {
  const l = Math.min(1.5, Math.max(0, skill.level));
  if (target.zone === 50) return clamp(0.08 + 0.4 * l);
  if (target.zone === 25) return clamp(0.2 + 0.5 * l);
  if (target.multiplier === 3) return clamp(0.05 + 0.4 * l);
  if (target.multiplier === 2) return clamp(0.12 + 0.43 * l);
  return clamp(0.55 + 0.4 * l);
};

const neighbour = (zone: number, rng: Rng): number => {
  const i = RING.indexOf(zone);
  if (i === -1) return zone;
  return RING[(i + (rng() < 0.5 ? 1 : RING.length - 1)) % RING.length];
};

/**
 * Simulates one dart. A miss of the aimed spot ends up in the same segment as
 * single, in a neighbouring segment, or (for doubles/bull) off the scoring area.
 */
export const throwDart = (
  target: Target,
  skill: BotSkill,
  rng: Rng = Math.random,
): ThrowResult => {
  if (rng() < hitChance(target, skill)) return target;

  const r = rng();
  if (target.zone === 50) {
    return r < 0.55
      ? { zone: 25, multiplier: 1 }
      : { zone: neighbour(20, rng), multiplier: 1 };
  }
  if (target.zone === 25) {
    return r < 0.5 ? { zone: 50, multiplier: 1 } : { zone: 0, multiplier: 1 };
  }
  if (target.multiplier === 1) {
    return { zone: neighbour(target.zone, rng), multiplier: 1 };
  }
  if (target.multiplier === 3) {
    if (r < 0.6) return { zone: target.zone, multiplier: 1 };
    if (r < 0.9) return { zone: neighbour(target.zone, rng), multiplier: 1 };
    return { zone: neighbour(target.zone, rng), multiplier: 3 };
  }
  // double
  if (r < 0.4) return { zone: target.zone, multiplier: 1 };
  if (r < 0.7) return { zone: 0, multiplier: 1 };
  return { zone: neighbour(target.zone, rng), multiplier: 1 };
};

export const resultScore = (r: ThrowResult): number =>
  r.zone === 50 || r.zone === 25 || r.zone === 0
    ? r.zone
    : r.zone * r.multiplier;
