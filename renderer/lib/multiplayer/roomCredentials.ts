const PASSWORD_ALPHABET =
  "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const PASSWORD_LENGTH = 10;

/** Uniform random integer below `max`, using rejection sampling to avoid modulo bias. */
const randomBelow = (max: number): number => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
};

/** 6-digit room code. Easy to say aloud; guessing it is not enough to join (see password). */
export const generateRoomCode = (): string =>
  String(randomBelow(1_000_000)).padStart(6, "0");

/** Random password without look-alike characters (no 0/O, 1/l/I). */
export const generateRoomPassword = (): string =>
  Array.from(
    { length: PASSWORD_LENGTH },
    () => PASSWORD_ALPHABET[randomBelow(PASSWORD_ALPHABET.length)],
  ).join("");

export const isValidRoomCode = (value: string): boolean =>
  /^\d{6}$/.test(value);
export const isValidRoomPassword = (value: string): boolean =>
  value.length >= 8 && value.length <= 64;
