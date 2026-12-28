import { expect, test } from "vitest";
import { spreadDays } from "./spread";

const days = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    date: `2026-03-${String(index + 1).padStart(2, "0")}`,
  }));

test("a month with few days shows them all, in date order", () => {
  expect(spreadDays([...days(3)].reverse(), 4).map((day) => day.date)).toEqual([
    "2026-03-01",
    "2026-03-02",
    "2026-03-03",
  ]);
});

test("a full month shows four days spread from its first to its last", () => {
  expect(spreadDays(days(31), 4).map((day) => day.date)).toEqual([
    "2026-03-01",
    "2026-03-11",
    "2026-03-21",
    "2026-03-31",
  ]);
});
