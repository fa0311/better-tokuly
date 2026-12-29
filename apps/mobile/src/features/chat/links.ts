import type { LinkTarget } from "#/seams/links";

/** `/chat` is the トーク tab; a conversation opens over it, and so does an invite to a group. The AI assistant's settings are the phone's own. */
export default [
  { path: /^\/chat\/?$/, screen: () => "/chats" },
  { path: /^\/chat\/([^/]+)$/, screen: (match) => `/chat/${match[1]}` },
  { path: /^\/chat\/([^/]+)\/info$/, screen: (match) => `/chat/${match[1]}/info` },
  { path: /^\/join\/group\/([^/]+)$/, screen: (match) => `/chat/join/${match[1]}` },
  { path: /^\/settings\/chat-ai\/?$/, screen: () => "/settings/chat-ai" },
  { path: /^\/settings\/chat-ai\/memory\/?$/, screen: () => "/settings/chat-ai-memory" },
] satisfies LinkTarget[];
