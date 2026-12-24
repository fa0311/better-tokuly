import type { LinkTarget } from "#/seams/links";

export default [
  { path: /^\/moments\/calendar\/?$/, screen: () => "/moments/calendar" },
  // The year's page: `/moments/year` on the web, `/moments/recap` in older links.
  { path: /^\/moments\/(recap|year)\/?$/, screen: () => "/moments/recap" },
  { path: /^\/moments\/friends\/?$/, screen: () => "/moments/friends" },
  // The web's capture screen is the app's first moments screen.
  { path: /^\/moments(\/camera)?\/?$/, screen: () => "/moments" },
  // One moment by its ID: what a reaction's notification and a shared link carry.
  {
    path: /^\/moments\/([0-9a-f]{8}-[0-9a-f-]{27})\/?$/i,
    screen: (match) => `/moments/friends/${match[1]}`,
  },
  // The 2-second vlog: its screen, and one vlog by its ID (what a reply's notification carries).
  { path: /^\/vlog\/?$/, screen: () => "/vlog" },
  { path: /^\/vlog\/new\/?$/, screen: () => "/vlog/new" },
  {
    path: /^\/vlog\/([0-9a-f]{8}-[0-9a-f-]{27})\/?$/i,
    screen: (match) => `/vlog/${match[1]}`,
  },
] satisfies LinkTarget[];
