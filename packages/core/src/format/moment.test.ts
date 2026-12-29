import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { formatMoment } from "./moment";

const at = Date.UTC(2026, 10, 23, 12, 0);

beforeEach(() => void vi.useFakeTimers({ now: Date.UTC(2026, 11, 1) }));
afterEach(() => void vi.useRealTimers());

it("says a moment on the clock of the zone it is given, not of the device", () => {
  expect(formatMoment(at, "ja", "Asia/Tokyo")).toBe("11/23(月) 21:00");
  expect(formatMoment(at, "ja", "Europe/Paris")).toBe("11/23(月) 13:00");
});

it("names the year of a moment of another one", () => {
  vi.setSystemTime(Date.UTC(2027, 1, 1));
  expect(formatMoment(at, "ja", "Asia/Tokyo")).toBe("2026/11/23(月) 21:00");
});
