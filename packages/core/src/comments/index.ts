import type { engagement } from "@tokuly/api";
import type { TFunction } from "i18next";
import { shownAddress } from "../hosts";
import { findLinks } from "../links";

/** A piece of a comment's text, as it is rendered. */
export type TextToken =
  | { kind: "text"; text: string }
  /** `@handle` of a user the server resolved. */
  | { kind: "mention"; text: string; handle: string }
  | { kind: "link"; text: string; url: string }
  /** A moment of the video written as a clock (`1:23`). */
  | { kind: "time"; text: string; seconds: number };

const PATTERN = /@([A-Za-z0-9_-]{3,24})|\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/g;

/**
 * Splits a comment into what should be links: mentions of the users the
 * server resolved (`handles`, lowercase), web addresses (`findLinks`), and — where the
 * subject is a video (`withTimes`) — clock times.
 */
function tokenize(text: string, handles: ReadonlySet<string>, withTimes: boolean): TextToken[] {
  const tokens: TextToken[] = [];
  let last = 0;
  const push = (token: TextToken, start: number, end: number) => {
    if (start > last) tokens.push({ kind: "text", text: text.slice(last, start) });
    tokens.push(token);
    last = end;
  };
  /** The mentions and times in `text.slice(from, to)`, a run without links. */
  const pushRun = (from: number, to: number) => {
    for (const match of text.slice(from, to).matchAll(PATTERN)) {
      const start = from + match.index;
      const whole = match[0];
      if (match[1]) {
        // An address like `mail@example` is not a mention: the `@` must start a word.
        const before = start > 0 ? text[start - 1] : "";
        if (handles.has(match[1].toLowerCase()) && !/[A-Za-z0-9_.-]/.test(before ?? ""))
          push(
            { kind: "mention", text: whole, handle: match[1].toLowerCase() },
            start,
            start + whole.length,
          );
      } else if (withTimes && match[2] !== undefined && match[3] !== undefined) {
        const [first, second, third] = [
          Number(match[2]),
          Number(match[3]),
          match[4] === undefined ? undefined : Number(match[4]),
        ];
        if (second >= 60 || (third !== undefined && third >= 60)) continue;
        const seconds =
          third === undefined ? first * 60 + second : first * 3600 + second * 60 + third;
        push({ kind: "time", text: whole, seconds }, start, start + whole.length);
      }
    }
  };
  let position = 0;
  for (const link of findLinks(text)) {
    pushRun(position, link.start);
    push({ kind: "link", text: shownAddress(link.url), url: link.url }, link.start, link.end);
    position = link.end;
  }
  pushRun(position, text.length);
  if (last < text.length) tokens.push({ kind: "text", text: text.slice(last) });
  return tokens;
}

/** Above this a comment's words are folded behind "read more". */
const FOLD_CHARACTERS = 360;
const FOLD_LINES = 6;

/** A comment's words cut into what can be pressed and what cannot, and whether they are folded at first. */
export const commentParts = (
  { text, mentions }: Pick<engagement.Comment, "text" | "mentions">,
  withTimes: boolean,
) => ({
  parts: tokenize(text, new Set(mentions.map(({ handle }) => handle.toLowerCase())), withTimes),
  long: text.length > FOLD_CHARACTERS || text.split("\n").length > FOLD_LINES,
});

/** What the question before a comment is deleted says goes with it: the replies under it, when it has some. */
export const deletionLead = (t: TFunction<"comments">, replyCount = 0): string =>
  replyCount > 0 ? t("confirm.deleteWithReplies", { count: replyCount }) : t("confirm.deleteBody");
