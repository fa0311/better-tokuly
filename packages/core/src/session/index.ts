/**
 * Session and account logic every app shares. The session itself (tokens,
 * refresh, account switches) is `createApi` in `@tokuly/api`; where the
 * refresh token lives (a cookie, the keychain) is each app's.
 */
export { accountKeys, canAddAccount, deviceAccountsQuery } from "./accounts";
export {
  asksForBirthdate,
  asksForBirthdateNow,
  type BirthdateEffect,
  birthdateEffects,
  birthdateKey,
  birthdateStage,
  isTooYoung,
  tooYoungUntil,
  watchTooYoung,
} from "./birthdate";
export {
  FIRST_RUN_STEPS,
  type FirstRun,
  type FirstRunStep,
  firstRunKey,
  firstRunSchema,
  nextFirstRunStep,
} from "./first-run";
export { isSuspiciousEvent, securityEventEmoji } from "./security-events";
export { asksToVerifyEmail, watchEmailVerification } from "./verification";
