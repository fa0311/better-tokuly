import { identity } from "@tokuly/api";
import * as v from "valibot";
import { emailSpelling } from "../hosts";
import { protoStringRule, protoTrueRule } from "../proto-rules";
import { requiredRule, serverTrim } from "../text-rules";

/**
 * The rules of the sign-up and sign-in fields that are not on the profile
 * (`@tokuly/core/profile/rules` has those), as forms check them before
 * sending, with the server's reasons as the messages. Where identity's
 * proto has the rule (`buf.validate`: the password's length, the terms), it
 * is read from there (`proto-rules`); the others copy identity's `users.rs`,
 * which checks them in code (the address is its own policy, the birthdate
 * a date). What only the server knows (a taken address, the minimum age, a
 * password that is too common) stays its answer.
 */

/**
 * Whether the server takes `text` as an account's address (core
 * `mail::account_address`, used by identity's `validate_email`). Its syntax
 * is lettre's `Address` (the `email_address` crate: RFC 5321/5322), so this
 * mirrors that grammar rather than valibot's `email()` / `rfcEmail()`, which
 * differ both ways. Then the server's own rules: ASCII before the `@`, at
 * most 254 characters, and a domain that is a host name with a dot, not an
 * IP. The domain may be written in any alphabet: what is checked is the
 * spelling the server keeps (`emailSpelling`).
 *
 * - local part, before the last `@`: 1–64 characters, a dot-atom of
 *   `a-z 0-9 !#$%&'*+-/=?^_\`{|}~` (no leading, trailing or double dot), or
 *   a quoted string (`"a b"`, with `\` escapes);
 * - domain: labels of those characters, each starting and ending with a
 *   letter or digit, at most 63 long.
 *
 * Checked against the server's function over 90,000 generated addresses (#932).
 */
const ATEXT = "A-Za-z0-9!#$%&'*+\\-/=?^_`{|}~";
const DOT_ATOM = new RegExp(`^[${ATEXT}]+(?:\\.[${ATEXT}]+)*$`);
const QUOTED = /^"(?:[\x21\x23-\x5B\x5D-\x7E \t]|\\[\x21-\x7E])+"$/;
const LABEL = new RegExp(`^[A-Za-z0-9](?:[${ATEXT}]{0,61}[A-Za-z0-9])?$`);

function serverTakesAddress(text: string): boolean {
  const email = emailSpelling(text);
  if (!email || email.length > 254) return false;
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const quoted = local.length > 2 && local.startsWith('"') && local.endsWith('"');
  return (
    local.length > 0 &&
    local.length <= 64 &&
    (quoted ? QUOTED.test(local) : DOT_ATOM.test(local)) &&
    domain.includes(".") &&
    domain.split(".").every((label) => LABEL.test(label))
  );
}

export const emailRule = v.pipe(
  v.string(),
  v.transform(serverTrim),
  v.nonEmpty("EMAIL_INVALID"),
  v.check(serverTakesAddress, "EMAIL_INVALID"),
);

/**
 * A new password: its length in code points, as `SignUpRequest.password`'s
 * proto rules say (`PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`). Reset and
 * change carry the same rules in their own requests, read from there below,
 * so a form follows its own request if they ever part. Too common a
 * password stays the server's.
 */
export const newPasswordRule = protoStringRule(identity.SignUpRequestSchema, "password");

/** The new password of a reset, by `ResetPasswordRequest.new_password`'s own rules. */
export const resetPasswordRule = protoStringRule(
  identity.ResetPasswordRequestSchema,
  "newPassword",
);

/** The new password of a change, by `ChangePasswordRequest.new_password`'s own rules. */
export const changePasswordRule = protoStringRule(
  identity.ChangePasswordRequestSchema,
  "newPassword",
);
/** A date of birth as a date field gives it (`YYYY-MM-DD`), and not after `today` (the same form). */
export function birthdateRule(today: string) {
  return v.pipe(
    v.string(),
    v.isoDate("BIRTHDATE_INVALID"),
    v.minValue("1900-01-01", "BIRTHDATE_INVALID"),
    v.maxValue(today, "BIRTHDATE_INVALID"),
  );
}

/**
 * Why a birthdate has to change, where a moderator decides: its length by
 * `ChangeBirthdateRequest.reason`'s own rules, and not empty (`birthdate.rs`).
 */
export const birthdateReasonRule = v.pipe(
  protoStringRule(identity.ChangeBirthdateRequestSchema, "reason"),
  v.check((text) => serverTrim(text) !== "", "BIRTHDATE_REASON_REQUIRED"),
);

/** The code a device shows that asks to sign in; whether it is one the server knows. */
export const deviceCodeRule = requiredRule("DEVICE_CODE_INVALID");

/** The terms, which `SignUpRequest.accept_terms` must accept (`TERMS_REQUIRED`). */
export const acceptTermsRule = protoTrueRule(identity.SignUpRequestSchema, "acceptTerms");

/** A code of an authenticator app: six digits once spaces and the like are dropped (`totp::check`). */
export const totpCodeRule = v.pipe(
  v.string(),
  v.check((text) => text.replace(/\D/g, "").length === 6, "INVALID_TOTP"),
);

/** A code of the app or a recovery code (`k3f9-x2mq`): the server tells which it is. */
export const totpOrRecoveryCodeRule = v.pipe(v.string(), v.trim(), v.nonEmpty("INVALID_TOTP"));

/** The current password, asked before a change that could lock the account. */
export const currentPasswordRule = v.pipe(v.string(), v.nonEmpty("INVALID_CREDENTIALS"));

/** Which field of the password's form a refusal of the server belongs under. */
export const PASSWORD_FIELD_OF_REASON = {
  INVALID_CREDENTIALS: "current",
  PASSWORD_TOO_SHORT: "next",
  PASSWORD_TOO_LONG: "next",
  PASSWORD_TOO_WEAK: "next",
} as const;

/**
 * And of the other forms of the account. A sign-in does not say which of the name and the password
 * was wrong (`INVALID_CREDENTIALS`), so that one is about no field there.
 */
export const SIGN_IN_FIELD_OF_REASON = { INVALID_TOTP: "totpCode" } as const;
export const SWITCH_CODE_FIELD_OF_REASON = { INVALID_TOTP: "code" } as const;
export const TOTP_FIELD_OF_REASON = {
  INVALID_TOTP: "code",
  INVALID_CREDENTIALS: "password",
} as const;
export const EMAIL_FIELD_OF_REASON = {
  INVALID_CREDENTIALS: "password",
  EMAIL_INVALID: "email",
  EMAIL_TAKEN: "email",
  EMAIL_UNCHANGED: "email",
  EMAIL_DOMAIN_BLOCKED: "email",
} as const;
export const BIRTHDATE_FIELD_OF_REASON = { BIRTHDATE_INVALID: "birthdate" } as const;
export const BIRTHDATE_CHANGE_FIELD_OF_REASON = {
  BIRTHDATE_REASON_REQUIRED: "reason",
  BIRTHDATE_REASON_TOO_LONG: "reason",
} as const;
export const DELETION_FIELD_OF_REASON = { INVALID_CREDENTIALS: "password" } as const;
