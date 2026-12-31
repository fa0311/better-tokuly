import { typedCommand } from "../miniapps/typed-command";
import { halfWidth } from "../text/half-width";

/** What is being typed right before the caret that a list can complete: `@someone`, `#tag` or `/command`. */
export interface Typing {
  kind: "mention" | "tag" | "command";
  /** What follows the sign so far; of a command its name, also while what comes after it is typed. */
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
  /** `/` at the start of the text: the commands of mini apps. */
  commands?: boolean;
}

// A sign in the middle of a word or of an address (`mail@example`) begins nothing.
const HANDLE = /(?:^|[^A-Za-z0-9_@.-])@([A-Za-z0-9_-]*)$/;
const TAG = /(?:^|[\s\u3000])[#＃]([\p{L}\p{N}_]*)$/u;

/** What is being typed right before the caret; `null` when the caret is in nothing a list completes. */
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
  if (tag !== undefined) return { kind: "tag", query: tag, start: caret - tag.length - 1 };
  const command = completes.commands && caret > 0 ? typedCommand(text) : undefined;
  return command ? { kind: "command", query: command.name, start: 0 } : null;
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

/** One letter of a field. It is the same object for as long as it stands there, whatever is typed around it. */
export interface Letter {
  readonly char: string;
}

export const lettersOf = (text: string): Letter[] => Array.from(text, (char) => ({ char }));
export const textOf = (letters: readonly Letter[]): string =>
  letters.map(({ char }) => char).join("");

/**
 * The letters after a change of the text: those it left are the same, `added` took the place of `removed`, and `caret`
 * is where one stands after typing that.
 */
export function changed(
  before: readonly Letter[],
  text: string,
): { letters: Letter[]; added: Letter[]; removed: Letter[]; caret: number } {
  const after = lettersOf(text);
  const most = Math.min(before.length, after.length);
  let start = 0;
  while (start < most && before[start]?.char === after[start]?.char) start += 1;
  let end = 0;
  while (end < most - start && before.at(-1 - end)?.char === after.at(-1 - end)?.char) end += 1;
  const added = after.slice(start, after.length - end);
  return {
    letters: [...before.slice(0, start), ...added, ...before.slice(before.length - end)],
    added,
    removed: before.slice(start, before.length - end),
    caret: textOf(after.slice(0, start + added.length)).length,
  };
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
