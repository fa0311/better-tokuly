/**
 * The text with its full-width letters, digits and signs (`＠ａｏｉ`) read as the half-width ones: a
 * Japanese keyboard gives them while it converts. As long as the text was, so places in it stay the same.
 */
export const halfWidth = (text: string): string =>
  text.replace(/[！-～]/g, (wide) => String.fromCharCode(wide.charCodeAt(0) - 0xfee0));
