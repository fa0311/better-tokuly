import appPaths from "./app-paths.json";

// The app's side of this instance's links, in a module of its own: the link finder beside it
// (`./index`) brings linkify, which a page that only hands over to the app must not download.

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
