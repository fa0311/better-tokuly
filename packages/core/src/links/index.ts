import { find } from "linkifyjs";
import { mayHaveOwnLink, withAsciiHosts } from "./names";
import { isOwnLink } from "./own";

export { mayHaveOwnLink } from "./names";
export { hostOf, isOwnLink, ownLinkPath } from "./own";
export { safeHref, safeImageSrc } from "./safe";

/**
 * Web addresses in text, found by linkify (trailing punctuation, brackets
 * the link opened, `xhttps://` not a link), for every app and every kind of
 * text: messages, notes, descriptions. Hashtags and mentions are read by
 * each area around the links, as the server reads them.
 *
 * Only `http(s)://` addresses count, never a bare domain, and an address
 * holds only what the server's finder (the `linkify` crate, on ASCII
 * runs) takes as one: printable ASCII, and never `< > " \` |`, the
 * characters RFC 3986 leaves out of addresses that the crate always stops
 * at. linkifyjs would take both into a link. Japanese text right behind a
 * link ("https://…を見て") is not part of it. The host is the exception: it
 * may be written in any alphabet (`./names`).
 */
export interface FoundLink {
  /** Where it starts and ends in the text (string indices). */
  start: number;
  end: number;
  url: string;
}

const OUTSIDE_LINK = /[^\x21-\x7e]|[<>"`|]/g;

export function findLinks(text: string): FoundLink[] {
  // Each character a link cannot hold becomes a space of the same length, so linkify stops
  // there and its indices are the text's.
  const masked = withAsciiHosts(text).replace(OUTSIDE_LINK, (char) => " ".repeat(char.length));
  return find(masked, "url")
    .filter((link) => /^https?:\/\//i.test(link.value))
    .map(({ start, end }) => ({ start, end, url: text.slice(start, end) }));
}

/**
 * The first link of a text that is an address of this instance, if any: the one that gets a card.
 * Most texts have none, and cost one search.
 */
export function firstOwnLink(text: string, origin: string): string | undefined {
  if (!mayHaveOwnLink(text, origin)) return undefined;
  return findLinks(text).find((link) => isOwnLink(link.url, origin))?.url;
}

export { APP_PATHS, appHasScreen, appUrl } from "./app";
