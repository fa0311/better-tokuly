import { describe, expect, it, vi } from "vitest";
import {
  attentionHeld,
  coverScreen,
  holdAttention,
  isLookedAt,
  screenCovered,
  watchCover,
} from "./index";

describe("a page is looked at", () => {
  const now = { appInUse: true, inFront: true, covered: false };

  it("while the app is used, the page is in front and nothing covers it", () => {
    expect(isLookedAt(now)).toBe(true);
    expect(isLookedAt({ ...now, appInUse: false })).toBe(false);
    expect(isLookedAt({ ...now, inFront: false })).toBe(false);
    expect(isLookedAt({ ...now, covered: true })).toBe(false);
  });

  it("again once the last of what covers it is gone", () => {
    const told = vi.fn();
    const stop = watchCover(told);
    const viewer = coverScreen();
    const camera = coverScreen();
    viewer();
    viewer();
    expect(screenCovered()).toBe(true);
    camera();
    expect(screenCovered()).toBe(false);
    expect(told).toHaveBeenCalledTimes(2);
    stop();
    coverScreen()();
    expect(told).toHaveBeenCalledTimes(2);
  });

  it("with a sheet over it: that holds the attention, and covers nothing", () => {
    const release = holdAttention();
    expect(attentionHeld()).toBe(true);
    expect(screenCovered()).toBe(false);
    release();
  });
});
