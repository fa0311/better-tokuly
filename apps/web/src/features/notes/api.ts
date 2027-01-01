import { type QueryClient, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import {
  loadTimelinePage,
  noteLoader,
  noteQueries,
  noteSubject,
  notesKeys,
  readCardAgain as readAgain,
  type TimelineClients,
  type TimelinePage,
  type TimelineSource,
  timelineQuery,
  trendingQueries,
} from "@tokuly/core/notes";
import { create as createStore } from "zustand";
import { prefetchEngagement } from "#/features/engagement/api";
import { api } from "#/lib/api";
import { dropDraftsOf } from "#/lib/drop-drafts";

export const noteClient = () => api().service(notes.NoteService);
export const draftClient = () => api().service(notes.NoteDraftService);
export const muteClient = () => api().service(notes.NoteMuteService);

const timelineClients: TimelineClients = {
  notes: noteClient,
  lists: () => api().service(notes.NoteListService),
  antennas: () => api().service(notes.AntennaService),
};

/**
 * Waits until the reactions to `read` are known. A card takes no row for reactions where nobody reacted
 * (`ReactionChips`), so one drawn before that grows by it under who reads it, and the list with it. Reactions that
 * cannot be read hold no note back.
 */
const reactionsTo = (queryClient: QueryClient, read: readonly (notes.Note | null | undefined)[]) =>
  prefetchEngagement(
    queryClient,
    read.flatMap((note) => (note && !note.remote ? [noteSubject(note.id)] : [])),
  );

/** The query of notes that are drawn as cards: it answers once the reactions to them are known too. */
export function withReactions<Query extends { queryFn(context: never): Promise<unknown> }>(
  query: Query,
  notesOf: (
    answer: Awaited<ReturnType<Query["queryFn"]>>,
  ) => readonly (notes.Note | null | undefined)[],
): Query {
  return {
    ...query,
    async queryFn(context: never) {
      const answer = (await query.queryFn(context)) as Awaited<ReturnType<Query["queryFn"]>>;
      await reactionsTo((context as { client: QueryClient }).client, notesOf(answer));
      return answer;
    },
  };
}

const notesOfTimeline = ({ entries, pinnedNotes = [] }: TimelinePage) => [
  ...pinnedNotes,
  ...entries.map(({ note }) => note),
];

/** Reads the newest page of a timeline: what goes on top of the one on screen. */
export async function freshPage(
  queryClient: QueryClient,
  source: TimelineSource,
): Promise<TimelinePage> {
  const page = await loadTimelinePage(timelineClients, source, "");
  await reactionsTo(queryClient, notesOfTimeline(page));
  return page;
}

/** A timeline, newest first, paged (`timelineQuery`). */
export function useTimeline(source: TimelineSource, enabled = true) {
  return useInfiniteQuery({
    ...withReactions(timelineQuery(timelineClients, source), notesOfTimeline),
    enabled,
  });
}

/** A note in its conversation: the notes it answers, itself, and its replies oldest first (paged). */
export function useThread(noteId: string) {
  return useInfiniteQuery(
    withReactions(noteQueries.thread(noteClient, noteId), ({ ancestors, note, replies }) => [
      ...ancestors,
      note,
      ...replies,
    ]),
  );
}

/** Quote notes of a note, newest first. */
export function useQuotes(noteId: string, enabled = true) {
  return useInfiniteQuery({
    ...withReactions(noteQueries.quotes(noteClient, noteId), (answer) => answer.notes),
    enabled,
  });
}

// ───────────────────────────── Single notes, batched ─────────────────────────────

/** One note by ID; `null` when it is gone or hidden. Requests of the same moment share one `BatchGetNotes` call. */
export const loadNote = noteLoader(noteClient);

/** A note shown outside a timeline (a saved note, a feed card). Kept current by the same live updates as timelines. */
export function useNote(noteId: string, enabled = true) {
  return useQuery({
    ...withReactions(
      { queryKey: notesKeys.note(noteId), queryFn: () => loadNote(noteId) },
      (note) => [note],
    ),
    enabled: enabled && Boolean(noteId),
    staleTime: 60_000,
  });
}

// ───────────────────────────── Deleted notes ─────────────────────────────

/**
 * Notes known to be gone (deleted here, or announced as deleted over
 * realtime). Lists hide them and quote embeds show them as unavailable
 * without anyone rewriting cached pages.
 */
export const useDeletedNotes = createStore<{ ids: ReadonlySet<string> }>(() => ({
  ids: new Set(),
}));

export function markNoteDeleted(noteId: string): void {
  const { ids } = useDeletedNotes.getState();
  if (ids.has(noteId)) return;
  useDeletedNotes.setState({ ids: new Set(ids).add(noteId) });
  dropDraftsOf("note", noteId);
}

export function useIsDeleted(noteId: string | undefined): boolean {
  return useDeletedNotes((state) => (noteId ? state.ids.has(noteId) : false));
}

/** A note is read again (its topic took effect or was refused, a push asks for it), and hidden when it is gone. */
export const readCardAgain = (queryClient: QueryClient, noteId: string): Promise<void> =>
  readAgain(queryClient, loadNote, noteId, markNoteDeleted);

/** Nothing known to be deleted anymore: the next account starts clean. */
export function resetDeletedNotes(): void {
  useDeletedNotes.setState({ ids: new Set() });
}

// ───────────────────────────── Hashtags ─────────────────────────────

/** Hashtags many different people are using right now, best first. */
export const useTrendingHashtags = () => useQuery(trendingQueries.hashtags(noteClient));

/** Hashtags starting with `prefix`, most used first: completion while writing. */
export function useHashtagSearch(prefix: string, enabled: boolean) {
  return useQuery({ ...noteQueries.hashtagSearch(noteClient, prefix), enabled });
}
