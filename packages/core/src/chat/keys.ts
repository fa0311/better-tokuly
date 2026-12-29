import type { chat } from "@tokuly/api";

/** The three lists a conversation can be in. */
export type ListFilter = "inbox" | "requests" | "archived";

/** Query keys of the chat domain. */
export const chatKeys = {
  all: ["chat"] as const,
  capabilities: ["chat", "capabilities"] as const,
  unread: ["chat", "unread"] as const,
  /** The viewer's own AI assistant settings. */
  assistSettings: ["chat", "assist-settings"] as const,
  /** Prefix of the three conversation lists. */
  lists: ["chat", "list"] as const,
  list: (filter: ListFilter) => ["chat", "list", filter] as const,
  /** Prefix of every single-conversation entry. */
  conversations: ["chat", "conversation"] as const,
  conversation: (id: string) => ["chat", "conversation", id] as const,
  /** Prefix of every message window. */
  timelines: ["chat", "timeline"] as const,
  timeline: (id: string) => ["chat", "timeline", id] as const,
  /** Prefix of every store of personas. */
  personaStores: ["chat", "personas"] as const,
  /** How the personas of an anonymous group look, by ID (`./personas`). */
  personas: (id: string) => ["chat", "personas", id] as const,
  members: (id: string) => ["chat", "members", id] as const,
  /** What Tokuly Bot remembers about the person. */
  botMemories: ["chat", "botMemories"] as const,
  /** What a conversation's members ask of Tokuly Bot there. */
  botInstructions: (id: string) => ["chat", "botInstructions", id] as const,
  /** A group's invites, who joined by one, who waits to be let in, and who was removed. */
  invites: (id: string) => ["chat", "invites", id] as const,
  inviteUses: (inviteId: string) => ["chat", "inviteUses", inviteId] as const,
  joinRequests: (id: string) => ["chat", "joinRequests", id] as const,
  /** The groups the viewer was asked into by name and has not answered. */
  invitations: ["chat", "invitations"] as const,
  /** Who is asked into a group and has not answered. */
  everyInvited: ["chat", "invited"] as const,
  invited: (id: string) => ["chat", "invited", id] as const,
  removedMembers: (id: string) => ["chat", "removedMembers", id] as const,
  /** What an invite code leads to, as the viewer stands towards it. */
  invitePreview: (code: string) => ["chat", "invitePreview", code] as const,
  pinned: (id: string) => ["chat", "pinned", id] as const,
  /** One message, read for what is known of it beyond a list that names it. */
  message: (messageId: string) => ["chat", "message", messageId] as const,
  media: (id: string, filter: chat.SharedMediaFilter) => ["chat", "media", id, filter] as const,
  search: (id: string, query: string) => ["chat", "search", id, query] as const,
  /** The messages found in every conversation, by conversation. */
  searchAll: (query: string) => ["chat", "searchAll", query] as const,
  reactions: (messageId: string, emoji: string) => ["chat", "reactions", messageId, emoji] as const,
  receipts: (messageId: string) => ["chat", "receipts", messageId] as const,
  calls: (missedOnly: boolean) => ["chat", "calls", missedOnly] as const,
  /** A message in another language; one that was edited is another text. */
  translation: ({ id, text }: chat.Message, language: string) =>
    ["chat", "translation", id, language, text] as const,
  suggestions: (id: string, lastSeq: string) => ["chat", "suggestions", id, lastSeq] as const,
};
