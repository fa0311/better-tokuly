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
  roomCapRule,
  schoolDateRule,
  schoolMemoRule,
  scoreRule,
  subjectEmojiRule,
  subjectShortNameRule,
  termNameRule,
} from "./rules";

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
});
