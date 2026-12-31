import { halfWidth } from "../text/half-width";

/** What is being typed right before the caret that a list can complete: `@someone` or `#tag`. */
export interface Typing {
  kind: "mention" | "tag";
  /** What follows the sign so far. */
  query: string;
  /** Where the sign is. */
  start: number;
}

/** What a place completes while it is typed. */
export interface Completes {
  /** `@`: handles, or the names of an anonymous group's members. */
  mentions?: "handles" | "names";
  /** `#`. */
  tags?: boolean;
}

// A sign in the middle of a word or of an address (`mail@example`) begins nothing.
const HANDLE = /(?:^|[^A-Za-z0-9_@.-])@([A-Za-z0-9_-]*)$/;
const TAG = /(?:^|[\s\u3000])[#＃]([\p{L}\p{N}_]*)$/u;

/** The mention or the tag being typed right before the caret; `null` when the caret is not in one. */
export function typingAt(text: string, caret: number, completes: Completes): Typing | null {
  const before = text.slice(0, caret);
  // `＠ao` of a Japanese keyboard is `@ao`.
  const read = halfWidth(before);
  if (completes.mentions === "names") {
    const start = read.lastIndexOf("@");
    const query = before.slice(start + 1);
    const inAddress = /[A-Za-z0-9]/.test(read[start - 1] ?? "");
    if (start >= 0 && !inAddress && !/\s/.test(query)) return { kind: "mention", query, start };
  } else if (completes.mentions) {
    const query = HANDLE.exec(read)?.[1];
    if (query !== undefined) return { kind: "mention", query, start: caret - query.length - 1 };
  }
  const tag = completes.tags ? TAG.exec(before)?.[1] : undefined;
  return tag === undefined ? null : { kind: "tag", query: tag, start: caret - tag.length - 1 };
}

/** The text with what was being typed at `start` replaced by what was picked, and where the caret goes. */
export function completed(
  text: string,
  start: number,
  caret: number,
  picked: string,
): { text: string; caret: number } {
  const head = `${text.slice(0, start)}${picked} `;
  // The space that is there already is not doubled.
  return { text: head + text.slice(caret).replace(/^ /, ""), caret: head.length };
}

/**
 * What was typed into `before` to make it `after`, wherever the caret was; `null` when `before` is no longer whole in
 * it: that is another text.
 */
export function typedInto(before: string, after: string): string | null {
  const longer = after.length - before.length;
  if (longer < 0) return null;
  let start = 0;
  while (start < before.length && before[start] === after[start]) start += 1;
  return after.slice(start + longer) === before.slice(start)
    ? after.slice(start, start + longer)
    : null;
}

/** The text with `added` put where the selection is; a `:name:` keeps a space on each side. */
export function inserted(
  text: string,
  start: number,
  end: number,
  added: string,
): { text: string; caret: number } {
  const before = text.slice(0, start);
  const code = /^:[^\s:]+:$/.test(added);
  const spaced = code ? `${before && !/\s$/.test(before) ? " " : ""}${added} ` : added;
  const head = before + spaced;
  return { text: head + text.slice(end), caret: head.length };
}
