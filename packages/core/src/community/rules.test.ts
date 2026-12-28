import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { newPoll, THREAD_POLL } from "../polls";
import {
  checkInCodeRule,
  cleanLine,
  communityDescriptionRule,
  communityMutedWordRule,
  communityNameRule,
  communityTagsRule,
  communityTitleRule,
  eventCapacityRule,
  eventTimesProblem,
  eventUrlRule,
  joinAnswerRule,
  joinQuestionRule,
  ruleBodyRule,
  ruleTitleRule,
  staffReasonRule,
  tagsOf,
  threadPollRule,
  threadTagsRule,
} from "./rules";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the community rules", () => {
  it("count a name as the server stores it: one line, in graphemes", () => {
    expect(cleanLine("  テニス\n部\t\u0007 ")).toBe("テニス 部");
    expect(reason(communityNameRule, "放課後ねこ部")).toBeUndefined();
    expect(reason(communityNameRule, "🐱".repeat(50))).toBeUndefined();
    expect(reason(communityNameRule, " \n ")).toBe("NAME_INVALID");
    expect(reason(communityNameRule, "あ".repeat(51))).toBe("NAME_INVALID");
    expect(reason(communityDescriptionRule, "あ".repeat(1001))).toBe("DESCRIPTION_TOO_LONG");
  });

  it("refuse what the server refuses although its graphemes fit: more than 40 bytes each", () => {
    // Five graphemes of 250 combining marks each: about 2500 bytes behind a count of 5 (the cap is 50 × 40).
    const stacked = `a${"\u0301".repeat(250)}`.repeat(5);
    expect(Array.from(new Intl.Segmenter().segment(stacked))).toHaveLength(5);
    expect(reason(communityNameRule, stacked)).toBe("NAME_INVALID");
  });

  it("read tags as typed, as the server normalizes them", () => {
    expect(tagsOf("#テニス, 初心者歓迎　＃ＡＢＣ #テニス")).toEqual([
      "テニス",
      "初心者歓迎",
      "abc",
    ]);
    expect(reason(communityTagsRule, "#テニス #初心者_歓迎")).toBeUndefined();
    expect(reason(communityTagsRule, "#テニス! #ok")).toBe("TAG_INVALID");
    // The server's `is_alphanumeric` takes a Devanagari vowel sign (Alphabetic, not a letter).
    expect(reason(communityTagsRule, "#हिंदी")).toBeUndefined();
    expect(reason(communityTagsRule, `#${"a".repeat(31)}`)).toBe("TAG_INVALID");
    expect(
      reason(communityTagsRule, Array.from({ length: 11 }, (_, i) => `#t${i}`).join(" ")),
    ).toBe("TOO_MANY_TAGS");
  });

  it("want a title on every rule and question, within their lengths", () => {
    expect(reason(ruleTitleRule, "あいさつしよう")).toBeUndefined();
    expect(reason(ruleTitleRule, "")).toBe("RULE_INVALID");
    expect(reason(ruleBodyRule, "あ".repeat(501))).toBe("RULE_INVALID");
    expect(reason(joinQuestionRule, "テニス歴は？")).toBeUndefined();
    expect(reason(joinQuestionRule, " ")).toBe("QUESTION_INVALID");
  });
});

describe("the rules of threads, events and the staff's pages", () => {
  it("want a title, all the answers, and a reason where one is asked for", () => {
    expect(reason(communityTitleRule, " ")).toBe("TITLE_INVALID");
    expect(reason(communityTitleRule, "あ".repeat(101))).toBe("TITLE_INVALID");
    expect(reason(joinAnswerRule, " ")).toBe("ANSWERS_REQUIRED");
    expect(reason(joinAnswerRule, "あ".repeat(501))).toBe("ANSWER_TOO_LONG");
    expect(reason(staffReasonRule(false), "")).toBeUndefined();
    expect(reason(staffReasonRule(true), " ")).toBe("REASON_REQUIRED");
    expect(reason(staffReasonRule(true), "あ".repeat(301))).toBe("REASON_TOO_LONG");
    expect(reason(communityMutedWordRule, "あ".repeat(41))).toBe("MUTED_WORD_INVALID");
  });

  it("take five tags on a thread", () => {
    expect(reason(threadTagsRule, "#a #b #c #d #e")).toBeUndefined();
    expect(reason(threadTagsRule, "#a #b #c #d #e #f")).toBe("TOO_MANY_TAGS");
    expect(reason(threadTagsRule, "#a!")).toBe("TAG_INVALID");
  });

  it("take no poll, or one of two different options", () => {
    const poll = { ...newPoll(THREAD_POLL), choices: ["はい", "いいえ"] };
    expect(reason(threadPollRule, undefined)).toBeUndefined();
    expect(reason(threadPollRule, poll)).toBeUndefined();
    expect(reason(threadPollRule, { ...poll, choices: ["はい", " はい"] })).toBe("POLL_INVALID");
  });

  it("say which end of an event's times is wrong", () => {
    const at = (date: string, time: string, endDate = "", endTime = "") =>
      eventTimesProblem({ date, time, endDate, endTime }, "Asia/Tokyo");
    expect(at("2026-05-01", "18:00")).toBeUndefined();
    expect(at("", "18:00")).toBe("start");
    expect(at("2026-05-01", "")).toBe("start");
    expect(at("2026-05-01", "18:00", "2026-05-01", "20:00")).toBeUndefined();
    expect(at("2026-05-01", "18:00", "2026-05-01", "18:00")).toBe("end");
    expect(at("2026-05-01", "18:00", "2026-05-01")).toBe("end");
    expect(at("2026-05-01", "18:00", "2026-06-02", "18:00")).toBe("end");
  });

  it("check where an online event is, how many may come, and the door's code", () => {
    expect(reason(eventUrlRule, "")).toBeUndefined();
    expect(reason(eventUrlRule, "https://example.com/room")).toBeUndefined();
    expect(reason(eventUrlRule, "example.com")).toBe("URL_INVALID");
    expect(reason(eventCapacityRule, "")).toBeUndefined();
    expect(reason(eventCapacityRule, "100001")).toBe("CAPACITY_INVALID");
    expect(reason(checkInCodeRule, "123456")).toBeUndefined();
    expect(reason(checkInCodeRule, "12345")).toBe("CODE_INVALID");
  });
});
