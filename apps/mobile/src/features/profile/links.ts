import type { LinkTarget } from "#/seams/links";

/** `/me` is the じぶん tab; a person's page and their follow lists open over the tabs. */
export default [
  { path: /^\/me\/?$/, screen: () => "/me" },
  { path: /^\/u\/([^/]+)$/, screen: (match) => `/u/${match[1]}` },
  {
    path: /^\/u\/([^/]+)\/(followers|following|mutuals|known-followers)$/,
    screen: (match) => `/u/${match[1]}/follows?tab=${match[2]}`,
  },
] satisfies LinkTarget[];
