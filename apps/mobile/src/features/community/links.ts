import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * Communities open here: the list, making one, a community, a thread,
 * its members, the staff's pages and an invite (`/join/<code>`; `/join/party/…` and `/join/group/…` are other areas'). The
 * server publishes these addresses.
 */
export default [
  { path: /^\/communities\/?$/, screen: () => "/communities" },
  { path: /^\/communities\/new$/, screen: () => "/new-community" },
  { path: /^\/communities\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
  { path: /^\/g\/([^/]+)\/?$/, screen: (match) => `/g/${match[1]}` },
  { path: /^\/g\/([^/]+)\/t\/([^/]+)$/, screen: (match) => `/g/${match[1]}/t/${match[2]}` },
  { path: /^\/g\/([^/]+)\/members$/, screen: (match) => `/g/${match[1]}/members` },
  // Where a community's plan was when it was an event: it kept its ID.
  { path: /^\/g\/[^/]+\/events\/([^/]+)$/, screen: (match) => `/plans/${match[1]}` },
  { path: /^\/g\/([^/]+)\/manage\/?$/, screen: (match) => `/g/${match[1]}/manage` },
  {
    path: /^\/g\/([^/]+)\/manage\/([^/]+)$/,
    screen: (match) => `/g/${match[1]}/manage/${match[2]}`,
  },
  { path: /^\/g\/[^/]+\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
  { path: /^\/join\/(?!(?:party|group)$)([^/]+)$/, screen: (match) => `/g/join/${match[1]}` },
] satisfies LinkTarget[];
