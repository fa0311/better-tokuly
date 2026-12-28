import { describe, expect, it } from "vitest";
import { dayRange, formatDay, parseDay, shiftDay } from "./dates";

describe("days", () => {
  it("parses real dates only", () => {
    expect(formatDay(parseDay("2026-11-22")!)).toBe("2026-11-22");
    expect(parseDay("2026-02-30")).toBeNull();
    expect(parseDay("2026-13-01")).toBeNull();
    expect(parseDay("yesterday")).toBeNull();
  });

  it("steps across months and years", () => {
    expect(shiftDay("2026-11-30", 1)).toBe("2026-12-01");
    expect(shiftDay("2027-01-01", -1)).toBe("2026-12-31");
    expect(shiftDay("2028-02-28", 1)).toBe("2028-02-29");
  });

  it("spans a day from midnight to midnight in the account's time zone", () => {
    const range = dayRange("2026-11-22", "Asia/Tokyo")!;
    expect(range.from.toISOString()).toBe("2026-11-21T15:00:00.000Z");
    expect(range.to.toISOString()).toBe("2026-11-22T15:00:00.000Z");
    expect(dayRange("2026-11-22", "UTC")?.from.toISOString()).toBe("2026-11-22T00:00:00.000Z");
    // A day a daylight-saving jump shortens is still one calendar day.
    const short = dayRange("2026-03-08", "America/New_York")!;
    expect((short.to.getTime() - short.from.getTime()) / 3_600_000).toBe(23);
    expect(dayRange("nope", "Asia/Tokyo")).toBeNull();
  });
});
