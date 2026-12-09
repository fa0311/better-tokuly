import type { LinkTarget } from "#/seams/links";

/** `/chat` is the トーク tab; a conversation opens over it. */
export default [
  { path: /^\/chat\/?$/, screen: () => "/chats" },
  { path: /^\/chat\/([^/]+)$/, screen: (match) => `/chat/${match[1]}` },
] satisfies LinkTarget[];
