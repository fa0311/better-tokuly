import type { notes } from "@tokuly/api";
import type { ClientSource } from "../query";
import { notesKeys } from "./keys";

type Notes = ClientSource<typeof notes.NoteService>;

/** A hashtag many people use right now, with its place in the ranking. */
export type TrendingTag = notes.TrendingHashtag & { hashtag: notes.Hashtag };

/** The language of the trends a reader sees: their app language when it has a ranking of its own. */
export const trendLanguage = (language: string): string =>
  language.startsWith("ja") ? "ja" : language.startsWith("en") ? "en" : "";

/** What people talk about right now, beside everyone's notes. */
export const trendingQueries = {
  /** Hashtags many different people are using, best first. */
  hashtags: (client: Notes, limit = 10) => ({
    queryKey: [...notesKeys.trending, limit] as const,
    queryFn: async () =>
      (await client().listTrendingHashtags({ limit })).hashtags.filter(
        (entry): entry is TrendingTag => entry.hashtag !== undefined,
      ),
    // The server recomputes the ranking every few minutes.
    staleTime: 3 * 60_000,
  }),
  /** Notes getting attention, in the reader's language. */
  notes: (client: Notes, appLanguage: string) => {
    const language = trendLanguage(appLanguage);
    return {
      queryKey: notesKeys.trendingNotes(language),
      queryFn: async () => (await client().listTrendingNotes({ language, limit: 5 })).notes,
      staleTime: 60_000,
    };
  },
};
