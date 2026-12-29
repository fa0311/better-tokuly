import { describe, expect, it } from "vitest";
import { formatDate, formatNearDate } from "./index";

const at = Date.UTC(2026, 11, 26, 15, 30);

describe("formatDate", () => {
  it("writes a moment on the clock of the zone it is given", () => {
    expect(formatDate("ja", at, "dateTime", "UTC")).toBe("2026/12/26 15:30");
    expect(formatDate("ja", at, "dateTime", "Asia/Tokyo")).toBe("2026/12/27 0:30");
    expect(formatDate("en", at, "dayWeekdayTime", "UTC")).toBe("Sat, Dec 26, 03:30 PM");
  });

  it("keeps the languages, the shapes and the zones apart", () => {
    expect(formatDate("ja", at, "dayLongWeekday", "UTC")).toBe("12月26日(土)");
    expect(formatDate("en", at, "dayLongWeekday", "UTC")).toBe("Sat, December 26");
    expect(formatDate("ja", at, "time", "UTC")).toBe("15:30");
  });

  it("writes a long date with the month's name", () => {
    expect(formatDate("ja", at, "dateLong", "UTC")).toBe("2026年12月26日");
    expect(formatDate("en", at, "dateTimeLong", "UTC")).toBe("December 26, 2026 at 3:30 PM");
  });

  it("has no text for a moment that is not there or is no date", () => {
    expect(formatDate("ja", undefined, "date")).toBeUndefined();
    expect(formatDate("ja", new Date("soon"), "date")).toBeUndefined();
  });
});

describe("formatNearDate", () => {
  it("names the year only when it is another one, on the zone's calendar", () => {
    const near = (now: number, zone: string) => formatNearDate("ja", at, "day", { now, zone });
    expect(near(Date.UTC(2026, 11, 31, 20), "UTC")).toBe("12月26日");
    expect(near(Date.UTC(2026, 11, 31, 20), "Asia/Tokyo")).toBe("2026年12月27日");
    expect(
      formatNearDate("ja", at, "dayLongWeekday", { now: Date.UTC(2027, 1, 1), zone: "UTC" }),
    ).toBe("2026年12月26日(土)");
    expect(
      formatNearDate("ja", at, "dayWeekdayTime", { now: Date.UTC(2027, 1, 1), zone: "UTC" }),
    ).toBe("2026年12月26日(土) 15:30");
  });
});
