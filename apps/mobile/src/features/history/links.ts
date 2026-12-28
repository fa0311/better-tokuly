import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The history opens here (`/history`); a day of it is a day of ふりかえり (`#/features/lookback`).
 * Anything else under `/history` stays on the web screens, signed in.
 */
export default [
  { path: /^\/history\/?$/, screen: () => "/history" },
  {
    path: /^\/history\/(?!\d{4}-\d{2}-\d{2}\/?$).+$/,
    takesLink: true,
    screen: (_match, link) => webScreenHref(link),
  },
] satisfies LinkTarget[];
