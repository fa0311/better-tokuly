import { create, fromDate, plans, school } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendMarks, type MarkReads, nextClassStart } from "./marks";
import { pinMarks } from "./pin";

const NOW = Date.UTC(2026, 10, 22, 9, 0, 0);
const MINUTE = 60_000;
const at = (minutes: number) => fromDate(new Date(NOW + minutes * MINUTE));
const aoi = { id: "aoi" };
/** The strings' keys with what they are filled with: which marks, not their words. */
const i18n = {
  language: "ja",
  t: (key: string, { ns, ...values }: Record<string, unknown> = {}) =>
    [ns ? `${ns}:${key}` : key, ...Object.values(values)].join(" "),
} as never;
const of = (reads: Partial<MarkReads>, now = NOW) =>
  friendMarks(i18n, { zone: "Asia/Tokyo", ...reads }, now).aoi ?? [];
const ids = (reads: Partial<MarkReads>, now = NOW) => of(reads, now).map(({ id }) => id);

const studying = (timer: object = {}) =>
  create(school.StudyingFriendSchema, {
    user: aoi,
    subject: { name: "数学" },
    roomId: "r1",
    roomTitle: "ひみつの部屋",
    timer: {
      state: school.TimerState.RUNNING,
      mode: school.StudyMode.STOPWATCH,
      serverTime: at(-5),
      ...timer,
    },
  });
const lesson = (from: number, until: number, name = "英語") => ({
  subject: { name },
  room: "301",
  startsAt: at(from),
  endsAt: at(until),
  endMinute: 870,
});
const timetable = (now: object) =>
  create(school.FriendTimetableSchema, { user: aoi, now: now as never });
const free = (init: object = {}) =>
  create(plans.FreeStatusSchema, {
    user: aoi,
    startsAt: at(-10),
    endsAt: at(60),
    freeNow: true,
    ...init,
  });
const birthday = (nextDate: string) => create(plans.BirthdaySchema, { user: aoi, nextDate });

describe("friendMarks", () => {
  it("has all of a friend in one order, and nobody who has none", () => {
    const reads = {
      birthdays: [birthday("2026-11-22")],
      free: [free()],
      timetables: [timetable({ current: lesson(-20, 30) })],
      studying: [studying()],
    };
    expect(ids(reads)).toEqual(["studying", "class", "free", "birthday"]);
    expect(Object.keys(friendMarks(i18n, { zone: "Asia/Tokyo", ...reads }, NOW))).toEqual(["aoi"]);
  });

  it("names the subject and no room", () => {
    const words = of({
      studying: [studying()],
      timetables: [timetable({ current: lesson(-20, 30) })],
    }).map(({ text }) => text);
    expect(words[0]).toBe("school:study.studying · 数学");
    expect(words[1]).toContain("英語");
    expect(words.join()).not.toMatch(/ひみつの部屋|301/);
  });

  it("tells a break and a pause from studying", () => {
    expect(of({ studying: [studying({ state: school.TimerState.PAUSED })] })[0]).toMatchObject({
      emoji: "☕",
      text: "school:study.resting · 数学",
    });
    const pomodoro = {
      mode: school.StudyMode.POMODORO,
      pomodoro: { workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, rounds: 4 },
      phase: school.TimerPhase.WORK,
      serverTime: at(0),
      phaseEndsAt: at(25),
    };
    const emoji = (minutes: number) =>
      of({ studying: [studying(pomodoro)] }, NOW + minutes * MINUTE)[0]?.emoji;
    expect([emoji(24), emoji(26), emoji(31)]).toEqual(["📖", "☕", "📖"]);
  });

  it("goes from one class to the next as they ring, without another read", () => {
    const timetables = [timetable({ current: lesson(-20, 30), next: lesson(40, 90, "化学") })];
    const during = (minutes: number) => of({ timetables }, NOW + minutes * MINUTE)[0]?.text;
    expect(during(0)).toContain("英語");
    expect(during(35)).toBeUndefined();
    expect(during(40)).toContain("化学");
    expect(during(90)).toBeUndefined();
    expect(nextClassStart(timetables, NOW)).toBe(NOW + 40 * MINUTE);
    expect(nextClassStart(timetables, NOW + 40 * MINUTE)).toBe(0);
    expect(nextClassStart(undefined, NOW)).toBe(0);
  });

  it("has a ひま while it runs, and where its area is", () => {
    expect(ids({ free: [free({ freeNow: false, startsAt: at(5) })] })).toEqual([]);
    expect(ids({ free: [free({ freeNow: false, startsAt: at(5) })] }, NOW + 5 * MINUTE)).toEqual([
      "free",
    ]);
    expect(ids({ free: [free()] }, NOW + 60 * MINUTE)).toEqual([]);
    const area = { lat: 35.66, lng: 139.7 };
    expect(of({ free: [free({ area, areaName: "渋谷あたり" })] })[0]).toMatchObject({
      text: expect.stringContaining("📍渋谷あたり"),
      path: `/map?at=${encodeURIComponent("35.66,139.7")}&name=${encodeURIComponent("渋谷あたり")}`,
    });
    expect(of({ free: [free({ area })] })[0]?.path).toBe("/map?at=35.66%2C139.7");
    expect(of({ free: [free({ areaName: "渋谷あたり" })] })[0]?.path).toBeUndefined();
  });

  it("has a birthday on the day of the account's calendar", () => {
    const birthdays = [birthday("2026-11-23")];
    expect(ids({ birthdays })).toEqual([]);
    // Midnight in Tokyo is 15:00 UTC.
    expect(ids({ birthdays }, Date.UTC(2026, 10, 22, 15))).toEqual(["birthday"]);
    expect(ids({ birthdays }, Date.UTC(2026, 10, 23, 15))).toEqual([]);
  });
});

describe("pinMarks", () => {
  it("are three at most: who studies in class studies", () => {
    const reads = {
      birthdays: [birthday("2026-11-22")],
      free: [free()],
      timetables: [timetable({ current: lesson(-20, 30) })],
    };
    const on = (more: Partial<MarkReads>) =>
      pinMarks(of({ ...reads, ...more })).map(({ id }) => id);
    expect(on({})).toEqual(["class", "free", "birthday"]);
    expect(on({ studying: [studying()] })).toEqual(["studying", "free", "birthday"]);
  });
});
