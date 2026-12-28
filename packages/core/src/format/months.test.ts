import { describe, expect, it } from "vitest";
import { addMonths, monthGrid, monthOf, yearAndMonth } from "./months";

describe("months", () => {
  it("moves across year ends", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-05", -17)).toBe("2024-12");
    expect(monthOf("2026-11-22")).toBe("2026-11");
    expect(yearAndMonth("2026-11")).toEqual({ year: 2026, month: 11 });
  });
});

describe("monthGrid", () => {
  it("lays every month out in six full weeks starting on Sunday", () => {
    // November 2026 starts on a Sunday; February 2026 would fit in four weeks; August 2026 needs six.
    for (const month of ["2026-11", "2026-02", "2026-08", "2026-12"]) {
      const weeks = monthGrid(month);
      expect(weeks).toHaveLength(6);
      expect(weeks.every((week) => week.length === 7)).toBe(true);
      expect(new Date(`${weeks[0]![0]}T00:00:00`).getDay()).toBe(0);
      expect(weeks[0]).toContain(`${month}-01`);
      expect(new Set(weeks.flat()).size).toBe(42);
    }
    expect(monthGrid("2026-11")[5]![6]).toBe("2026-12-12");
  });

  it("includes the days of the previous month that share the first week", () => {
    expect(monthGrid("2026-12")[0]![0]).toBe("2026-11-29");
    expect(monthGrid("2026-12").flat()).toContain("2026-12-31");
  });
});
