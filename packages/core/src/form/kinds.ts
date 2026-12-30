import { halfWidth } from "../text/half-width";

/**
 * What a text field takes, where that is not somebody's own words: which keyboard the phone brings for
 * it, what the phone offers to fill in, and that nothing is capitalised or corrected. Both clients have
 * it from here: the web's attributes and React Native's props of these names take the same words.
 */
export interface FieldKindRule {
  /**
   * `email` is the keyboard of Latin letters, digits, `@`, `-`, `_`, `/` and `.`. Neither platform has
   * one for "Latin letters" by itself. Every one of them can be switched to Japanese. Not `url`: a
   * Japanese keyboard on Android (Gboard) opens on kana for it.
   */
  inputMode?: "email" | "numeric" | "decimal";
  /** `characters`: they are written in capitals. */
  autoCapitalize: "none" | "characters";
  autoComplete?: string;
  /** Hidden as it is typed. */
  secret?: true;
  /** What is typed in full width is what its half-width form is. */
  halfWidth: "always" | "typedSo" | "never";
}

const latin = { inputMode: "email", autoCapitalize: "none", halfWidth: "always" } as const;

export const FIELD_KINDS = {
  /** A mail address or a handle, to sign in with. */
  login: { ...latin, autoComplete: "username" },
  /** A handle of this server. */
  handle: { ...latin, autoComplete: "off" },
  email: { ...latin, autoComplete: "email" },
  /** Somebody here or on another server: `@name@server`. */
  account: { ...latin, autoComplete: "off" },
  /** Digits sent or shown to be typed in: a mail's, an authenticator app's. */
  code: { ...latin, inputMode: "numeric", autoComplete: "one-time-code" },
  /** The same where it may have letters: a recovery code. */
  codeWithLetters: { ...latin, autoComplete: "one-time-code" },
  /** A name machines read: an invitation, a key, an id. */
  key: { ...latin, autoComplete: "off" },
  /** One written in capitals: a device's code, a currency. */
  capitals: { ...latin, autoCapitalize: "characters", autoComplete: "off" },
  // As it is: the server compares what was set, and that may be in full width.
  password: {
    autoCapitalize: "none",
    autoComplete: "current-password",
    secret: true,
    halfWidth: "never",
  },
  newPassword: {
    autoCapitalize: "none",
    autoComplete: "new-password",
    secret: true,
    halfWidth: "never",
  },
  /** Another secret, no password of the person's: a key of an AI service. */
  secret: { autoCapitalize: "none", autoComplete: "off", secret: true, halfWidth: "typedSo" },
  /** A page's address. The words in its path may be in full width. */
  url: { ...latin, halfWidth: "typedSo" },
  /** A server's name, in any alphabet or in Punycode. */
  host: { ...latin, autoComplete: "off" },
  /** A whole number. */
  whole: { inputMode: "numeric", autoCapitalize: "none", halfWidth: "always" },
  /** A number that may have decimals. */
  decimal: { inputMode: "decimal", autoCapitalize: "none", halfWidth: "always" },
  /** `1:23`. The keyboards of digits have no colon on Android. */
  time: latin,
  /** Words in any language that are compared, not read (tags, filtered words), or code: left as typed. */
  verbatim: { autoCapitalize: "none", halfWidth: "never" },
} as const satisfies Record<string, FieldKindRule>;

export type FieldKind = keyof typeof FIELD_KINDS;

/** The codes the second step takes, the usual one first: the kind of each, and the one its button leads to. */
export const TWO_STEP_CODES = {
  authenticator: { kind: "code", other: "recovery" },
  recovery: { kind: "codeWithLetters", other: "authenticator" },
} as const satisfies Record<string, { kind: FieldKind; other: string }>;

export type TwoStepCode = keyof typeof TWO_STEP_CODES;

/** What `text` typed into a field of this kind says. */
export function readAs(kind: FieldKind | undefined, text: string): string {
  switch (kind && FIELD_KINDS[kind].halfWidth) {
    case "always":
      return halfWidth(text);
    // Begun in full width, all of it was typed so; an address that was pasted keeps its path.
    case "typedSo":
      return /^\s*[！-～]/.test(text) ? halfWidth(text) : text;
    default:
      return text;
  }
}

/**
 * What a field shows. A keyboard that is still converting (`ｈａｎ`) loses its place when the text under it
 * changes, so what was typed in full width stands as `typed` until the field is left, while its `value`
 * is what it says already.
 */
export const shownAs = (
  value: string,
  typed: string | undefined,
  says: (text: string) => string,
) => (typed !== undefined && says(typed) === value ? typed : value);

/** Whether `text` has to stand as it was typed for now (`shownAs`). */
export const standsAsTyped = (text: string): boolean => halfWidth(text) !== text;
