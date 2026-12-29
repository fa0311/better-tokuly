import { describe, expect, it } from "vitest";
import { formatClock, formatDate, formatMinute, formatNearDate, writes24Hours } from "./index";

const at = Date.UTC(2026, 11, 26, 15, 30);

describe("formatDate", () => {
  it("writes a moment on the clock of the zone it is given", () => {
    expect(formatDate("ja", at, "dateTime", "UTC")).toBe("2026/12/26 15:30");
    expect(formatDate("ja", at, "dateTime", "Asia/Tokyo")).toBe("2026/12/27 0:30");
    expect(formatDate("en", at, "dayWeekdayTime", "UTC")).toBe("Sat, Dec 26, 3:30 PM");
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

describe("a time of day", () => {
  it("never pads its hour, in either language", () => {
    const early = Date.UTC(2026, 11, 26, 9, 5);
    expect(formatDate("en", early, "time", "UTC")).toBe("9:05 AM");
    expect(formatDate("ja", early, "time", "UTC")).toBe("9:05");
    expect(formatDate("en", early, "dayTime", "UTC")).toBe("Dec 26, 9:05 AM");
    expect(formatDate("en", early, "hour", "UTC")).toBe("9 AM");
    expect(formatDate("ja", early, "hour", "UTC")).toBe("9時");
  });

  it("says whether a language counts 24 hours", () => {
    expect([writes24Hours("ja"), writes24Hours("en")]).toEqual([true, false]);
  });

  it("reads the same from minutes after midnight and from a form's field", () => {
    expect([formatMinute("en", 0), formatMinute("en", 780)]).toEqual(["12:00 AM", "1:00 PM"]);
    expect([formatMinute("ja", 0), formatMinute("ja", 520)]).toEqual(["0:00", "8:40"]);
    expect([formatClock("en", "18:05"), formatClock("ja", "08:05")]).toEqual(["6:05 PM", "8:05"]);
    expect([formatClock("en", ""), formatClock("en", "late")]).toEqual(["", "late"]);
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
