import type { LinkTarget } from "#/seams/links";

/**
 * The follow requests have their own screen; everything else under the web's
 * `/friends` (requests, suggestions) is the one friends screen here. The circles (`/circles`)
 * are screens of their own.
 */
export default [
  { path: /^\/invite\/([^/]+)$/, screen: (match) => `/invite/${match[1]}` },
  { path: /^\/circles\/?$/, screen: () => "/circles" },
  { path: /^\/circles\/([^/]+)\/?$/, screen: (match) => `/circles/${match[1]}` },
  { path: /^\/settings\/follows$/, screen: () => "/settings/follows" },
  { path: /^\/friends\/follow-requests\/?$/, screen: () => "/friends/follow-requests" },
  { path: /^\/friends(\/.*)?$/, screen: () => "/friends" },
] satisfies LinkTarget[];
