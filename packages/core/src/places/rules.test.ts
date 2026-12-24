import type * as v from "valibot";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { checkInMessageRule, placeNameRule } from "./rules";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  safeParse(rule, value).issues?.[0]?.message;

describe("the places' rules", () => {
  it("want a name of one line, counted in code points", () => {
    expect(reason(placeNameRule, "いつもの公園")).toBeUndefined();
    expect(reason(placeNameRule, " ")).toBe("INVALID_NAME");
    expect(reason(placeNameRule, "あ".repeat(61))).toBe("INVALID_NAME");
    expect(reason(placeNameRule, "公園\n前")).toBe("INVALID_NAME");
  });

  it("take a check-in without words, or with 200 characters", () => {
    expect(reason(checkInMessageRule, "")).toBeUndefined();
    expect(reason(checkInMessageRule, "あ".repeat(200))).toBeUndefined();
    expect(reason(checkInMessageRule, "あ".repeat(201))).toBe("MESSAGE_TOO_LONG");
  });
});
