import { create, fromDate, plans } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { colors } from "../tokens";
import {
  CALENDAR_KINDS,
  calendarKindOf,
  dotsOfDay,
  entriesByDay,
  entriesOfKinds,
  entryTimes,
  entryTitle,
  toggleKind,
} from "./calendar";

const entry = (init: Parameters<typeof create<typeof plans.CalendarEntrySchema>>[1]) =>
  create(plans.CalendarEntrySchema, init);

describe("the calendar", () => {
  it("names an entry by its title, else by the server's description", () => {
    expect(entryTitle(entry({ title: "文化祭" }), "ja")).toBe("文化祭");
    const birthday = entry({ label: { ja: "あおいの誕生日", en: "Aoi's birthday" } });
    expect([entryTitle(birthday, "ja"), entryTitle(birthday, "en")]).toEqual([
      "あおいの誕生日",
      "Aoi's birthday",
    ]);
  });

  it("draws each kind in its own way, and anything unknown as a plan", () => {
    expect(calendarKindOf(entry({ kind: plans.CalendarEntryKind.BIRTHDAY }))).toMatchObject({
      key: "birthday",
      emoji: "🎂",
    });
    expect(calendarKindOf(entry({ kind: 99 as plans.CalendarEntryKind })).key).toBe("plan");
  });

  it("groups a month by day, keeping each day's order", () => {
    const byDay = entriesByDay(
      [
        entry({ date: "2026-12-05", title: "a" }),
        entry({ date: "2026-12-24", title: "b" }),
        entry({ date: "2026-12-05", title: "c" }),
      ],
      "2026-12",
    );
    expect(byDay.get("2026-12-05")?.map((item) => item.title)).toEqual(["a", "c"]);
    expect(byDay.get("2026-12-06")).toBeUndefined();
  });

  it("puts an exam on each of its days, in the month before and the one after", () => {
    const exam = entry({ date: "2026-12-30", endDate: "2027-01-02", title: "期末" });
    expect([...entriesByDay([exam], "2026-12").keys()]).toEqual(["2026-12-30", "2026-12-31"]);
    expect([...entriesByDay([exam], "2027-01").keys()]).toEqual(["2027-01-01", "2027-01-02"]);
  });

  it("says when a trip starts on its first day, and until when it goes on, on each", () => {
    const trip = entry({
      date: "2026-12-25",
      endDate: "2026-12-26",
      startAt: fromDate(new Date("2026-12-25T01:00:00Z")),
    });
    expect(entryTimes(trip, "2026-12-25")).toEqual({
      start: new Date("2026-12-25T01:00:00Z"),
      until: "2026-12-26",
    });
    expect(entryTimes(trip, "2026-12-26")).toEqual({ start: undefined, until: "2026-12-26" });
    expect(entryTimes(entry({ date: "2026-12-25" }), "2026-12-25")).toEqual({});
  });

  it("has one dot for each kind of a day, three at most", () => {
    const { PLAN, EXAM, ROOM, STREAM } = plans.CalendarEntryKind;
    const dots = [PLAN, PLAN, EXAM, ROOM, STREAM].map((kind) => entry({ kind }));
    expect(dotsOfDay(dots).map((kind) => kind.key)).toEqual(["plan", "exam", "room"]);
  });

  it("has a chip for every kind the server knows, each in a colour of its own", () => {
    const known = Object.values(plans.CalendarEntryKind).filter(
      (kind) => typeof kind === "number" && kind !== plans.CalendarEntryKind.UNSPECIFIED,
    );
    expect(CALENDAR_KINDS).toHaveLength(known.length);
    for (const theme of [colors.light, colors.dark])
      expect(new Set(CALENDAR_KINDS.map((kind) => theme[kind.color])).size).toBe(known.length);
  });

  it("shows the chosen kinds, and all of them while none is chosen", () => {
    const month = [
      entry({ kind: plans.CalendarEntryKind.EXAM, title: "期末" }),
      entry({ kind: plans.CalendarEntryKind.ROOM, title: "ラジオ" }),
      entry({ kind: plans.CalendarEntryKind.PLAN, title: "カラオケ" }),
    ];
    const titles = (chosen: Parameters<typeof entriesOfKinds>[1]) =>
      entriesOfKinds(month, chosen).map((item) => item.title);
    const exams = toggleKind([], "exam");
    expect(titles(exams)).toEqual(["期末"]);
    expect(titles(toggleKind(exams, "room"))).toEqual(["期末", "ラジオ"]);
    expect(titles(toggleKind(exams, "exam"))).toEqual(["期末", "ラジオ", "カラオケ"]);
  });
});
