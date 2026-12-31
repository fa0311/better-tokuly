import { model } from "budoux/models/ja";
import { Parser } from "budoux/parser";

/**
 * Where a short Japanese text may go on to a second line: between two phrases (「予定を / つくる」), never inside one. The web
 * says it with `word-break: auto-phrase` (`look.css`), which is this same model in the browser; Android's own layout, as
 * React Native drives it, breaks between any two letters.
 */
let parser: Parser | undefined;
const known = new Map<string, string[]>();

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/u;

/** The parts of `text` that stay whole on a line, in their order: phrases in Japanese, words elsewhere. */
export function phrasesOf(text: string): string[] {
  const before = known.get(text);
  if (before) return before;
  const parts = text.split(/(?<=\s)(?=\S)/u).flatMap((word) => {
    if (!JAPANESE.test(word)) return [word];
    parser ??= new Parser(model);
    return parser.parse(word);
  });
  known.set(text, parts);
  return parts;
}

/** U+2060: no line breaks where it stands, and nothing is seen of it. */
const JOINER = "\u2060";

/** `text` for a `Text` that is to break between its phrases only. It is drawn, never said: a reader gets `text`. */
export const keptWhole = (text: string): string =>
  phrasesOf(text)
    .map((phrase) => (JAPANESE.test(phrase) ? [...phrase].join(JOINER) : phrase))
    .join("");
