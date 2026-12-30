import type { QueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import { subjectTopic } from "@tokuly/core/engagement";
import { followDraftedNotes } from "@tokuly/core/notes/drafted";
import { cardTopics } from "#/features/engagement/live";
import { onDraftsChange, readAll } from "#/lib/drafts";
import { realtime } from "#/lib/realtime";
import { readCardAgain } from "./api";

/** What was typed over a note goes with it, whatever page is open when it is deleted. Returns what ends it. */
export const followDrafted = (queryClient: QueryClient, userId: string): (() => void) =>
  followDraftedNotes({
    connection: realtime(),
    topics: cardTopics,
    topicOf: (noteId) => subjectTopic(common.SubjectType.NOTE, noteId),
    keys: () =>
      Object.entries(readAll(userId))
        .sort(([, a], [, b]) => b.savedAt - a.savedAt)
        .map(([key]) => key),
    onChange: onDraftsChange,
    readAgain: (noteId) => void readCardAgain(queryClient, noteId),
  });
