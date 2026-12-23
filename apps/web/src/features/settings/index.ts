/**
 * What the settings feature shares with other features.
 *
 * The account's settings are one cached query: read them with `useSettings`
 * and they stay current when the person changes them in the settings screens.
 * What a preference means (map style, distance unit, vibration, autoplay) is
 * asked of `./preferences`, imported from its file. `useAppearance` is the
 * theme and ドパガキ度 in effect in this browser.
 */

export { enterAccount } from "./accounts/enter-account";
export { type Appearance, useAppearance } from "./appearance/appearance-store";
export { BirthdateGate } from "./birthdate/birthdate-prompt";
export {
  useAuthCapabilities,
  useGuestViewing,
  usePasskeysAvailable,
  useRegistration,
  useSettings,
} from "./data";
export { FirstRunGate, startFirstRun } from "./first-run/first-run-gate";
export { TermsGate } from "./terms/terms-gate";
export { TooYoungGate } from "./too-young/too-young-gate";
export { VerifyEmailGate } from "./verify-email/verify-email-gate";
