import type { LinkTarget } from "#/seams/links";

/**
 * The store, the page about a mini app, and a link to a mini app (`?p=` with it), which opens it
 * here without a conversation to share into.
 */
export default [
  { path: /^\/miniapps\/?$/, screen: () => "/miniapps" },
  {
    path: /^\/miniapps\/([0-9a-f-]{36})\/about$/i,
    screen: (match) => `/miniapps/${match[1]!.toLowerCase()}/about`,
  },
  {
    path: /^\/miniapps\/([0-9a-f-]{36})$/i,
    screen: (match) => `/miniapps/${match[1]!.toLowerCase()}`,
  },
  // Where an application that is no mini app sends a person to pay.
  {
    path: /^\/pay\/([0-9a-f-]{36})\/?$/i,
    screen: (match) => `/pay/${match[1]!.toLowerCase()}`,
  },
] satisfies LinkTarget[];
