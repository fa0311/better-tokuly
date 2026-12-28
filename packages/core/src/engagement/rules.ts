import * as v from "valibot";
import { cleanText, codePoints, textRule } from "../text-rules";

/**
 * The rule of a comment's text as the composer and the edit form check it
 * before sending: the server's (engagement `text.rs`), with its reasons as
 * the messages. The text is counted as it will be stored: line endings
 * unified, control characters dropped, trimmed; and in code points, as the
 * server counts, not in the UTF-16 units of `String.length`. Move to the
 * proto (`buf.validate`) with engagement's rules.
 */

export const COMMENT_MAX = 1000;
/**
 * The field's `maxLength`, which counts UTF-16 units: room for 1000 code
 * points of two units each (emoji), and for space the server trims.
 */
export const COMMENT_INPUT_MAX = COMMENT_MAX * 2 + 200;

/** A comment's text as the server stores it (`text::clean`). */
export const cleanComment = cleanText;

/** How long a comment counts as, for the counter beside it. */
export const commentLength = (text: string) => codePoints(cleanComment(text));

/** The text of a comment; empty is fine when it carries a stamp or an image. */
export function commentTextRule(hasAttachment: boolean) {
  return v.pipe(
    v.string(),
    v.transform(cleanComment),
    v.check((text) => text !== "" || hasAttachment, "COMMENT_EMPTY"),
    v.check((text) => codePoints(text) <= COMMENT_MAX, "COMMENT_TOO_LONG"),
  );
}

/** The reason the server would refuse this comment's text with, or undefined when it takes it. */
export function commentRefusal(text: string, hasAttachment: boolean): string | undefined {
  return v.safeParse(commentTextRule(hasAttachment), text).issues?.[0]?.message;
}

/** The longest collection name the server takes. */
export const COLLECTION_NAME_MAX = 50;

/** A collection's name: one line of 1–50 characters (`collection_name`). */
export const collectionNameRule = textRule({
  max: COLLECTION_NAME_MAX,
  reason: "COLLECTION_NAME_INVALID",
  required: true,
  stored: cleanText,
});

/** The longest description of a collection. */
export const COLLECTION_DESCRIPTION_MAX = 500;

/** What a collection says about itself (`collection_description`). */
export const collectionDescriptionRule = textRule({
  max: COLLECTION_DESCRIPTION_MAX,
  reason: "DESCRIPTION_TOO_LONG",
  stored: cleanText,
});

/** Which field a refusal of a collection is about. */
export const COLLECTION_FIELD_OF_REASON = {
  COLLECTION_NAME_INVALID: "name",
  DESCRIPTION_TOO_LONG: "description",
} as const;

export const REPORT_TEXT_MAX = 1000;

/** What someone adds to a report; `taken` characters of it go to what is attached. */
export const reportTextRule = (taken = 0) =>
  textRule({
    max: REPORT_TEXT_MAX - taken,
    reason: "REPORT_TEXT_TOO_LONG",
    stored: cleanText,
  });

/** How what is attached is set apart from what the person wrote. */
const ATTACHED_SEPARATOR = "\n\n---\n";

/** What is attached takes its share of the text, up to half of it. */
const attachedShare = (attached: string | undefined) =>
  (attached ?? "").slice(0, REPORT_TEXT_MAX / 2);

/** How much the person may write next to `attached`: content the server cannot see (a secret talk's message). */
export function reportRoom(attached?: string): number {
  const part = attachedShare(attached);
  return part ? REPORT_TEXT_MAX - part.length - ATTACHED_SEPARATOR.length : REPORT_TEXT_MAX;
}

/** The text of a report: what the person wrote, then what is attached. */
export function reportText(written: string, attached?: string): string {
  const part = attachedShare(attached);
  return part ? `${written.trim()}${ATTACHED_SEPARATOR}${part}` : written.trim();
}

const BLOCKED_WORDS_MAX = 200;
const BLOCKED_WORD_MAX = 50;

/** Words that hold a comment for review, as typed: several at once, by commas or line breaks. */
export const parseBlockedWords = (text: string) => [
  ...new Set(
    text
      .split(/[,、\n]/)
      .map(cleanText)
      .filter(Boolean),
  ),
];

/** Words to add to the `held` there are: each up to 50 characters, 200 in all. */
export const blockedWordsRule = (held: readonly string[]) =>
  v.pipe(
    v.string(),
    v.transform(parseBlockedWords),
    v.check(
      (words) =>
        words.every((word) => codePoints(word) <= BLOCKED_WORD_MAX) &&
        held.length + newWords(words, held).length <= BLOCKED_WORDS_MAX,
      "BLOCKED_WORDS_INVALID",
    ),
  );

export const BLOCKED_WORDS_FIELD_OF_REASON = { BLOCKED_WORDS_INVALID: "words" } as const;

/** Those of `words` that are not among `held`, whatever their case. */
export const newWords = (words: readonly string[], held: readonly string[]) => {
  const known = new Set(held.map((word) => word.toLowerCase()));
  return words.filter((word) => !known.has(word.toLowerCase()));
};
