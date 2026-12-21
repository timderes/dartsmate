import type { BotSkill } from "./types";

export type Target = { zone: number; multiplier: 1 | 2 | 3 };
export type ThrowResult = { zone: number; multiplier: 1 | 2 | 3 };
export type Rng = () => number;

/** Clockwise board order starting at the top segment. */
const RING = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
];

/** Board radii in mm (standard steel-tip board). */
const R_BULL = 6.35;
const R_OUTER_BULL = 15.9;
const R_TRIPLE_IN = 99;
const R_TRIPLE_OUT = 107;
const R_DOUBLE_IN = 162;
const R_DOUBLE_OUT = 170;

/** Where on the board a player actually aims for a ring. */
const aimRadius = (t: Target): number => {
  if (t.zone === 50) return 0;
  if (t.zone === 25) return (R_BULL + R_OUTER_BULL) / 2;
  if (t.multiplier === 3) return (R_TRIPLE_IN + R_TRIPLE_OUT) / 2;
  if (t.multiplier === 2) return (R_DOUBLE_IN + R_DOUBLE_OUT) / 2;
  // Singles: the broad outer field is safer than the thin inner one.
  return 135;
};

/** Standard deviation of the scatter in mm; shrinks with skill. */
export const spreadOf = (skill: BotSkill): number => {
  const l = Math.min(1.5, Math.max(0, skill.level));
  return 30 * Math.exp(-1.4 * l);
};

const gauss = (rng: Rng): number =>
  Math.sqrt(-2 * Math.log(1 - rng() * 0.999999)) *
  Math.cos(2 * Math.PI * rng());

/** Maps a point on the board (mm, y up, 20 at the top) to the scoring field. */
export const fieldAt = (x: number, y: number): ThrowResult => {
  const r = Math.hypot(x, y);
  if (r > R_DOUBLE_OUT) return { zone: 0, multiplier: 1 };
  if (r <= R_BULL) return { zone: 50, multiplier: 1 };
  if (r <= R_OUTER_BULL) return { zone: 25, multiplier: 1 };
  // Angle clockwise from the top, each segment is 18° wide and centred on its number.
  const deg = ((Math.atan2(x, y) * 180) / Math.PI + 360 + 9) % 360;
  const zone = RING[Math.floor(deg / 18) % 20];
  if (r >= R_TRIPLE_IN && r <= R_TRIPLE_OUT) return { zone, multiplier: 3 };
  if (r >= R_DOUBLE_IN) return { zone, multiplier: 2 };
  return { zone, multiplier: 1 };
};

/** Centre of the aimed field in board coordinates. */
const aimPoint = (t: Target): { x: number; y: number } => {
  const r = aimRadius(t);
  const i = RING.indexOf(t.zone);
  if (i === -1 || r === 0) return { x: 0, y: 0 };
  const a = (i * 18 * Math.PI) / 180;
  return { x: r * Math.sin(a), y: r * Math.cos(a) };
};

/**
 * Simulates one dart: it lands around the aimed point with a gaussian scatter,
 * so misses end up physically next to the target (T20 → S20, S1, S5, T1, T5).
 */
export const throwDart = (
  target: Target,
  skill: BotSkill,
  rng: Rng = Math.random,
): ThrowResult => {
  const aim = aimPoint(target);
  const s = spreadOf(skill);
  // Darts scatter a bit more vertically than horizontally.
  return fieldAt(aim.x + gauss(rng) * s * 0.9, aim.y + gauss(rng) * s * 1.1);
};

export const resultScore = (r: ThrowResult): number =>
  r.zone === 50 || r.zone === 25 || r.zone === 0
    ? r.zone
    : r.zone * r.multiplier;
