import { parseCookie, type SetCookie, stringifySetCookie } from "cookie";

/**
 * The page's own cookies (RFC 6265, through `cookie`). Loaded where one is
 * written or shown, not with every page: a module every page has imports it with
 * `loadNow`. What a page load needs from them the server render hands over
 * (`request-start.ts`).
 */
export function writeCookie(cookie: SetCookie): void {
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in every browser the app supports.
  document.cookie = stringifySetCookie(cookie);
}

/** What a cookie the page may read holds. */
export function readCookie(name: string): string | undefined {
  return parseCookie(document.cookie)[name];
}
