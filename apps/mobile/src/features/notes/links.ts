import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The server's notes paths: what the phone has opens here; the rest of
 * `/notes` stays the web's, signed in, in the web view.
 */
export default [
  { path: /^\/notes$/, screen: () => "/notes" },
  { path: /^\/settings\/notes$/, screen: () => "/settings/notes" },
  { path: /^\/activity\/?$/, screen: () => "/activity" },
  // The recap of this month, or of the period in its query (`?p=2026-10`)…
  { path: /^\/recap\/?$/, screen: () => "/recap" },
  // …and the address the "your recap is ready" notice carries (`/recap/2026-10`, `/recap/2026`).
  { path: /^\/recap\/([^/]+)\/?$/, screen: (match) => `/recap?p=${match[1]}` },
  { path: /^\/notes\/compose$/, takesWords: true, screen: () => "/notes/compose" },
  { path: /^\/notes\/drafts$/, screen: () => "/notes/drafts" },
  // Earlier addresses: a clip became the collection with its ID.
  { path: /^\/notes\/clips$/, screen: () => "/bookmarks" },
  { path: /^\/notes\/clips\/([^/]+)$/, screen: (match) => `/collections/${match[1]}` },
  { path: /^\/notes\/tags\/([^/]+)$/, screen: (match) => `/notes/tag/${match[1]}` },
  { path: /^\/notes\/channels$/, screen: () => "/notes/channels" },
  { path: /^\/notes\/channels\/([^/]+)$/, screen: (match) => `/notes/channels/${match[1]}` },
  { path: /^\/notes\/lists$/, screen: () => "/notes/lists" },
  { path: /^\/notes\/lists\/([^/]+)$/, screen: (match) => `/notes/lists/${match[1]}` },
  { path: /^\/notes\/antennas$/, screen: () => "/notes/antennas" },
  { path: /^\/notes\/antennas\/([^/]+)$/, screen: (match) => `/notes/antenna/${match[1]}` },
  {
    path: /^\/notes\/(?!channels$|lists$|antennas$)([^/]+)$/,
    screen: (match) => `/notes/${match[1]}`,
  },
  {
    path: /^\/notes(?:\/.*)?$/,
    takesLink: true,
    screen: (_match, link) => webScreenHref(link),
  },
] satisfies LinkTarget[];
