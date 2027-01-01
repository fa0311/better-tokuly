import { describe, expect, it } from "vitest";
import { PIN, pinsNamed, STACK_POINTS } from "./index";

describe("a pin", () => {
  it("says whose it is once streets are told apart", () => {
    expect(pinsNamed(12.9)).toBe(false);
    expect(pinsNamed(13)).toBe(true);
  });

  it("shows most of a face beside another one before the two are a stack", () => {
    expect(STACK_POINTS).toBeGreaterThan(PIN.points * 0.7);
  });
});
