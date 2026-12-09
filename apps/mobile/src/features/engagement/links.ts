import type { LinkTarget } from "#/seams/links";

/** `/bookmarks` (with its `?tab=` and `?collection=`) opens the phone's own screen. */
export default [{ path: /^\/bookmarks\/?$/, screen: () => "/bookmarks" }] satisfies LinkTarget[];
