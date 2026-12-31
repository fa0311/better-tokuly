/**
 * The mini app a text links to. Apart from the rest, so that a page that shows or names a mini app
 * does not load linkify.
 */

import { findLinks } from "../links";
import { firstMiniAppOf, type MiniAppLink } from "./link";

/** The first link to a mini app in a text (a message, a post, a bio): the one whose card is shown under it. */
export function firstMiniAppLink(text: string, webOrigin: string): MiniAppLink | undefined {
  return firstMiniAppOf(
    findLinks(text).map(({ url }) => url),
    webOrigin,
  );
}
