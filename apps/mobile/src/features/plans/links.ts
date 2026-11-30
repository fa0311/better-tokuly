import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/** What else lives under `/plans` on the web, by its first segment. */
const WEB_PAGES = ["free", "countdowns", "anniversaries", "calendar"];

/**
 * The plans list, a new plan, every plan (`/plans/<id>`: an invitation, a
 * change, a reminder) and the date polls (`/plans/polls`, a poll by its ID or
 * its link) open here. The rest of "あそぶ" — ひま, countdowns and counters,
 * the calendar — is the web's: it opens in the web view, signed in.
 */
export default [
  { path: /^\/plans\/?$/, screen: () => "/plans" },
  { path: /^\/plans\/new$/, screen: () => "/plans/new" },
  { path: /^\/plans\/polls\/?$/, screen: () => "/plans/polls" },
  { path: /^\/plans\/polls\/new$/, screen: () => "/plans/polls/new" },
  { path: /^\/plans\/polls\/([^/]+)$/, screen: (match) => `/plans/polls/${match[1]}` },
  {
    path: new RegExp(`^/plans/(?!(?:${WEB_PAGES.join("|")})$)([^/]+)$`),
    screen: (match) => `/plans/${match[1]}`,
  },
  { path: /^\/plans\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
