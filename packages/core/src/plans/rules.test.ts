import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  answerCommentRule,
  cancelReasonRule,
  capacityRule,
  checkInCodeRule,
  checklistTextRule,
  expenseTitleRule,
  freeNoteRule,
  onlineUrlRule,
  placeAddressRule,
  placeNameRule,
  planDescriptionRule,
  planTitleRule,
  pollDeadlineRule,
  pollDescriptionRule,
  pollSlotsRule,
  pollTitleRule,
  startedDayRule,
} from "./rules";

const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the poll rules", () => {
  it("want a title and keep the texts within their lengths", () => {
    expect(reason(pollTitleRule, " 文化祭の打ち上げ ")).toBeUndefined();
    expect(reason(pollTitleRule, " \n\t")).toBe("TITLE_REQUIRED");
    expect(reason(pollTitleRule, "あ".repeat(81))).toBe("TITLE_TOO_LONG");
    expect(reason(pollDescriptionRule, "あ".repeat(1001))).toBe("DESCRIPTION_TOO_LONG");
  });

  it("want 1–30 candidates and a deadline ahead, within a year", () => {
    expect(reason(pollSlotsRule, [])).toBe("SLOTS_REQUIRED");
    expect(
      reason(
        pollSlotsRule,
        Array.from({ length: 31 }, () => ({})),
      ),
    ).toBe("TOO_MANY_SLOTS");
    const now = Date.UTC(2026, 10, 30);
    expect(reason(pollDeadlineRule(now), undefined)).toBeUndefined();
    expect(reason(pollDeadlineRule(now), now + 86_400_000)).toBeUndefined();
    expect(reason(pollDeadlineRule(now), now - 1)).toBe("DEADLINE_INVALID");
    expect(reason(pollDeadlineRule(now), now + 367 * 86_400_000)).toBe("DEADLINE_INVALID");
  });
});

describe("the plan rules", () => {
  it("want a title, and keep the texts within their lengths as stored", () => {
    expect(reason(planTitleRule, " カラオケ ")).toBeUndefined();
    expect(reason(planTitleRule, "\n")).toBe("TITLE_REQUIRED");
    expect(reason(planTitleRule, "あ".repeat(101))).toBe("TITLE_TOO_LONG");
    expect(reason(planDescriptionRule, "あ".repeat(3001))).toBe("DESCRIPTION_TOO_LONG");
    expect(reason(placeNameRule, "")).toBeUndefined();
    expect(reason(placeNameRule, "あ".repeat(101))).toBe("PLACE_INVALID");
    expect(reason(placeAddressRule, "あ".repeat(201))).toBe("PLACE_INVALID");
  });

  it("take no limit or 1–100,000 people", () => {
    for (const ok of ["", " 12 ", "100000"]) expect(reason(capacityRule, ok), ok).toBeUndefined();
    for (const bad of ["0", "100001", "1.5", "-3", "abc"])
      expect(reason(capacityRule, bad), bad).toBe("CAPACITY_INVALID");
  });

  it("check where an online plan is, which may be said later, and the door's code", () => {
    expect(reason(onlineUrlRule, "")).toBeUndefined();
    expect(reason(onlineUrlRule, "https://example.com/room")).toBeUndefined();
    expect(reason(onlineUrlRule, "example.com")).toBe("URL_INVALID");
    expect(reason(checkInCodeRule, "123456")).toBeUndefined();
    expect(reason(checkInCodeRule, "12345")).toBe("CODE_INVALID");
  });
});

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the rules of what people write around a plan", () => {
  it("say apart what is missing and what is too long", () => {
    expect(refusal(checklistTextRule, " ")).toBe("TEXT_REQUIRED");
    expect(refusal(checklistTextRule, "あ".repeat(101))).toBe("TEXT_TOO_LONG");
    expect(refusal(expenseTitleRule, "")).toBe("TITLE_REQUIRED");
    expect(refusal(answerCommentRule, "")).toBeUndefined();
    expect(refusal(answerCommentRule, "あ".repeat(141))).toBe("COMMENT_TOO_LONG");
    expect(refusal(freeNoteRule, "あ".repeat(61))).toBe("NOTE_TOO_LONG");
    expect(refusal(cancelReasonRule, "")).toBeUndefined();
    expect(refusal(cancelReasonRule, "あ".repeat(301))).toBe("REASON_TOO_LONG");
  });

  it("take a day up to today", () => {
    expect(refusal(startedDayRule("2026-04-01"), "2026-04-01")).toBeUndefined();
    expect(refusal(startedDayRule("2026-04-01"), "2026-04-02")).toBe("DATE_INVALID");
    expect(refusal(startedDayRule("2026-04-01"), "")).toBeUndefined();
    expect(refusal(startedDayRule("2026-04-01", true), "")).toBe("DATE_INVALID");
  });
});
