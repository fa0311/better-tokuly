import { expect, it } from "vitest";
import { reportDay, spanDays, spanStart } from "./index";

it("starts a span so that today is its last day, and twelve months on a first", () => {
  expect(spanStart("7d", "2026-03-03")).toBe("2026-02-25");
  expect(spanStart("30d", "2026-03-03")).toBe("2026-02-02");
  expect(spanStart("90d", "2026-12-29")).toBe("2026-10-01");
  expect(spanStart("12m", "2026-03-03")).toBe("2025-04-01");
  expect(spanStart("12m", "2026-12-29")).toBe("2026-01-01");
});

it("asks for a report up to the account's today, and names its days the same on any clock", () => {
  expect(spanDays("7d", "2026-03-03")).toEqual({ startDate: "2026-02-25", endDate: "2026-03-03" });
  expect(reportDay("2026-12-26", "en")).toEqual({ label: "12/26", longLabel: "Sat, December 26" });
});
