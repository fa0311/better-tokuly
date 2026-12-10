import type { LinkTarget } from "#/seams/links";

/** The update log (`/announcements`, its category in the query) and one announcement open here. */
export default [
  { path: /^\/announcements\/?$/, screen: () => "/announcements" },
  { path: /^\/announcements\/([^/]+)\/?$/, screen: (match) => `/announcements/${match[1]}` },
] satisfies LinkTarget[];
