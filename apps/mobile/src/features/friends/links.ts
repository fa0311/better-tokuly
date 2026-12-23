import type { LinkTarget } from "#/seams/links";

/**
 * The follow requests have their own screen; everything else under the web's
 * `/friends` is the friends screen here, but its tabs for adding someone (`?tab=find`, `?tab=invite`)
 * are the add-friend screen. The circles (`/circles`)
 * are screens of their own.
 */
export default [
  { path: /^\/invite\/([^/]+)$/, screen: (match) => `/invite/${match[1]}` },
  { path: /^\/circles\/?$/, screen: () => "/circles" },
  { path: /^\/circles\/([^/]+)\/?$/, screen: (match) => `/circles/${match[1]}` },
  { path: /^\/settings\/follows$/, screen: () => "/settings/follows" },
  { path: /^\/friends\/follow-requests\/?$/, screen: () => "/friends/follow-requests" },
  {
    path: /^\/friends(\/.*)?$/,
    screen: (_, link) => (/[?&]tab=(find|invite)\b/.test(link) ? "/add-friend" : "/friends"),
  },
] satisfies LinkTarget[];
