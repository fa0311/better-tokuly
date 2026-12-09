import { find } from "linkifyjs";
import appPaths from "./app-paths.json";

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
 * link ("https://…を見て") is not part of it.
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
  const masked = text.replace(OUTSIDE_LINK, (char) => " ".repeat(char.length));
  return find(masked, "url")
    .filter((link) => /^https?:\/\//i.test(link.value))
    .map(({ start, end }) => ({ start, end, url: text.slice(start, end) }));
}

/** Whether `url` is an address of this instance (`origin`: where the app is served from). */
export function isOwnLink(url: string, origin: string): boolean {
  try {
    const link = new URL(url);
    const own = new URL(origin);
    // The scheme does not make another site: a link typed as http:// names the same page.
    return (
      (link.protocol === "http:" || link.protocol === "https:") &&
      link.hostname === own.hostname &&
      link.port === own.port
    );
  } catch {
    return false;
  }
}

/** The path of an address of this instance, for the app's router (`/watch/abc?t=10`). */
export function ownLinkPath(url: string): string {
  try {
    const link = new URL(url);
    return link.pathname + link.search + link.hash;
  } catch {
    return "";
  }
}

/** The first link of a text that is an address of this instance, if any: the one that gets a card. */
export function firstOwnLink(text: string, origin: string): string | undefined {
  return findLinks(text).find((link) => isOwnLink(link.url, origin))?.url;
}

/**
 * The first path segments the app has screens of its own for (`app-paths.json`): what a phone
 * with the app opens there instead of in the browser. One list for the app's build (Android's
 * intent filters), the web's association file for iOS, and the hand-over from a web page. The
 * app's link targets are where it comes from: a test of the app fails when the two differ.
 */
export const APP_PATHS: readonly string[] = appPaths;

/** Whether the app has a screen of its own for `path` (a pathname, or one with a query). */
export function appHasScreen(path: string): boolean {
  const segment = path.match(/^\/([^/?#]*)/)?.[1] ?? "";
  return APP_PATHS.includes(segment);
}

/** The app's own address of a page of this instance (`tokuly://chat/abc`): the hand-over from the web. */
export function appUrl(path: string): string {
  return `tokuly://${path.replace(/^\/+/, "")}`;
}
