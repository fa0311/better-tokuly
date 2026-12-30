import { halfWidth } from "../text/half-width";

/** What a field for a whole number keeps of what was typed: its digits, full-width ones too. */
export const typedDigits = (text: string): string => halfWidth(text).replace(/\D/g, "");

/** What a field for the code of an authenticator app keeps: six digits, and the space it is written with. */
export const typedCode = (text: string): string =>
  halfWidth(text)
    .replace(/[^\d\s]/g, "")
    .slice(0, 7);
