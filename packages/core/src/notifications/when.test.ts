import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, notify } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { NONE_WAITING, withWaiting } from "../arrivals";
import { dayBucket, daysOf, minutesToTime, timeToMinutes } from "./when";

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

  it("keeps one that came again under the day it stood in until it goes on top", () => {
    const entry = (id: string, atMs: number) =>
      create(notify.NotificationSchema, { id, occurredAt: timestampFromMs(atMs) });
    const [today, old, older] = [
      entry("a", at(22, 9)),
      entry("b", at(21, 9)),
      entry("c", at(21, 8)),
    ];
    const again = entry("c", at(22, 14));
    const days = (...from: Parameters<typeof daysOf>) =>
      daysOf(...from).map(({ bucket, entries }) => [bucket, ...entries.map(({ id }) => id)]);
    const waiting = withWaiting(NONE_WAITING, "c", "", [today, old, older]);
    expect(days([today, old, again], waiting, now)).toEqual([
      ["today", "a"],
      ["yesterday", "b", "c"],
    ]);
    expect(days([again, today, old], NONE_WAITING, now)).toEqual([
      ["today", "c", "a"],
      ["yesterday", "b"],
    ]);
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
