import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { badgeReasonRule } from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("why a badge is given or taken", () => {
  it("is said, in 500 characters", () => {
    expect(refusal(badgeReasonRule, " ")).toBe("REASON_REQUIRED");
    expect(refusal(badgeReasonRule, "🐱".repeat(500))).toBeUndefined();
    expect(refusal(badgeReasonRule, "a".repeat(501))).toBe("REASON_TOO_LONG");
  });
});
