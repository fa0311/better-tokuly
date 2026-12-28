import { describe, expect, it } from "vitest";
import { keepsUp, type Received } from "./keeps-up";

const looks = (...frames: number[]): Received[] =>
  frames.map((framesDecoded) => ({ framesDecoded }));

describe("a WebRTC picture", () => {
  it("keeps up while pictures arrive, a short hiccup included", () => {
    expect(keepsUp([])).toBe(true);
    expect(keepsUp(looks(0, 30, 60, 90, 120, 150))).toBe(true);
    expect(keepsUp(looks(0, 30, 30, 30, 90, 120, 150, 180))).toBe(true);
  });

  it("does not when it stands still again and again", () => {
    expect(keepsUp(looks(30, 30, 30, 30, 30, 30))).toBe(false);
    expect(keepsUp(looks(0, 0, 9, 9, 9, 20, 20, 20, 31))).toBe(false);
  });
});
