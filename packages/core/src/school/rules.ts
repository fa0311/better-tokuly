import * as v from "valibot";
import { NO_CONTROLS, NO_CONTROLS_BUT_BREAKS, textRule, wholeNumberRule } from "../text-rules";
import { isYmd } from "./dates";

/** The rules of the school forms, with the server's reasons (`backend/crates/school/src/text.rs`). */

/** Terms, subjects, exams, rooms, teachers, class rooms. */
export const SCHOOL_NAME_MAX = 40;
export const SCHOOL_MEMO_MAX = 500;
export const SUBJECT_SHORT_NAME_MAX = 8;
export const ASSIGNMENT_TITLE_MAX = 80;
export const MAX_PERIODS = 12;
export const ROOM_CAP = { min: 2, max: 50 } as const;
/** What a test is out of when nothing is said. */
export const DEFAULT_MAX_SCORE = 100;
const SCORE_LIMIT = 10_000;

const nameRule = (reason: string, max = SCHOOL_NAME_MAX) =>
  textRule({ max, reason, required: true, count: "graphemes", pattern: NO_CONTROLS });
const lineRule = (max: number) =>
  textRule({ max, reason: "TEXT_TOO_LONG", count: "graphemes", pattern: NO_CONTROLS });

export const termNameRule = nameRule("TERM_NAME_INVALID");
export const subjectNameRule = nameRule("SUBJECT_NAME_INVALID");
export const examNameRule = nameRule("EXAM_NAME_INVALID");
export const roomTitleRule = nameRule("ROOM_TITLE_INVALID");
export const assignmentTitleRule = nameRule("ASSIGNMENT_TITLE_INVALID", ASSIGNMENT_TITLE_MAX);
export const subjectShortNameRule = lineRule(SUBJECT_SHORT_NAME_MAX);
/** A teacher, a class room, the name of a day off: one line, or nothing. */
export const schoolLineRule = lineRule(SCHOOL_NAME_MAX);
/** A note, a test's scope. */
export const schoolMemoRule = textRule({
  max: SCHOOL_MEMO_MAX,
  reason: "TEXT_TOO_LONG",
  count: "graphemes",
  pattern: NO_CONTROLS_BUT_BREAKS,
});
/** One emoji, or none. */
export const subjectEmojiRule = textRule({
  max: 1,
  reason: "EMOJI_INVALID",
  count: "graphemes",
  pattern: /^[^\p{Cc}a-z0-9]*$/iu,
});

export const roomCapRule = wholeNumberRule({
  ...ROOM_CAP,
  reason: "MEMBER_CAP_INVALID",
  optional: true,
});
export const examPeriodRule = wholeNumberRule({
  min: 1,
  max: MAX_PERIODS,
  reason: "PERIOD_INVALID",
  optional: true,
});

/** A date (`YYYY-MM-DD`), or nothing with `optional`. */
export const schoolDateRule = (optional = false) =>
  v.pipe(
    v.string(),
    v.check((date) => (date === "" ? optional : isYmd(date)), "INVALID_DATE"),
  );

/** The last day of something from `start` on. */
export const endDateRule = (start: string, optional = false) =>
  v.pipe(
    schoolDateRule(optional),
    v.check((date) => date === "" || !isYmd(start) || date >= start, "DATE_RANGE_INVALID"),
  );

/** The day of a test of an exam; empty while it is not known. */
export const examDayRule = (exam: { startDate: string; endDate: string }) =>
  v.pipe(
    schoolDateRule(true),
    v.check(
      (date) => date === "" || (date >= exam.startDate && date <= exam.endDate),
      "DATE_OUTSIDE_EXAM",
    ),
  );

/** What a test is out of, as typed: empty for the usual. */
export const maxScoreRule = wholeNumberRule({
  min: 1,
  max: SCORE_LIMIT,
  reason: "RESULT_INVALID",
  optional: true,
});
/** A score of a test out of `maxScore` (as typed). */
export const scoreRule = (maxScore: string) =>
  wholeNumberRule({
    min: 0,
    max: Number(maxScore) || DEFAULT_MAX_SCORE,
    reason: "RESULT_INVALID",
    optional: true,
  });
export const averageRule = (maxScore: string) =>
  v.pipe(
    v.string(),
    v.trim(),
    v.check((text) => {
      if (text === "") return true;
      const average = Number(text);
      return average >= 0 && average <= (Number(maxScore) || DEFAULT_MAX_SCORE);
    }, "RESULT_INVALID"),
  );
export const rankRule = wholeNumberRule({
  min: 1,
  max: 1_000_000,
  reason: "RESULT_INVALID",
  optional: true,
});
