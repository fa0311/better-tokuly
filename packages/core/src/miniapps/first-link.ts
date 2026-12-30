/**
 * The mini app a text links to. Apart from the rest, so that a page that shows or names a mini app
 * does not load linkify.
 */

import { findLinks } from "../links";
import { type MiniAppLink, readMiniAppLink } from "./model";

/** The first link to a mini app in a text (a message, a post): the one whose card is shown under it. */
export function firstMiniAppLink(text: string, webOrigin: string): MiniAppLink | undefined {
  for (const { url } of findLinks(text)) {
    const link = readMiniAppLink(url, webOrigin);
    if (link) return link;
  }
  return undefined;
}
