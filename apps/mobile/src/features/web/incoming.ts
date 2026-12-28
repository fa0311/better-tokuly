import { appHasScreen, isOwnLink, ownLinkPath } from "@tokuly/core/links";
import { SERVER_URL } from "#/lib/config";
import { screenFor } from "#/seams/links";
import { isWebScreen, webScreenHref } from "./web-href";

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
 * Links, iOS Universal Links) names a page of the web, and so does the app's own address of it
 * (`tokuly://chat/abc`: the web's 「アプリで開く」, a test, a debug tool): both are read the same
 * way, and open the screen a feature claims for that page. An address of another site than the
 * server in use is not this account's content: the app's start, but for an invite to a room, which
 * says whose it is (`#/features/invites/elsewhere-screen`).
 *
 * What no feature claims goes to the router as it came: it knows the routes only the app has
 * (`tokuly://plans/abc/comments`), and `+not-found` reads the rest. Only the address the
 * system's share sheet opens the app with is neither: that is the share chooser.
 */
export function incomingRoute(url: string, origin = SERVER_URL): string {
  // The system's share sheet (`expo-sharing`): the chooser of where it goes on.
  if (/^[a-z][a-z0-9+.-]*:\/\/expo-sharing\b/i.test(url)) return "/share";
  if (!/^https?:\/\//i.test(url)) {
    const screen = screenFor(url.replace(/^[a-z][a-z0-9+.-]*:\/\/\/?/i, "/"));
    // A route of the app's own may lie where the web view would show the web's area.
    return screen && !isWebScreen(screen) ? screen : url;
  }
  if (!origin || !isOwnLink(url, origin))
    return /^\/join\//.test(ownLinkPath(url)) ? `/elsewhere?url=${encodeURIComponent(url)}` : "/";
  const link = ownLinkPath(url);
  return screenFor(link) ?? link;
}
