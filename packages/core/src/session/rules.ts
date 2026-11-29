import * as v from "valibot";

/**
 * The rules of the sign-up and sign-in fields that are not on the profile
 * (`@tokuly/core/profile/rules` has those), as forms check them before
 * sending: the server's (identity `users.rs`), with its reasons as the
 * messages. What only the server knows (a taken address, the minimum age,
 * a password that is too common) stays its answer.
 */

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 256;

export const emailRule = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty("EMAIL_INVALID"),
  v.email("EMAIL_INVALID"),
);

/** A new password: 8–256 characters (code points, as the server counts). */
export const newPasswordRule = v.pipe(
  v.string(),
  v.check((text) => Array.from(text).length >= PASSWORD_MIN, "PASSWORD_TOO_SHORT"),
  v.check((text) => Array.from(text).length <= PASSWORD_MAX, "PASSWORD_TOO_LONG"),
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

export const acceptTermsRule = v.literal(true, "TERMS_REQUIRED");
