import { create } from "@bufbuild/protobuf";
import { geo } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newLevels } from "./level-ups";
import { footprintMoments } from "./live";

const i18n = { t: () => "と", language: "ja" } as unknown as I18n;
const progress = (cells: number, region?: string) =>
  create(geo.FootprintProgressSchema, {
    newCells: Array.from({ length: cells }, (_, index) => `${index}`),
    newRegion: region ? { id: region, name: { ja: region, en: `${region} (en)` } } : undefined,
  });

describe("footprintMoments", () => {
  beforeEach(() => void vi.useFakeTimers({ now: 10_000_000 }));
  afterEach(() => void vi.useRealTimers());

  function start() {
    const say = vi.fn();
    const refresh = vi.fn();
    const person = { busy: false };
    const moments = footprintMoments({ i18n, busy: () => person.busy, refresh, say });
    return { moments, say, refresh, person };
  }

  it("tells new cells at once, then what gathered after a while", () => {
    const { moments, say } = start();
    moments.apply(progress(2));
    moments.apply(progress(3));
    vi.advanceTimersByTime(5 * 60_000);
    moments.apply(progress(1));
    expect(say.mock.calls).toEqual([
      ["live.newCells", { count: 2 }],
      ["live.newCells", { count: 4 }],
    ]);
  });

  it("tells regions entered at once in one message", () => {
    const { moments, say } = start();
    moments.apply(progress(1, "日本"));
    moments.apply(progress(1, "東京都"));
    vi.advanceTimersByTime(400);
    expect(say.mock.calls).toEqual([["live.newRegion", { region: "日本と東京都" }]]);
  });

  it("waits while the person types, and tells all of it once they are done", () => {
    const { moments, say, person } = start();
    person.busy = true;
    moments.apply(progress(2));
    moments.apply(progress(3));
    moments.apply(progress(0, "日本"));
    vi.advanceTimersByTime(10_000);
    expect(say).not.toHaveBeenCalled();
    person.busy = false;
    vi.advanceTimersByTime(500);
    expect(say.mock.calls).toEqual(
      expect.arrayContaining([
        ["live.newCells", { count: 5 }],
        ["live.newRegion", { region: "日本" }],
      ]),
    );
    expect(say).toHaveBeenCalledTimes(2);
  });

  it("reads the numbers again once for many cells, and not after it stopped", () => {
    const { moments, refresh, say } = start();
    moments.apply(progress(1));
    moments.apply(progress(1));
    vi.advanceTimersByTime(4000);
    expect(refresh).toHaveBeenCalledTimes(1);
    moments.apply(progress(1, "日本"));
    moments.stop();
    vi.advanceTimersByTime(10_000);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(say.mock.calls).toEqual([["live.newCells", { count: 1 }]]);
  });
});

describe("newLevels", () => {
  const stats = (cells: bigint, percent: number) =>
    create(geo.GetFootprintStatsResponseSchema, {
      totalCellCount: cells,
      regions: [{ region: { id: "r1", name: { ja: "東京都", en: "Tokyo" } }, percent }],
    });

  it("tells each level once, and nothing of those reached before the first look", () => {
    const first = newLevels("u1", stats(20n, 0.01), null, "ja");
    expect(first.lines).toEqual([]);
    const next = newLevels("u1", stats(45n, 0.05), first.seen, "ja");
    expect(next.lines).toEqual([
      { say: "levelUp.explorer", values: { level: 4 } },
      { say: "levelUp.region", values: { region: "東京都", level: 3 } },
    ]);
    expect(newLevels("u1", stats(45n, 0.05), next.seen, "ja").lines).toEqual([]);
  });

  it("keeps no region's ID", () => {
    expect(Object.keys(newLevels("u1", stats(1n, 1), null, "ja").seen.regions)).not.toContain("r1");
  });
});
