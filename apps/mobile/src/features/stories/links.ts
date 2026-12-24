import type { LinkTarget } from "#/seams/links";

export default [
  { path: /^\/stories\/archive\/?$/, screen: () => "/stories/archive" },
  // A story where notifications, the feed and reports point to it.
  {
    path: /^\/stories\/([^/]+)\/?$/,
    screen: (match) => `/stories/story/${match[1]}`,
  },
] satisfies LinkTarget[];
