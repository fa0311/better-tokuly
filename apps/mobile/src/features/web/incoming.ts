import { appHasScreen, isOwnLink, ownLinkPath } from "@tokuly/core/links";
import { SERVER_URL } from "#/lib/config";
import { carriesWords, screenFor } from "#/seams/links";
import { webScreenHref } from "./web-href";

/**
 * Where a page of the web (`link`: its path, with its query) is in the app: the screen a
 * feature claims for it (`#/seams/links`), else, in an area the app has screens for, the page
 * itself in the web view (a deeper page of that area the app has not built: never a dead end),
 * else `null`. For a path the router has no route for (`app/+not-found.tsx`).
 */
export function routeOf(link: string): string | null {
  return screenFor(link) ?? (appHasScreen(link) ? webScreenHref(link) : null);
}

/**
 * What the router opens for a link that opened the app from outside (`app/+native-intent.tsx`).
 *
 * An address of the server the phone handed over (`https://<server>/chat/abc`: Android App
 * Links, iOS Universal Links) names a page of the web: the screen a feature claims for it,
 * else its path, which the router knows or `+not-found` reads. An address of another site than
 * the server in use is not this account's content: the app's start.
 *
 * The app's own address (`tokuly://chat/abc`: the web's 「アプリで開く」, a test, a debug tool)
 * is the router's as it came: its routes first, and a page of the web that is not one of them
 * through `+not-found`, the same way. Except the address the system's share sheet opens the app
 * with: that is the share chooser. And an address with a person's words in it (`takesWords`), which
 * the router would cut at a `#`.
 */
export function incomingRoute(url: string, origin = SERVER_URL): string {
  // The system's share sheet (`expo-sharing`): the chooser of where it goes on.
  if (/^[a-z][a-z0-9+.-]*:\/\/expo-sharing\b/i.test(url)) return "/share";
  if (!/^https?:\/\//i.test(url)) {
    const link = url.replace(/^[a-z][a-z0-9+.-]*:\/\/\/?/i, "/");
    return carriesWords(link) ? (screenFor(link) ?? url) : url;
  }
  if (!origin || !isOwnLink(url, origin)) return "/";
  const link = ownLinkPath(url);
  return screenFor(link) ?? link;
}
