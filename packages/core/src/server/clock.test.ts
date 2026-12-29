import { afterEach, expect, it, vi } from "vitest";
import { noteFrameTime, noteServerTime, onClockCorrected, serverNow } from "./clock";

afterEach(() => noteServerTime(1, 1));

it("is the device's clock until the server said what time it is", () => {
  expect(serverNow(5000)).toBe(5000);
});

it("follows the server when the device is ahead or behind", () => {
  noteServerTime(1_000_000, 1_600_000); // the device is ten minutes ahead
  expect(serverNow(1_660_000)).toBe(1_060_000);
  noteServerTime(2_000_000, 1_000_000); // the device is behind
  expect(serverNow(1_000_500)).toBe(2_000_500);
});

it("ignores an answer without a time", () => {
  noteServerTime(3000, 3000);
  noteServerTime(0, 9000);
  noteServerTime(Number.NaN, 9000);
  expect(serverNow(4000)).toBe(4000);
});

it("tells of a clock that is off, not of a slow answer", () => {
  const corrected = vi.fn();
  const off = onClockCorrected(corrected);
  noteServerTime(1_000_000, 1_001_500);
  expect(corrected).not.toHaveBeenCalled();
  noteServerTime(1_000_000, 1_600_000);
  noteServerTime(1_025_000, 1_625_100);
  expect(corrected).toHaveBeenCalledTimes(1);
  off();
  noteServerTime(1_000_000, 1_000_000);
  expect(corrected).toHaveBeenCalledTimes(1);
});

it("takes the time from a welcome and a pong, not from other frames", () => {
  const frame = (of: string) => ({
    body: { case: of, value: { serverTime: { seconds: 5_000n, nanos: 0 } } },
  });
  noteFrameTime(frame("chat"));
  expect(serverNow(1)).toBe(1);
  noteFrameTime(frame("welcome"));
  expect(Math.abs(serverNow() - 5_000_000)).toBeLessThan(1_000);
});
