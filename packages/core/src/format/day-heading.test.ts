import { describe, expect, it } from "vitest";
import { dayHeading } from "./index";

describe("dayHeading", () => {
  const words = { today: "今日", yesterday: "昨日" };
  const now = new Date(2026, 0, 1, 9);

  it("names today and yesterday, across a year's end too", () => {
    expect(dayHeading(new Date(2026, 0, 1, 0, 5), "ja", words, now)).toBe("今日");
    expect(dayHeading(new Date(2025, 11, 31, 23), "ja", words, now)).toBe("昨日");
  });

  it("adds the year to a day of another year", () => {
    expect(dayHeading(new Date(2025, 10, 20), "ja", words, now)).toContain("2025");
    expect(dayHeading(new Date(2026, 0, 1), "ja", words, new Date(2026, 0, 5))).not.toContain(
      "2026",
    );
  });
});
