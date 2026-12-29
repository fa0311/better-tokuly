/** The Japanese keyboard writes digits full-width until it is told otherwise: they are the same digits. */
export const halfWidth = (text: string): string =>
  text.replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));

/** What a field for a whole number keeps of what was typed: its digits, full-width ones too. */
export const typedDigits = (text: string): string => halfWidth(text).replace(/\D/g, "");

/** What a field for the code of an authenticator app keeps: six digits, and the space it is written with. */
export const typedCode = (text: string): string =>
  halfWidth(text)
    .replace(/[^\d\s]/g, "")
    .slice(0, 7);
