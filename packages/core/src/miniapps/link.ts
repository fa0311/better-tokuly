/**
 * What an address of a mini app is. Apart from the rest, so that a page that only asks whether a
 * link is one does not load the bridge.
 */

import { isOwnLink } from "../links/own";

/** Where a mini app opens inside Tokuly, and what it opens with. */
export interface MiniAppLink {
  appId: string;
  /** A card's or a command's path on the mini app's origin; empty for its launch URL. */
  path: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Reads a link to a mini app in a message: `<webOrigin>/miniapps/<id>[?p=…]`
 * or the same path alone. Anything else (another site, another page) is not one.
 */
export function readMiniAppLink(href: string, webOrigin: string): MiniAppLink | undefined {
  let url: URL;
  try {
    url = new URL(href, webOrigin);
  } catch {
    return undefined;
  }
  if (!isOwnLink(url.href, webOrigin)) return undefined;
  const match = /^\/miniapps\/([^/]+)\/?$/.exec(url.pathname);
  const appId = match?.[1] ?? "";
  if (!UUID.test(appId)) return undefined;
  return { appId: appId.toLowerCase(), path: url.searchParams.get("p") ?? "" };
}

/** The first of these addresses that opens a mini app: the one whose card is shown under them. */
export function firstMiniAppOf(
  hrefs: readonly string[],
  webOrigin: string,
): MiniAppLink | undefined {
  for (const href of hrefs) {
    const link = readMiniAppLink(href, webOrigin);
    if (link) return link;
  }
  return undefined;
}
