import { describe, expect, it } from "vitest";
import { dayBucket, minutesToTime, timeToMinutes } from "./when";

describe("notification times", () => {
  // Built from local-time parts, so the buckets hold in any time zone.
  const now = new Date(2026, 10, 22, 15, 0).getTime();
  const at = (day: number, hour: number) => new Date(2026, 10, day, hour, 0).getTime();

  it("sorts entries into today, yesterday, this week and earlier by the calendar", () => {
    expect(dayBucket(at(22, 0), now)).toBe("today");
    expect(dayBucket(at(21, 23), now)).toBe("yesterday");
    expect(dayBucket(at(21, 0), now)).toBe("yesterday");
    expect(dayBucket(at(20, 23), now)).toBe("week");
    expect(dayBucket(at(16, 0), now)).toBe("week");
    expect(dayBucket(at(15, 23), now)).toBe("earlier");
  });

  it("converts between minutes after midnight and a time input's value", () => {
    expect(minutesToTime(0)).toBe("00:00");
    expect(minutesToTime(1320)).toBe("22:00");
    expect(minutesToTime(425)).toBe("07:05");
    expect(timeToMinutes("22:00")).toBe(1320);
    expect(timeToMinutes("07:05:30")).toBe(425);
    expect(timeToMinutes("")).toBeNull();
    expect(timeToMinutes("24:00")).toBeNull();
  });
});
