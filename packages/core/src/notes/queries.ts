import type { notes } from "@tokuly/api";
import { type ClientSource, nextCursor } from "../query";
import { notesKeys } from "./keys";
import { PAGE_SIZE } from "./timeline";

type Notes = ClientSource<typeof notes.NoteService>;
type Page = { pageParam: string };

/** Query options of notes. Each app adds `enabled` and its hooks around them. */
export const noteQueries = {
  /** A note in its conversation: the notes it answers, itself, and its replies oldest first. */
  thread: (client: Notes, noteId: string) => ({
    queryKey: notesKeys.thread(noteId),
    queryFn: ({ pageParam }: Page) =>
      client().getNoteThread({ noteId, page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The notes that quote a note, newest first. */
  quotes: (client: Notes, noteId: string) => ({
    queryKey: notesKeys.quotes(noteId),
    queryFn: ({ pageParam }: Page) =>
      client().listNoteQuotes({ noteId, page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** Hashtags starting with `prefix`, most used first: completion while writing. */
  hashtagSearch: (client: Notes, prefix: string) => ({
    queryKey: notesKeys.hashtagSearch(prefix),
    queryFn: async () => (await client().searchHashtags({ prefix, limit: 8 })).hashtags,
    staleTime: 60_000,
  }),

  /** The posting rules and whether the viewer agreed to the version in force. */
  rules: (client: Notes) => ({
    queryKey: notesKeys.rules,
    queryFn: () => client().getNoteRules({}),
    staleTime: 5 * 60_000,
  }),

  /** How many saw one of the viewer's notes, by the hour, and what they did. */
  analytics: (client: Notes, noteId: string) => ({
    queryKey: notesKeys.analytics(noteId),
    queryFn: () => client().getNoteAnalytics({ noteId }),
  }),
};
