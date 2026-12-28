import { create } from "@bufbuild/protobuf";
import { feed, geo, moments, notes, plans } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { lookbackHref, parseLookback, pastDays, pastPicture } from ".";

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
