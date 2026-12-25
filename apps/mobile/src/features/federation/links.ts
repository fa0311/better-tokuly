import type { LinkTarget } from "#/seams/links";

/** The server's page of an account elsewhere: what a reply, a mention and a move in the notifications open. */
export default [
  { path: /^\/fediverse\/([^/]+)\/?$/, screen: (match) => `/fediverse/${match[1]}` },
] satisfies LinkTarget[];
