import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The quest home (missions), the badges (the collection and one badge,
 * `/quest/badges/<key>`: a badge unlocked, a badge a friend sent), the
 * rankings, the streaks, the XP guide (`?tab=history`), the showcase and a
 * player's quest page open here. The settings stay on the web screens, signed in.
 */
export default [
  { path: /^\/quest\/?$/, screen: () => "/quest" },
  { path: /^\/quest\/badges\/?$/, screen: () => "/quest/badges" },
  { path: /^\/quest\/badges\/([^/]+)$/, screen: (match) => `/quest/badges/${match[1]}` },
  { path: /^\/quest\/ranking\/?$/, screen: () => "/quest/ranking" },
  { path: /^\/quest\/streaks\/?$/, screen: () => "/quest/streaks" },
  { path: /^\/quest\/(xp|showcase)\/?$/, screen: (match) => `/quest/${match[1]}` },
  { path: /^\/quest\/u\/([^/]+)\/?$/, screen: (match) => `/quest/u/${match[1]}` },
  { path: /^\/quest\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
