import type * as v from "valibot";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  averageRule,
  endDateRule,
  examDayRule,
  examNameRule,
  examPeriodRule,
  maxScoreRule,
  periodsProblem,
  roomCapRule,
  schoolDateRule,
  schoolMemoRule,
  scoreRule,
  sessionTimesProblem,
  subjectEmojiRule,
  subjectShortNameRule,
  termNameRule,
} from "./rules";
import { newTermDraft } from "./terms";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  safeParse(rule, value).issues?.[0]?.message;

describe("the school rules", () => {
  it("want a name of one line, counted in graphemes", () => {
    expect(reason(termNameRule, "1学期")).toBeUndefined();
    expect(reason(termNameRule, "👨‍👩‍👧".repeat(40))).toBeUndefined();
    expect(reason(termNameRule, "  ")).toBe("TERM_NAME_INVALID");
    expect(reason(examNameRule, "あ".repeat(41))).toBe("EXAM_NAME_INVALID");
    expect(reason(examNameRule, "中間\nテスト")).toBe("EXAM_NAME_INVALID");
    expect(reason(subjectShortNameRule, "")).toBeUndefined();
    expect(reason(subjectShortNameRule, "123456789")).toBe("TEXT_TOO_LONG");
  });

  it("take a note of several lines and at most one emoji", () => {
    expect(reason(schoolMemoRule, "ワーク\np.10〜20")).toBeUndefined();
    expect(reason(schoolMemoRule, "あ".repeat(501))).toBe("TEXT_TOO_LONG");
    expect(reason(subjectEmojiRule, "👨‍👩‍👧")).toBeUndefined();
    expect(reason(subjectEmojiRule, "")).toBeUndefined();
    expect(reason(subjectEmojiRule, "a")).toBe("EMOJI_INVALID");
    expect(reason(subjectEmojiRule, "📐📏")).toBe("EMOJI_INVALID");
  });

  it("keep numbers as typed within their range", () => {
    expect(reason(roomCapRule, "")).toBeUndefined();
    expect(reason(roomCapRule, "2")).toBeUndefined();
    expect(reason(roomCapRule, "1")).toBe("MEMBER_CAP_INVALID");
    expect(reason(roomCapRule, "51")).toBe("MEMBER_CAP_INVALID");
    expect(reason(examPeriodRule, "13")).toBe("PERIOD_INVALID");
    expect(reason(maxScoreRule, "0")).toBe("RESULT_INVALID");
  });

  it("hold a score to what the test is out of, 100 when nothing is said", () => {
    expect(reason(scoreRule(""), "100")).toBeUndefined();
    expect(reason(scoreRule(""), "101")).toBe("RESULT_INVALID");
    expect(reason(scoreRule("200"), "101")).toBeUndefined();
    expect(reason(averageRule("50"), "49.5")).toBeUndefined();
    expect(reason(averageRule("50"), "50.5")).toBe("RESULT_INVALID");
    expect(reason(averageRule("50"), "abc")).toBe("RESULT_INVALID");
  });

  it("want dates that exist, in order, and inside the exam", () => {
    expect(reason(schoolDateRule(), "2026-02-28")).toBeUndefined();
    expect(reason(schoolDateRule(), "2026-02-30")).toBe("INVALID_DATE");
    expect(reason(schoolDateRule(), "")).toBe("INVALID_DATE");
    expect(reason(schoolDateRule(true), "")).toBeUndefined();
    expect(reason(endDateRule("2026-04-08"), "2026-04-08")).toBeUndefined();
    expect(reason(endDateRule("2026-04-08"), "2026-04-07")).toBe("DATE_RANGE_INVALID");
    const exam = { startDate: "2026-05-20", endDate: "2026-05-22" };
    expect(reason(examDayRule(exam), "")).toBeUndefined();
    expect(reason(examDayRule(exam), "2026-05-22")).toBeUndefined();
    expect(reason(examDayRule(exam), "2026-05-23")).toBe("DATE_OUTSIDE_EXAM");
  });

  it("want every time of the periods to read, rather than dropping the period", () => {
    const draft = newTermDraft("2026-11-30", "後期");
    expect(
      periodsProblem({ ...draft, periods: [{ start: "08:40", end: "09:30" }] }, []),
    ).toBeUndefined();
    expect(periodsProblem({ ...draft, periods: [{ start: "9:4", end: "10:30" }] }, [])).toBe(
      "LAYOUT_INVALID",
    );
  });

  it("want a session to end after it began, inside what the server timed", () => {
    const timed = { start: "2026-11-30T10:00", end: "2026-11-30T11:00" };
    const problem = (start: string, end: string, within?: typeof timed) =>
      sessionTimesProblem({ start, end }, "Asia/Tokyo", within);
    expect(problem(timed.start, timed.end, timed)).toBeUndefined();
    expect(problem("2026-11-30T09:00", timed.end, timed)).toBe("outside");
    expect(problem("2026-11-30T09:00", timed.end)).toBeUndefined();
    expect(problem(timed.end, timed.start)).toBe("TIME_RANGE_INVALID");
  });
});
