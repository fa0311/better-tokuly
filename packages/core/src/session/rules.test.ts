import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { acceptTermsRule, birthdateRule, emailRule, newPasswordRule } from "./rules";

/** The reason a rule refuses `value` with, or undefined when it takes it. */
const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the sign-up rules", () => {
  it("check the address, the password and the birthdate", () => {
    expect(reason(emailRule, " a@example.com ")).toBeUndefined();
    expect(reason(emailRule, "")).toBe("EMAIL_INVALID");
    expect(reason(emailRule, "a@")).toBe("EMAIL_INVALID");
    expect(reason(newPasswordRule, "1234567")).toBe("PASSWORD_TOO_SHORT");
    // Code points, not UTF-16 units: four emoji are four characters.
    expect(reason(newPasswordRule, "🐱🐱🐱🐱🐱🐱🐱")).toBe("PASSWORD_TOO_SHORT");
    expect(reason(newPasswordRule, "x".repeat(257))).toBe("PASSWORD_TOO_LONG");
    const birthdate = birthdateRule("2026-11-29");
    expect(reason(birthdate, "2000-04-02")).toBeUndefined();
    expect(reason(birthdate, "")).toBe("BIRTHDATE_INVALID");
    expect(reason(birthdate, "2026-11-30")).toBe("BIRTHDATE_INVALID");
    expect(reason(birthdate, "1899-12-31")).toBe("BIRTHDATE_INVALID");
    expect(reason(acceptTermsRule, false)).toBe("TERMS_REQUIRED");
  });
});
