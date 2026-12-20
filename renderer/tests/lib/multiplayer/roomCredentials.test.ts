import { describe, expect, it } from "vitest";
import {
  generateRoomCode,
  generateRoomPassword,
  isValidRoomCode,
  isValidRoomPassword,
} from "@/lib/multiplayer/roomCredentials";

describe("room credentials", () => {
  it("generates valid 6-digit codes, including leading zeros", () => {
    for (let i = 0; i < 200; i++)
      expect(isValidRoomCode(generateRoomCode())).toBe(true);
  });

  it("generates passwords without look-alike characters", () => {
    for (let i = 0; i < 200; i++) {
      const pw = generateRoomPassword();
      expect(isValidRoomPassword(pw)).toBe(true);
      expect(pw).not.toMatch(/[0OIl1]/);
    }
  });

  it("does not repeat", () => {
    expect(new Set(Array.from({ length: 50 }, generateRoomPassword)).size).toBe(
      50,
    );
  });

  it("rejects malformed input", () => {
    expect(isValidRoomCode("12345")).toBe(false);
    expect(isValidRoomCode("12a456")).toBe(false);
    expect(isValidRoomPassword("short")).toBe(false);
  });
});
