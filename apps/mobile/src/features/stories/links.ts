import type { LinkTarget } from "#/seams/links";

export default [
  { path: /^\/stories\/archive\/?$/, screen: () => "/stories/archive" },
] satisfies LinkTarget[];
