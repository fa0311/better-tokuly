import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { SIGN_UP_FIELD_OF_REASON, signUpRules } from "./sign-up";

const rules = signUpRules("2026-12-23");
type Field = keyof typeof rules;
const refusal = (field: Field, value: unknown) =>
  v.safeParse(rules[field], value).issues?.[0]?.message;

describe("signUpRules", () => {
  it("let a filled-in form through, whatever the age: that is the server's answer", () => {
    for (const [field, value] of Object.entries({
      displayName: "はる",
      handle: "haru",
      email: "haru@example.com",
      password: "correct horse battery",
      birthdate: "2020-01-01",
      acceptTerms: true,
    }))
      expect(refusal(field as Field, value)).toBeUndefined();
  });

  it("refuse every field left empty with a reason that stands under that field", () => {
    const empty = { displayName: "", handle: "", email: "", password: "", birthdate: "" };
    for (const [field, value] of Object.entries({ ...empty, acceptTerms: false })) {
      const reason = refusal(field as Field, value);
      expect(SIGN_UP_FIELD_OF_REASON).toHaveProperty(String(reason), field);
    }
  });

  it("refuse a birthday that is no date, or not yet", () => {
    for (const birthdate of ["20000402", "2000/4/2", "2026-12-24", "1899-12-31"])
      expect(refusal("birthdate", birthdate)).toBe("BIRTHDATE_INVALID");
  });
});
