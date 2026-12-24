import type * as v from "valibot";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  adjustmentReasonRule,
  ownLimitRule,
  packageBonusRule,
  packageCoinsRule,
  packageCurrencyRule,
  packageSkuRule,
  packageUntilRule,
  reviewNoteRule,
} from "./rules";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  safeParse(rule, value).issues?.[0]?.message;

describe("the wallet rules", () => {
  it("hold a limit of one's own to the ceiling of one's age", () => {
    expect(reason(ownLimitRule({}), "")).toBeUndefined();
    expect(reason(ownLimitRule({}), "5000")).toBeUndefined();
    expect(reason(ownLimitRule({}), "100000001")).toBe("SPENDING_LIMIT_INVALID");
    expect(reason(ownLimitRule({ ceilingYen: 5000n }), "5000")).toBeUndefined();
    expect(reason(ownLimitRule({ ceilingYen: 5000n }), "5001")).toBe("SPENDING_LIMIT_RESTRICTED");
  });

  it("check a coin package as the server does", () => {
    expect(reason(packageSkuRule, "coins_500")).toBeUndefined();
    expect(reason(packageSkuRule, "No Spaces")).toBe("SKU_INVALID");
    expect(reason(packageCoinsRule, "1,200")).toBeUndefined();
    expect(reason(packageCoinsRule, "0")).toBe("COINS_INVALID");
    expect(reason(packageBonusRule("100"), "0")).toBeUndefined();
    expect(reason(packageBonusRule("99999999"), "2")).toBe("BONUS_INVALID");
    expect(reason(packageCurrencyRule, "jpy")).toBeUndefined();
    expect(reason(packageCurrencyRule, "YEN!")).toBe("CURRENCY_INVALID");
    expect(reason(packageUntilRule(""), "2026-04-01T10:00")).toBeUndefined();
    expect(reason(packageUntilRule("2026-04-01T10:00"), "2026-04-01T10:00")).toBe(
      "AVAILABILITY_INVALID",
    );
  });

  it("ask why a payout is rejected and a balance corrected", () => {
    expect(reason(reviewNoteRule(false), "")).toBeUndefined();
    expect(reason(reviewNoteRule(true), " ")).toBe("REVIEW_NOTE_REQUIRED");
    expect(reason(reviewNoteRule(true), "a".repeat(501))).toBe("REVIEW_NOTE_TOO_LONG");
    expect(reason(adjustmentReasonRule, "")).toBe("REASON_REQUIRED");
  });
});
