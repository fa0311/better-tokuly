import type { LinkTarget } from "#/seams/links";

/** `/bookmarks` (with its `?tab=` and `?collection=`) and the reaction settings open the phone's own screens. */
export default [
  { path: /^\/bookmarks\/?$/, screen: () => "/bookmarks" },
  { path: /^\/settings\/reactions$/, screen: () => "/settings/reactions" },
] satisfies LinkTarget[];
