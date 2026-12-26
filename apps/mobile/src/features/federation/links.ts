import type { LinkTarget } from "#/seams/links";

/**
 * The server's page of an account elsewhere (what a reply, a mention and a move in the notifications
 * open), and moving one's own account, where the news of one that did not go through leads.
 */
export default [
  { path: /^\/settings\/move\/?$/, screen: () => "/settings/move" },
  { path: /^\/fediverse\/([^/]+)\/?$/, screen: (match) => `/fediverse/${match[1]}` },
] satisfies LinkTarget[];
