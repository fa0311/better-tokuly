import type { LinkTarget } from "#/seams/links";

/** What the team decided about the person (`/decisions`), and one of it: where its notice leads. */
export default [
  { path: /^\/decisions\/?$/, screen: () => "/decisions" },
  { path: /^\/decisions\/([^/]+)\/?$/, screen: (match) => `/decisions/${match[1]}` },
] satisfies LinkTarget[];
