import * as v from "valibot";
import { displayNameRule, handleRule } from "../profile/rules";
import { acceptTermsRule, birthdateRule, emailRule, newPasswordRule } from "./rules";

/** The fields of sign-up that carry a rule, in the order the forms show them. */
export const SIGN_UP_FIELDS = [
  "displayName",
  "handle",
  "email",
  "password",
  "birthdate",
  "acceptTerms",
] as const;
export type SignUpField = (typeof SIGN_UP_FIELDS)[number];

/** Which field a refusal of the server belongs under; any other shows above the button. */
export const SIGN_UP_FIELD_OF_REASON = {
  DISPLAY_NAME_INVALID: "displayName",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  EMAIL_INVALID: "email",
  EMAIL_TAKEN: "email",
  EMAIL_DOMAIN_BLOCKED: "email",
  PASSWORD_TOO_SHORT: "password",
  PASSWORD_TOO_LONG: "password",
  PASSWORD_TOO_WEAK: "password",
  BIRTHDATE_INVALID: "birthdate",
  AGE_RESTRICTED: "birthdate",
  TERMS_REQUIRED: "acceptTerms",
  INVITE_REQUIRED: "inviteCode",
} as const satisfies Record<string, SignUpField | "inviteCode">;

/** The rule of each field; `today` is `YYYY-MM-DD` where the person is. */
export const signUpRules = (today: string) => ({
  displayName: displayNameRule,
  handle: handleRule,
  email: emailRule,
  password: newPasswordRule,
  birthdate: birthdateRule(today),
  acceptTerms: acceptTermsRule,
});

/** What the form refuses before sending: the reason for every field that breaks its rule. */
export function signUpProblems(
  values: Record<SignUpField, unknown>,
  today: string,
): Partial<Record<SignUpField, string>> {
  const rules = signUpRules(today);
  const problems: Partial<Record<SignUpField, string>> = {};
  for (const field of SIGN_UP_FIELDS) {
    const reason = v.safeParse(rules[field], values[field]).issues?.[0]?.message;
    if (reason) problems[field] = reason;
  }
  return problems;
}
