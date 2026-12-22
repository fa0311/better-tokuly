import type { LinkTarget } from "#/seams/links";

/**
 * The stamp store's paths: the store and its shelves, a pack and the
 * library, what one creator sells, and the studio with a pack of its own open here.
 */
export default [
  { path: /^\/stamps(?:\/browse)?\/?$/, screen: () => "/stamps" },
  { path: /^\/stamps\/library$/, screen: () => "/stamps/library" },
  { path: /^\/stamps\/studio\/?$/, screen: () => "/stamps/studio" },
  { path: /^\/stamps\/studio\/([^/]+)\/?$/, screen: (match) => `/stamps/studio/${match[1]}` },
  { path: /^\/stamps\/creator\/([^/]+)\/?$/, screen: (match) => `/stamps/creator/${match[1]}` },
  { path: /^\/stamps\/([^/]+)$/, screen: (match) => `/stamps/${match[1]}` },
] satisfies LinkTarget[];
