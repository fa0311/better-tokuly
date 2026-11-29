import { find } from "linkifyjs";

/**
 * Web addresses in text, found by linkify (trailing punctuation, brackets
 * the link opened, `xhttps://` not a link), for every app and every kind of
 * text: messages, notes, descriptions. Hashtags and mentions are read by
 * each area around the links, as the server reads them.
 *
 * Only `http(s)://` addresses count, never a bare domain, and an address
 * holds only what the server takes as one (`tokuly_notes::text`): printable
 * ASCII except `< > " \` { } | \ ^`. Japanese text right behind a link
 * ("https://…を見て") is not part of it.
 */
export interface FoundLink {
  /** Where it starts and ends in the text (string indices). */
  start: number;
  end: number;
  url: string;
}

const OUTSIDE_LINK = /[^\x21-\x7e]|[<>"`{}|\\^]/g;

export function findLinks(text: string): FoundLink[] {
  // Each character a link cannot hold becomes a space of the same length, so linkify stops
  // there and its indices are the text's.
  const masked = text.replace(OUTSIDE_LINK, (char) => " ".repeat(char.length));
  return find(masked, "url")
    .filter((link) => /^https?:\/\//i.test(link.value))
    .map(({ start, end }) => ({ start, end, url: text.slice(start, end) }));
}
