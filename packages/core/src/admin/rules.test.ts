import type * as v from "valibot";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  actionReasonRule,
  announcementBodyRule,
  announcementSummaryRule,
  announcementTitleRule,
  blockTargetRule,
  flagDescriptionRule,
  flagNameRule,
  staffNoteRule,
  subjectIdRule,
} from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  safeParse(rule, value).issues?.[0]?.message;

describe("the staff console's rules", () => {
  it("ask for a reason only where the person is told one", () => {
    expect(refusal(actionReasonRule(), " ")).toBe("REASON_REQUIRED");
    expect(refusal(actionReasonRule(false), " ")).toBeUndefined();
    expect(refusal(actionReasonRule(), "あ".repeat(500))).toBeUndefined();
    expect(refusal(actionReasonRule(), "あ".repeat(501))).toBe("REASON_TOO_LONG");
  });

  it("keep notes to 2,000 characters", () => {
    expect(refusal(staffNoteRule(), "")).toBeUndefined();
    expect(refusal(staffNoteRule(true), "")).toBe("NOTE_INVALID");
    expect(refusal(staffNoteRule("REASON_REQUIRED"), "")).toBe("REASON_REQUIRED");
    expect(refusal(staffNoteRule(), "🐱".repeat(2000))).toBeUndefined();
    expect(refusal(staffNoteRule(), "a".repeat(2001))).toBe("NOTE_INVALID");
  });

  it("want something to act on", () => {
    expect(refusal(subjectIdRule, " ")).toBe("SUBJECT_INVALID");
    expect(refusal(blockTargetRule, " ")).toBe("BLOCK_TARGET_INVALID");
    expect(refusal(blockTargetRule, "203.0.113.0/24")).toBeUndefined();
  });

  it("ask for an announcement's texts in the language there must be", () => {
    expect(refusal(announcementTitleRule(true), "")).toBe("TITLE_INVALID");
    expect(refusal(announcementTitleRule(false), "")).toBeUndefined();
    expect(refusal(announcementTitleRule(false), "a".repeat(121))).toBe("TITLE_INVALID");
    expect(refusal(announcementSummaryRule, "a".repeat(301))).toBe("SUMMARY_TOO_LONG");
    expect(refusal(announcementBodyRule(true), " ")).toBe("BODY_INVALID");
  });

  it("name a flag as the server does", () => {
    for (const ok of ["ab", " notes.new-editor_2 "])
      expect(refusal(flagNameRule, ok), ok).toBeUndefined();
    for (const bad of ["", "a", "2fa", "Flag", "a b", `a${"b".repeat(64)}`])
      expect(refusal(flagNameRule, bad), bad).toBe("FLAG_NAME_INVALID");
    expect(refusal(flagDescriptionRule, "a".repeat(501))).toBe("FLAG_DESCRIPTION_TOO_LONG");
  });
});
