import type * as v from "valibot";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  bannedWordRule,
  clipTitleRule,
  newOverlayNameRule,
  overlayCssRule,
  overlayNameRule,
  restrictReasonRule,
} from "./rules";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  safeParse(rule, value).issues?.[0]?.message;

describe("the live rules", () => {
  it("want a title on a clip, one line in graphemes", () => {
    expect(reason(clipTitleRule, "神プレイ")).toBeUndefined();
    expect(reason(clipTitleRule, " \n ")).toBe("CLIP_TITLE_INVALID");
    expect(reason(clipTitleRule, "あ".repeat(65))).toBe("CLIP_TITLE_INVALID");
  });

  it("let a new widget go without a name, not a renamed one", () => {
    expect(reason(newOverlayNameRule, "")).toBeUndefined();
    expect(reason(overlayNameRule, "")).toBe("OVERLAY_NAME_INVALID");
    expect(reason(newOverlayNameRule, "あ".repeat(51))).toBe("OVERLAY_NAME_INVALID");
  });

  it("count the CSS as it is, blanks and all", () => {
    expect(reason(overlayCssRule, " ".repeat(50_000))).toBeUndefined();
    expect(reason(overlayCssRule, " ".repeat(50_001))).toBe("OVERLAY_CSS_TOO_LONG");
  });

  it("keep the words of moderation on one line", () => {
    expect(reason(restrictReasonRule, "")).toBeUndefined();
    expect(reason(restrictReasonRule, "a\nb")).toBe("RESTRICTION_INVALID");
    expect(reason(bannedWordRule, " ")).toBe("BANNED_WORDS_INVALID");
    expect(reason(bannedWordRule, "ネタバレ")).toBeUndefined();
  });
});
