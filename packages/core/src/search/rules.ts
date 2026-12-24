import * as v from "valibot";
import { cleanLine, cleanText, codePoints, textRule } from "../text-rules";

/** The rules of the staff's search forms, with the server's reasons (search `admin_svc.rs`). */

export const SEARCH_TERM_MAX = 64;
/** A term kept out of trending, in the form queries are compared in. */
export const blockedTermRule = textRule({
  max: SEARCH_TERM_MAX,
  reason: "TERM_INVALID",
  required: true,
  stored: (text) => cleanLine(text.normalize("NFKC")),
});
export const SEARCH_NOTE_MAX = 200;
export const blockedTermNoteRule = textRule({
  max: SEARCH_NOTE_MAX,
  reason: "NOTE_TOO_LONG",
  stored: cleanText,
});

/** A synonym group holds 2 to 20 words. */
const SYNONYMS_MIN = 2;
const SYNONYMS_MAX = 20;

/** The words of a synonym group as typed: separated by commas, 読点 or line breaks. */
export function parseSynonyms(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/[,、\n]+/)
    .map((word) => word.trim())
    .filter((word) => {
      const key = word.toLowerCase();
      if (!word || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export const synonymsRule = v.pipe(
  v.string(),
  v.transform(parseSynonyms),
  v.check(
    (words) =>
      words.length >= SYNONYMS_MIN &&
      words.length <= SYNONYMS_MAX &&
      words.every((word) => codePoints(word) <= SEARCH_TERM_MAX),
    "SYNONYMS_INVALID",
  ),
);
