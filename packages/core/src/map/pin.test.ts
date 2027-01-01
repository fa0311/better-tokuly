import { describe, expect, it } from "vitest";
import { PIN, pinStacks, pinsNamed } from "./index";

describe("a pin", () => {
  it("says whose it is once streets are told apart", () => {
    expect(pinsNamed(12.9)).toBe(false);
    expect(pinsNamed(13)).toBe(true);
  });

  it("is a stack with another one only while their faces would lie on each other", () => {
    // Side by side on the equator, `points` apart on screen.
    const stacks = (points: number) =>
      pinStacks(
        [
          { id: "a", lat: 0, lng: 0 },
          { id: "b", lat: 0, lng: (points * 360) / (512 * 2 ** 15) },
        ],
        15,
      ).length;
    expect(stacks(PIN.points - 1)).toBe(1);
    expect(stacks(PIN.points + 1)).toBe(0);
  });
});
