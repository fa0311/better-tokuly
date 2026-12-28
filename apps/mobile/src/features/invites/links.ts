import type { LinkTarget } from "#/seams/links";

/** A link to a hangout, a space or a study room; those of the other rooms are their areas'. */
export default [
  { path: /^\/join\/room\/([^/]+)$/, screen: (match) => `/room-invite/${match[1]}` },
] satisfies LinkTarget[];
