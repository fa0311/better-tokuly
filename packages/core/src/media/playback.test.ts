import { describe, expect, it } from "vitest";
import { largestRendition, startBandwidth } from "./playback";

describe("the start of a video", () => {
  it("goes by what videos measured, and on mobile data by less where the platform says so", () => {
    expect(startBandwidth({ measuredBps: 20_000_000 })).toBe(16_000_000);
    // What Chrome reports on a fast line before it has loaded much.
    const reported = { measuredBps: 20_000_000, downlinkMbps: 1.45 };
    expect(startBandwidth(reported)).toBe(16_000_000);
    expect(startBandwidth({ ...reported, cellular: true })).toBe(1_160_000);
    expect(startBandwidth({ measuredBps: 1_000_000, downlinkMbps: 9 })).toBe(800_000);
    expect(startBandwidth({ downlinkMbps: 5 })).toBe(4_000_000);
  });

  it("does not take the browser's highest answer for a measurement", () => {
    expect(startBandwidth({ downlinkMbps: 10 })).toBe(startBandwidth({}));
  });

  it("starts lower on mobile data, and lower still when data is to be saved", () => {
    const home = startBandwidth({});
    const mobile = startBandwidth({ cellular: true });
    const saving = startBandwidth({ saving: true, measuredBps: 50_000_000 });
    expect(home).toBeGreaterThan(mobile);
    expect(mobile).toBeGreaterThan(saving);
  });
});

describe("the largest rendition worth loading", () => {
  const landscape = { width: 3840, height: 2160 };
  const phone = { width: 1320, height: 2868 };

  it("covers the box the video is fitted into", () => {
    // 4K across a phone held upright is 743 pixels tall: 1080p covers it.
    expect(largestRendition(landscape, phone, {})).toEqual({ width: 1922, height: 1082 });
    // Turned, it is 1320 tall.
    expect(largestRendition(landscape, { width: 2868, height: 1320 }, {})?.height).toBe(1442);
    expect(largestRendition({ width: 1080, height: 1920 }, phone, {})?.width).toBe(1442);
    expect(largestRendition(landscape, { width: 320, height: 180 }, {})?.height).toBe(242);
  });

  it("stops at 1080p on mobile data and at 480p when saving", () => {
    const turned = { width: 2868, height: 1320 };
    expect(largestRendition(landscape, turned, { cellular: true })?.height).toBe(1082);
    expect(largestRendition(landscape, turned, { saving: true })?.height).toBe(482);
  });

  it("sets no limit while a size is unknown", () => {
    expect(largestRendition({ width: 0, height: 0 }, phone, {})).toBeUndefined();
    expect(largestRendition(landscape, { width: 0, height: 0 }, {})).toBeUndefined();
  });
});
