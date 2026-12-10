import { describe, expect, it } from "vitest";
import { daysAgo, uniqueById } from "./lists";

describe("daysAgo", () => {
  it("counts calendar days, not 24-hour spans", () => {
    const now = new Date(2026, 10, 22, 0, 30);
    expect(daysAgo(new Date(2026, 10, 22, 0, 5), now)).toBe(0);
    expect(daysAgo(new Date(2026, 10, 21, 23, 55), now)).toBe(1);
  });
});

describe("uniqueById", () => {
  it("keeps the first of each ID, in order", () => {
    expect(uniqueById([{ id: "a" }, { id: "b" }, { id: "a" }])).toEqual([{ id: "a" }, { id: "b" }]);
  });
});
