import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The quest home (missions), the badges (the collection and one badge,
 * `/quest/badges/<key>`: a badge unlocked, a badge a friend sent), the
 * rankings, the streaks and the settings open here. The XP guide, the showcase and a player's
 * quest page stay on the web screens, signed in.
 */
export default [
  { path: /^\/quest\/?$/, screen: () => "/quest" },
  { path: /^\/quest\/badges\/?$/, screen: () => "/quest/badges" },
  { path: /^\/quest\/badges\/([^/]+)$/, screen: (match) => `/quest/badges/${match[1]}` },
  { path: /^\/quest\/ranking\/?$/, screen: () => "/quest/ranking" },
  { path: /^\/quest\/streaks\/?$/, screen: () => "/quest/streaks" },
  { path: /^\/quest\/settings\/?$/, screen: () => "/quest/settings" },
  { path: /^\/quest\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
