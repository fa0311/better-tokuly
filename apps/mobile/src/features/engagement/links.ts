import type { LinkTarget } from "#/seams/links";

/** `/bookmarks` (with its `?tab=`, `?collection=` and `?kind=`), the collections and the reaction settings open the phone's own screens. */
export default [
  { path: /^\/bookmarks\/?$/, screen: () => "/bookmarks" },
  { path: /^\/collections\/?$/, screen: () => "/collections" },
  { path: /^\/collections\/([^/]+)$/, screen: (match) => `/collections/${match[1]}` },
  { path: /^\/settings\/reactions$/, screen: () => "/settings/reactions" },
] satisfies LinkTarget[];
