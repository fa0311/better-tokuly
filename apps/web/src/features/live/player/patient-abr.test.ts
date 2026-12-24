import type Hls from "hls.js";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { patientAbr } from "./patient-abr";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

/** Stands in for the controller of hls.js: says whether it watches what loads. */
class Stock {
  watching = false;
  onFragLoading(_event: unknown, _data: unknown) {
    this.watching = true;
  }
  clearTimer() {
    this.watching = false;
  }
}
const player = { DefaultConfig: { abrController: Stock } } as unknown as Pick<
  typeof Hls,
  "DefaultConfig"
>;
const controller = () => new (patientAbr(player) as unknown as new () => Stock)();
const part = () => ({ duration: 0.2, stats: { loading: { first: 0 } } });

test("a part the server holds back is not watched until it has been arriving for a while", () => {
  const abr = controller();
  const held = part();
  abr.onFragLoading("", { part: held });
  vi.advanceTimersByTime(3000);
  expect(abr.watching).toBe(false);
  held.stats.loading.first = performance.now();
  vi.advanceTimersByTime(50);
  expect(abr.watching).toBe(false);
  vi.advanceTimersByTime(100);
  expect(abr.watching).toBe(true);
});

test("a part that has loaded is no longer waited for", () => {
  const abr = controller();
  const loaded = part();
  loaded.stats.loading.first = 1;
  abr.onFragLoading("", { part: loaded });
  abr.clearTimer();
  vi.advanceTimersByTime(1000);
  expect(abr.watching).toBe(false);
});

test("a whole segment is watched from the start", () => {
  const abr = controller();
  abr.onFragLoading("", { part: null });
  expect(abr.watching).toBe(true);
});
