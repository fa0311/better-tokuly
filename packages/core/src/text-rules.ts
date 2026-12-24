import * as v from "valibot";
import { graphemes } from "./format/graphemes";

/**
 * The rule of one text field as a form checks it before sending: what the server makes of the text
 * (`stored`), how it counts it (`count`) and the reason it refuses it with. Every domain checks its
 * texts in this order; what differs is written in its own `rules.ts`. A text whose limits stand in
 * the proto takes them from there (`./proto-rules`).
 */

/** Rust's `str::trim`: Unicode `White_Space` at both ends (JavaScript's also strips U+FEFF). */
export const serverTrim = (text: string) =>
  text.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "");

/** Text as `text::clean` stores it: line ends unified, other control characters dropped, trimmed. */
export const cleanText = (text: string) =>
  serverTrim(text.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n]/gu, ""));

/** One line as `text::clean_line` stores it: `cleanText` with runs of blank space made one space. */
export const cleanLine = (text: string) =>
  cleanText(text)
    .split(/\p{White_Space}+/u)
    .filter(Boolean)
    .join(" ");

/** How many characters `text` counts as: code points (`chars().count()`). */
export const codePoints = (text: string) => Array.from(text).length;

/** No control characters at all: what a server that does not drop them asks of a line. */
export const NO_CONTROLS = /^\P{Cc}*$/u;
/** No control characters but line breaks. */
export const NO_CONTROLS_BUT_BREAKS = /^(?:\P{Cc}|[\r\n])*$/u;

/** Behind a count of graphemes, the UTF-8 bytes each may take on average (`text::fits`). */
const BYTES_PER_GRAPHEME = 40;
const bytes = (text: string) => new TextEncoder().encode(text).length;

export interface TextLimits {
  /** The most characters it may have once stored. */
  max: number;
  /** The reason it is refused with. */
  reason: string;
  /** Whether it may not be empty; a string is the reason for an empty one, when it has its own. */
  required?: boolean | string;
  /** What the server makes of it before it counts; default: trimmed. */
  stored?(text: string): string;
  /**
   * What one character is: a code point (default), a grapheme, or a grapheme with the cap in bytes
   * behind it (`text::fits`).
   */
  count?: "code points" | "graphemes" | "fits";
  /** What it must look like once stored. */
  pattern?: RegExp;
}

/** The rule of a text field (see above). */
export function textRule({
  max,
  reason,
  required = false,
  stored = serverTrim,
  count = "code points",
  pattern,
}: TextLimits) {
  const length = count === "code points" ? codePoints : (text: string) => graphemes(text).length;
  return v.pipe(
    v.string(),
    v.transform(stored),
    v.check((text) => !required || text !== "", typeof required === "string" ? required : reason),
    v.check(
      (text) =>
        length(text) <= max && (count !== "fits" || bytes(text) <= max * BYTES_PER_GRAPHEME),
      reason,
    ),
    v.check((text) => !pattern || pattern.test(text), reason),
  );
}

/** A whole number as typed, from `min` to `max`; empty is refused unless `optional`. */
export function wholeNumberRule({
  min,
  max,
  reason,
  optional = false,
}: {
  min: number;
  max: number;
  reason: string;
  optional?: boolean;
}) {
  return v.pipe(
    v.string(),
    v.trim(),
    v.check(
      (text) =>
        text === "" ? optional : /^-?\d+$/.test(text) && Number(text) >= min && Number(text) <= max,
      reason,
    ),
  );
}

/** Something must be there: a choice, an id, a text whose rules only the server has. */
export const requiredRule = (reason: string) =>
  v.pipe(v.string(), v.transform(serverTrim), v.nonEmpty(reason));

/** An http(s) address with a host, of at most `maxBytes`; empty is fine unless `required`. */
export function webAddressRule({
  reason,
  maxBytes,
  required = false,
  httpsOnly = false,
}: {
  reason: string;
  maxBytes: number;
  required?: boolean | string;
  httpsOnly?: boolean;
}) {
  return v.pipe(
    v.string(),
    v.transform(serverTrim),
    v.check((text) => !required || text !== "", typeof required === "string" ? required : reason),
    v.check((text) => {
      if (text === "") return true;
      if (bytes(text) > maxBytes) return false;
      try {
        const url = new URL(text);
        const known = url.protocol === "https:" || (!httpsOnly && url.protocol === "http:");
        return known && url.host !== "";
      } catch {
        return false;
      }
    }, reason),
  );
}
