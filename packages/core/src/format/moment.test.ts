import { expect, it } from "vitest";
import { formatMoment } from "./moment";

it("says a moment on the clock of the zone it is given, not of the device", () => {
  const ms = Date.UTC(2026, 10, 23, 12, 0);
  expect(formatMoment(ms, "ja", "Asia/Tokyo")).toBe("11/23(月) 21:00");
  expect(formatMoment(ms, "ja", "Europe/Paris")).toBe("11/23(月) 13:00");
});
