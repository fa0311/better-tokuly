import * as v from "valibot";
import { displayNameRule, handleRule } from "../profile/rules";
import { acceptTermsRule, birthdateRule, emailRule, newPasswordRule } from "./rules";

/** Which field a refusal of the server belongs under; any other is said over the button. */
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
} as const;

/** The rule of each field; `today` is `YYYY-MM-DD` where the person is. */
export const signUpRules = (today: string) => ({
  displayName: displayNameRule,
  handle: handleRule,
  email: emailRule,
  password: newPasswordRule,
  birthdate: birthdateRule(today),
  acceptTerms: acceptTermsRule,
  // Only the server knows whether one is good; a field with a rule lets go of its refusal once it changes.
  inviteCode: v.string(),
});
