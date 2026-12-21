import { describe, expect, it } from "vitest";
import {
  PROFILE_INPUT_STEPS,
  getStepFields,
  getStepProgress,
} from "@/lib/profile/profileSteps";

describe("getStepProgress", () => {
  it("maps steps to percent and clamps", () => {
    expect(getStepProgress(0)).toBe(0);
    expect(getStepProgress(1)).toBe(33);
    expect(getStepProgress(PROFILE_INPUT_STEPS)).toBe(100);
    expect(getStepProgress(99)).toBe(100);
    expect(getStepProgress(-4)).toBe(0);
  });
});

describe("getStepFields", () => {
  it("only the first step has required fields", () => {
    expect(getStepFields(0)).toContain("username");
    expect(getStepFields(1)).toEqual([]);
    expect(getStepFields(7)).toEqual([]);
  });
});
