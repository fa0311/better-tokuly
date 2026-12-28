import type { LinkTarget } from "#/seams/links";

/**
 * The emoji paths: the catalogue, the deck, an emoji's page, sending one in
 * and one's submissions (`emoji.submission_*`).
 */
export default [
  { path: /^\/emoji\/?$/, screen: () => "/emoji" },
  { path: /^\/emoji\/my-deck\/?$/, screen: () => "/emoji?tab=deck" },
  { path: /^\/emoji\/new-emoji\/?$/, screen: () => "/emoji/new-emoji" },
  { path: /^\/emoji\/submissions\/?$/, screen: () => "/emoji/submissions" },
  {
    path: /^\/emoji\/submissions\/([^/]+)\/?$/,
    screen: (match) => `/emoji/submissions/${match[1]}`,
  },
  { path: /^\/emoji\/([^/]+)$/, screen: (match) => `/emoji/${match[1]}` },
] satisfies LinkTarget[];
