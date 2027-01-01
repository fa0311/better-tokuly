import { describe, expect, it } from "vitest";
import { flameStyle, studyStreak } from "./index";

const ZONE = "Asia/Tokyo";
const at = (time: string) => Date.parse(`2026-12-29T${time}+09:00`);
const HOUR = 3_600_000;
const studied = { streakDays: 2, goalMinutes: 0, goalReached: false, todaySeconds: 60 };

it("have a flame that burns from the first of them on", () => {
  expect(flameStyle(1)).toBeUndefined();
  for (const none of [0, undefined])
    expect(flameStyle(none)).toMatchObject({ filter: "grayscale(1)" });
});

describe("the days somebody studied in a row", () => {
  it("end at midnight while today's part is open", () => {
    const now = at("17:00:00");
    const streak = studyStreak({ ...studied, todaySeconds: 0 }, now, ZONE);
    expect(streak).toEqual({ look: "running", done: false, endsAtMs: now + 7 * HOUR });
    expect(studyStreak({ ...studied, todaySeconds: 0 }, at("20:00:00"), ZONE).look).toBe("soon");
  });

  it("last until the end of tomorrow once today's is done", () => {
    const now = at("22:00:00");
    expect(studyStreak(studied, now, ZONE)).toEqual({
      look: "running",
      done: true,
      endsAtMs: now + 26 * HOUR,
    });
  });

  it("are kept by the goal while there is one", () => {
    const goal = { ...studied, goalMinutes: 30 };
    expect(studyStreak(goal, at("12:00:00"), ZONE).done).toBe(false);
    expect(studyStreak({ ...goal, goalReached: true }, at("12:00:00"), ZONE).done).toBe(true);
  });

  it("have no end before they begin", () => {
    expect(
      studyStreak({ ...studied, streakDays: 0, todaySeconds: 0 }, at("12:00:00"), ZONE),
    ).toEqual({ look: "none", done: false });
  });
});
