import type { chat } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { durationClock } from "../format";
import { shownAddress } from "../hosts";
import { findLinks } from "../links";
import type { Who } from "./person";

/** Text and time formatting for chat. The times speak the language of the i18next instance given. */

// ───────────────────────────── Message text ─────────────────────────────

export type Token =
  | { type: "text"; text: string }
  /** A link: what it reads as (`shownAddress`) and where it goes. */
  | { type: "link"; text: string; href: string }
  /** `@handle` of a member the server recognised. */
  | { type: "mention"; text: string; handle: string }
  /** `@name` of a persona the server recognised: nobody's page. */
  | { type: "persona"; text: string }
  /** `@all`. */
  | { type: "everyone"; text: string };

const HANDLE = "[A-Za-z0-9_-]+";

/** What may be a mention: a name of `personas` (the longest that fits), else a handle. */
function mentionPattern(personas: string[]): RegExp {
  // Not `toSorted`: the app's engine has none.
  const names = [...personas]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"));
  return new RegExp(`@(${[...names, HANDLE].join("|")})`, "gi");
}

/**
 * Splits message text into plain text, links and mentions. Links come from
 * `findLinks`; only handles the server reported as mentions are marked
 * (`@someone` written about a stranger stays text), and `@all` only when it
 * reached everyone. `personas` are the names mentioned in an anonymous group.
 */
export function tokenize(
  text: string,
  mentionedHandles: string[],
  mentionsEveryone: boolean,
  personas: string[] = [],
): Token[] {
  const names = new Set(personas.map((name) => name.toLowerCase()));
  const pattern = mentionPattern(personas);
  const handles = new Set(mentionedHandles.map((handle) => handle.toLowerCase()));
  const tokens: Token[] = [];
  const pushText = (value: string) => {
    if (!value) return;
    const last = tokens.at(-1);
    if (last?.type === "text") last.text += value;
    else tokens.push({ type: "text", text: value });
  };
  /** The mentions in `text.slice(from, to)`, a run without links. */
  const pushRun = (from: number, to: number) => {
    let position = from;
    for (const match of text.slice(from, to).matchAll(pattern)) {
      const start = from + match.index;
      const handle = match[1]!;
      // A mention starts a word: "mail@example" is not one.
      // A persona's may follow right on Japanese text, which has no spaces.
      const before = start === 0 ? "" : text[start - 1]!;
      const startsWord = before === "" || /[\s(（「、。]/.test(before);
      const token: Token | undefined = names.has(handle.toLowerCase())
        ? /[A-Za-z0-9]/.test(before)
          ? undefined
          : { type: "persona", text: match[0] }
        : !startsWord
          ? undefined
          : mentionsEveryone && handle.toLowerCase() === "all"
            ? { type: "everyone", text: match[0] }
            : handles.has(handle.toLowerCase())
              ? { type: "mention", text: match[0], handle }
              : undefined;
      if (!token) continue;
      pushText(text.slice(position, start));
      tokens.push(token);
      position = start + match[0].length;
    }
    pushText(text.slice(position, to));
  };

  let position = 0;
  for (const link of findLinks(text)) {
    pushRun(position, link.start);
    tokens.push({ type: "link", text: shownAddress(link.url), href: link.url });
    position = link.end;
  }
  pushRun(position, text.length);
  return tokens;
}

/**
 * `tokenize` of a message: its mentions are of accounts or of personas, as the server says. A name of
 * somebody whose account is gone is text: another may go by it by now.
 */
export function tokenizeMessage(
  message: Pick<chat.Message, "text" | "mentions" | "mentionsEveryone">,
  who: Who,
): Token[] {
  const names = (personas: boolean) =>
    message.mentions
      .filter(({ user }) => !who(user)?.deleted && (user?.who.case === "personaId") === personas)
      .map((mention) => mention.handle);
  return tokenize(message.text, names(false), message.mentionsEveryone, names(true));
}

/**
 * The `@…` being typed at the caret, for the mention suggestions: the text
 * after the `@` and where the `@` is. `null` when the caret is not in one.
 * `personas`: names are mentioned here, not handles.
 */
export function mentionAt(
  text: string,
  caret: number,
  personas = false,
): { query: string; start: number } | null {
  const before = text.slice(0, caret);
  if (personas) {
    const start = before.lastIndexOf("@");
    const query = before.slice(start + 1);
    const inAddress = /[A-Za-z0-9]/.test(before[start - 1] ?? "");
    return start < 0 || inAddress || /\s/.test(query) ? null : { query, start };
  }
  const match = before.match(/(^|[\s(（「、。])@([A-Za-z0-9_-]*)$/);
  if (!match) return null;
  return { query: match[2]!, start: caret - match[2]!.length - 1 };
}

// ───────────────────────────── Times ─────────────────────────────

const DAY_MS = 86_400_000;

function startOfDay(ms: number): number {
  const date = new Date(ms);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Calendar days between two moments (0 = same day). */
function daysBetween(fromMs: number, toMs: number): number {
  return Math.round((startOfDay(toMs) - startOfDay(fromMs)) / DAY_MS);
}

/**
 * Times as chat shows them, in the language of `i18n`: the clock, day
 * separators, the list's "last active" and full dates.
 */
export function chatTimes(i18n: I18n) {
  /** "14:05" */
  function clock(ms: number): string {
    return new Date(ms).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" });
  }

  /** The day separator in a conversation: 今日 / 昨日 / 11月3日(火) / 2025年11月3日(月). */
  function dayLabel(ms: number, nowMs = Date.now()): string {
    const days = daysBetween(ms, nowMs);
    if (days === 0) return i18n.t("time.today", { ns: "chat" });
    if (days === 1) return i18n.t("time.yesterday", { ns: "chat" });
    const sameYear = new Date(ms).getFullYear() === new Date(nowMs).getFullYear();
    return new Date(ms).toLocaleDateString(i18n.language, {
      year: sameYear ? undefined : "numeric",
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  }

  /** When a conversation was last active, as short as the list needs: 14:05 / 昨日 / 火曜日 / 11/3 / 2025/11/3. */
  function listTime(ms: number, nowMs = Date.now()): string {
    if (!ms) return "";
    const days = daysBetween(ms, nowMs);
    if (days <= 0) return clock(ms);
    if (days === 1) return i18n.t("time.yesterday", { ns: "chat" });
    if (days < 7) return new Date(ms).toLocaleDateString(i18n.language, { weekday: "long" });
    const sameYear = new Date(ms).getFullYear() === new Date(nowMs).getFullYear();
    return new Date(ms).toLocaleDateString(i18n.language, {
      year: sameYear ? undefined : "numeric",
      month: "numeric",
      day: "numeric",
    });
  }

  /** A full date and time, for details ("read at", call history). */
  function dateTime(ms: number): string {
    return new Date(ms).toLocaleString(i18n.language, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return { clock, dayLabel, listTime, dateTime };
}

/** A length of time as a player shows it: 0:07, 3:25, 1:02:03. */
export function playTime(seconds: number): string {
  return durationClock(Math.round(seconds));
}
