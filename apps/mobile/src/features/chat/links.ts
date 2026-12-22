import type { LinkTarget } from "#/seams/links";

/** `/chat` is the トーク tab; a conversation opens over it. The AI assistant's settings are the phone's own. */
export default [
  { path: /^\/chat\/?$/, screen: () => "/chats" },
  { path: /^\/chat\/([^/]+)$/, screen: (match) => `/chat/${match[1]}` },
  { path: /^\/settings\/chat-ai\/?$/, screen: () => "/settings/chat-ai" },
] satisfies LinkTarget[];
