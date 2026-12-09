import type { LinkTarget } from "#/seams/links";

export default [
  { path: /^\/u\/([^/]+)$/, screen: (match) => `/u/${match[1]}` },
  {
    path: /^\/u\/([^/]+)\/(followers|following|mutuals|known-followers)$/,
    screen: (match) => `/u/${match[1]}/follows?tab=${match[2]}`,
  },
] satisfies LinkTarget[];
