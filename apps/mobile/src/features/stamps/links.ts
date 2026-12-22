import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The stamp store's paths: the store and its shelves, a pack and the
 * library, and what one creator sells open here. The studio (making, selling)
 * is still the web's.
 */
export default [
  { path: /^\/stamps(?:\/browse)?\/?$/, screen: () => "/stamps" },
  { path: /^\/stamps\/library$/, screen: () => "/stamps/library" },
  {
    path: /^\/stamps\/studio(?:\/.*)?$/,
    takesLink: true,
    screen: (_match, link) => webScreenHref(link),
  },
  { path: /^\/stamps\/creator\/([^/]+)\/?$/, screen: (match) => `/stamps/creator/${match[1]}` },
  { path: /^\/stamps\/([^/]+)$/, screen: (match) => `/stamps/${match[1]}` },
] satisfies LinkTarget[];
