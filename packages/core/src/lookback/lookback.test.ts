import { create } from "@bufbuild/protobuf";
import { feed, geo, moments, notes, plans } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  isCurrentRecap,
  lookbackHref,
  parseLookback,
  parseRecap,
  pastDays,
  pastPicture,
  recapHref,
  recapOf,
  recapParam,
  recapPeriod,
  recapRange,
  shiftRecap,
} from ".";

describe("the address of ふりかえり", () => {
  it("reads what it writes, and nothing it does not know", () => {
    expect(parseLookback({ kind: "visit", month: "2026-10", nights: "1" })).toEqual({
      kind: "visit",
      month: "2026-10",
      nights: true,
    });
    expect(parseLookback({ kind: "dream", month: "2026-13", nights: "1" })).toEqual({});
    expect(lookbackHref({})).toBe("/lookback");
    expect(lookbackHref({ kind: "visit", month: "2026-10", nights: true })).toBe(
      "/lookback?kind=visit&month=2026-10&nights=1",
    );
  });
});

describe("the days of a month", () => {
  const read = {
    stories: [
      create(notes.StoryDaySchema, { date: "2026-10-03", storyCount: 2, cover: { url: "s" } }),
    ],
    moments: [create(moments.CalendarDaySchema, { date: "2026-10-03", back: { url: "m" } })],
    outings: [
      create(geo.DaySummarySchema, { date: "2026-10-01", hasMemo: true }),
      create(geo.DaySummarySchema, { date: "2026-10-02", distanceMeters: 900, visitCount: 1 }),
      create(geo.DaySummarySchema, { date: "2026-10-04", newCellCount: 3 }),
    ],
    plans: [
      create(plans.CalendarEntrySchema, {
        date: "2026-10-03",
        kind: plans.CalendarEntryKind.PLAN,
      }),
      // A birthday is on the calendar, and is not something one did.
      create(plans.CalendarEntrySchema, {
        date: "2026-10-05",
        kind: plans.CalendarEntryKind.BIRTHDAY,
      }),
      create(plans.CalendarEntrySchema, {
        date: "2026-10-07",
        endDate: "2026-10-09",
        kind: plans.CalendarEntryKind.PLAN,
      }),
    ],
    log: [create(feed.RecapDaySchema, { date: "2026-10-03", count: 4 })],
  };

  it("are those that hold something, newest first, none to come", () => {
    const days = pastDays("2026-10", "2026-10-08", read);
    expect(days.map((day) => [day.date, day.kinds])).toEqual([
      // A plan of three days, the last of them still to come.
      ["2026-10-08", ["plan"]],
      ["2026-10-07", ["plan"]],
      ["2026-10-04", ["route"]],
      ["2026-10-03", ["story", "moment", "plan", "log"]],
      ["2026-10-02", ["route", "visit"]],
      // Only a memo was written: the day is kept for it.
      ["2026-10-01", []],
    ]);
    expect(pastDays("2026-09", "2026-10-08", read)).toEqual([]);
  });

  it("are those of one kind with it chosen, drawn by its own picture", () => {
    const [day, ...rest] = pastDays("2026-10", "2026-10-08", read, "story");
    expect(rest).toEqual([]);
    expect(day?.date).toBe("2026-10-03");
    expect(pastPicture(day!, "story")?.url).toBe("s");
    expect(pastPicture(day!)?.url).toBe("m");
    expect(pastPicture(day!, "log")).toBeUndefined();
  });
});

describe("the recap of a month or a year", () => {
  const today = "2026-12-29";

  it("reads a month, a year, a chapter, and nothing it does not know", () => {
    expect(parseRecap({ p: "2026-10" })).toEqual({ p: "2026-10" });
    expect(parseRecap({ p: "2026", chapter: "moments" })).toEqual({ p: 2026, chapter: "moments" });
    expect(parseRecap({ p: 2026, chapter: "highlights" })).toEqual({ p: 2026 });
    expect(parseRecap({ p: "2026-13", chapter: "dreams" })).toEqual({});
    // The last days and all of time are the numbers' alone.
    expect(parseRecap({ p: "7d", chapter: "numbers" })).toEqual({ p: "7d", chapter: "numbers" });
    expect(parseRecap({ p: "7d", chapter: "moments" })).toEqual({ chapter: "moments" });
    expect(recapHref({ p: 2026, chapter: "moments" })).toBe("/recap?p=2026&chapter=moments");
    expect(recapHref({})).toBe("/recap");
  });

  it("goes back and forth by its own length, and ends at now", () => {
    expect(recapPeriod(undefined, today)).toEqual({ year: 2026, month: 12 });
    expect(recapPeriod("all", today)).toEqual({ year: 2026, month: 12 });
    expect(shiftRecap({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftRecap({ year: 2026, month: 0 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(isCurrentRecap({ year: 2026, month: 12 }, today)).toBe(true);
    expect(isCurrentRecap({ year: 2026, month: 0 }, today)).toBe(true);
    expect(isCurrentRecap({ year: 2026, month: 11 }, today)).toBe(false);
    expect(recapParam({ year: 2026, month: 12 }, today)).toBeUndefined();
    expect(recapParam({ year: 2026, month: 0 }, today)).toBe(2026);
    expect(recapOf("month", { year: 2025, month: 0 }, today)).toEqual({ year: 2025, month: 12 });
    expect(recapOf("month", { year: 2026, month: 0 }, today)).toEqual({ year: 2026, month: 12 });
  });

  it("counts a period from its first midnight to the next one's, on the person's clock", () => {
    const at = (text: string) => new Date(text);
    expect(recapRange("2026-10", today, "Asia/Tokyo")).toEqual({
      from: at("2026-10-01T00:00:00+09:00"),
      to: at("2026-11-01T00:00:00+09:00"),
    });
    expect(recapRange(2025, today, "Asia/Tokyo")).toEqual({
      from: at("2025-01-01T00:00:00+09:00"),
      to: at("2026-01-01T00:00:00+09:00"),
    });
    expect(recapRange("7d", today, "Asia/Tokyo")).toEqual({
      from: at("2026-12-23T00:00:00+09:00"),
    });
    expect(recapRange("12m", today, "Asia/Tokyo")).toEqual({
      from: at("2026-01-01T00:00:00+09:00"),
    });
    expect(recapRange("all", today, "Asia/Tokyo")).toEqual({});
  });
});
