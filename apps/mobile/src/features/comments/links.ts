import type { LinkTarget } from "#/seams/links";

export default [
  { path: /^\/settings\/comments$/, screen: () => "/settings/comments" },
] satisfies LinkTarget[];
