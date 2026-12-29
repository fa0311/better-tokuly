import type { Subject } from "./model";

/** Query keys of the engagement domain. */
export const engagementKeys = {
  all: ["engagement"] as const,
  subjects: ["engagement", "subject"] as const,
  subject: (subject: Subject) => ["engagement", "subject", subject.type, subject.id] as const,
  /** Who reacted, to every subject. */
  reactorLists: ["engagement", "reactors"] as const,
  /** Who reacted to one, all of them and by emoji. */
  reactorsOf: (subject: Subject) => ["engagement", "reactors", subject.type, subject.id] as const,
  reactors: (subject: Subject, emoji: string) =>
    ["engagement", "reactors", subject.type, subject.id, emoji] as const,
  myReactions: ["engagement", "my-reactions"] as const,
  reactionSettings: ["engagement", "reaction-settings"] as const,
  collections: ["engagement", "collections"] as const,
  collectionsFor: (subject: Subject) =>
    ["engagement", "collections", "for", subject.type, subject.id] as const,
  collection: (collectionId: string) => ["engagement", "collections", "one", collectionId] as const,
  publicCollections: (userId: string) => ["engagement", "collections", "of", userId] as const,
  bookmarks: ["engagement", "bookmarks"] as const,
  bookmarkList: (collectionId: string, kind = "") =>
    ["engagement", "bookmarks", collectionId, kind] as const,
  reports: ["engagement", "reports"] as const,
  shareStats: (subject: Subject) =>
    ["engagement", "share-stats", subject.type, subject.id] as const,
};
