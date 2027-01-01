import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { common, identity, notes, social } from "@tokuly/api";
import { isCloseFriends } from "@tokuly/core/friends";
import {
  antennaQueries,
  freshTimelinePage,
  listQueries,
  noteLoader,
  noteQueries,
  noteQuery,
  notesKeys,
  notesOfThread,
  notesOfTimeline,
  PAGE_SIZE,
  type TimelineClients,
  type TimelineSource,
  timelineQuery,
  trendingQueries,
  withReactions,
} from "@tokuly/core/notes";
import { nextCursor } from "@tokuly/core/query";
import { useTranslation } from "react-i18next";
import { loadEngagement } from "#/features/engagement/data";
import { asAccount } from "#/features/session/as-account";
import { dropDraftsOf } from "#/features/session/drafts";
import { api } from "#/lib/api";

export { asAccount };

/**
 * Notes in the query cache. Timelines, the cache edits and the rules of a
 * note are `@tokuly/core/notes`; this file wires them to the phone's API
 * client. Every query lives in the signed-in tree's cache, so another
 * account never sees these.
 */
export const noteClient = () => api().service(notes.NoteService);
export const draftClient = () => api().service(notes.NoteDraftService);
export const listClient = () => api().service(notes.NoteListService);
export const antennaClient = () => api().service(notes.AntennaService);
export const muteClient = () => api().service(notes.NoteMuteService);

/** One note by ID; `null` when it is gone or hidden. Requests of the same moment share one `BatchGetNotes` call. */
export const loadNote = noteLoader(noteClient);

const timelineClients: TimelineClients = {
  notes: noteClient,
  lists: listClient,
  antennas: antennaClient,
};

/** The newest page of a timeline, read now: what goes on top of the one on screen. */
export const freshPage = (queryClient: QueryClient, source: TimelineSource) =>
  freshTimelinePage(queryClient, loadEngagement, timelineClients, source);

export function useTimeline(source: TimelineSource) {
  return useInfiniteQuery(
    withReactions(loadEngagement, timelineQuery(timelineClients, source), notesOfTimeline),
  );
}

/** A note in its conversation: the notes it answers, itself, and its replies oldest first (paged). */
export function useThread(noteId: string) {
  return useInfiniteQuery(
    withReactions(loadEngagement, noteQueries.thread(noteClient, noteId), notesOfThread),
  );
}

/** The notes that quote a note, newest first. */
export function useQuotes(noteId: string, enabled: boolean) {
  return useInfiniteQuery({
    ...withReactions(
      loadEngagement,
      noteQueries.quotes(noteClient, noteId),
      (answer) => answer.notes,
    ),
    enabled,
  });
}

/** One note; `null` when it is gone or hidden. Kept current by the same live updates as timelines. */
export function useNote(noteId: string | undefined) {
  return useQuery({
    ...noteQuery(
      loadEngagement,
      noteId ?? "",
      async (id) => (await noteClient().getNote({ noteId: id })).note ?? null,
    ),
    enabled: Boolean(noteId),
  });
}

/** The posting rules and whether the viewer agreed to the version in force. */
export function useNoteRules() {
  return useQuery(noteQueries.rules(noteClient));
}

/** Hashtags starting with `prefix`, most used first: completion while writing. */
export function useHashtagSearch(prefix: string, enabled: boolean) {
  return useQuery({ ...noteQueries.hashtagSearch(noteClient, prefix), enabled });
}

/** The hashtags people use most right now, best first. */
export const useTrendingHashtags = (enabled = true) =>
  useQuery({ ...trendingQueries.hashtags(noteClient), enabled });

/** Notes people talk about right now, in the reader's language. */
export function useTrendingNotes() {
  const { i18n } = useTranslation();
  // Read again by a pull, never under the reader's eyes as the app comes back.
  return useQuery({
    ...withReactions(
      loadEngagement,
      trendingQueries.notes(noteClient, i18n.language),
      (read) => read,
    ),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

/** Who an `@` being typed may mean: friends before anything is typed, then people found by it. */
export function useMentionSearch(query: string, enabled: boolean) {
  return useQuery({
    queryKey: ["notes", "mention-search", query] as const,
    queryFn: async () => {
      if (!query)
        return (
          await api()
            .service(social.FriendService)
            .listFriends({ page: { limit: 6 } })
        ).friends.flatMap((friend) => (friend.user ? [friend.user] : []));
      return (
        await api()
          .service(identity.ProfileService)
          .searchUsers({ query, page: { limit: 6 } })
      ).results.flatMap((result) => (result.user ? [result.user] : []));
    },
    enabled,
    staleTime: 30_000,
  });
}

/** The viewer's drafts (scheduled ones too), most recently changed first. */
export function useDrafts(scheduledOnly: boolean) {
  return useInfiniteQuery({
    queryKey: [...notesKeys.drafts, scheduledOnly] as const,
    queryFn: ({ pageParam }) =>
      draftClient().listDrafts({ scheduledOnly, page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

export function useDraft(draftId: string | undefined) {
  return useQuery({
    queryKey: [...notesKeys.drafts, "one", draftId ?? ""] as const,
    queryFn: async () => (await draftClient().getDraft({ draftId: draftId ?? "" })).draft ?? null,
    enabled: Boolean(draftId),
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export const useList = (listId: string) => useQuery(listQueries.list(listClient, listId));

export const useAntennas = () => useQuery(antennaQueries.mine(antennaClient));

export const useAntenna = (antennaId: string) =>
  useQuery(antennaQueries.antenna(antennaClient, antennaId));

/**
 * Who a note goes to when nothing is picked: the account's own setting, so the
 * composer can say it.
 * The note is still sent without an audience: the server applies the setting.
 */
export function useDefaultAudience() {
  return useQuery({
    queryKey: [...notesKeys.all, "default-audience"] as const,
    queryFn: async () => {
      const { settings } = await api().service(identity.AccountService).getSettings({});
      return {
        visibility: settings?.privacy?.defaultNoteVisibility || common.Visibility.FOLLOWERS,
      };
    },
    staleTime: 60_000,
  });
}

/** The viewer's custom circles (close friends has its own choice): audiences of a note. */
export function useCustomCircles(enabled: boolean) {
  return useQuery({
    queryKey: notesKeys.circles,
    queryFn: async () =>
      (await api().service(social.CircleService).listCircles({})).circles.filter(
        (circle) => !isCloseFriends(circle),
      ),
    enabled,
    staleTime: 60_000,
  });
}

// ───────────────────────────── Deleted notes ─────────────────────────────

/**
 * Notes known to be gone (deleted here, or announced as deleted over
 * realtime): lists hide them without anyone rewriting cached pages. Kept in
 * the query cache, so they belong to the account that learnt of them.
 */
const DELETED = ["notes-deleted"] as const;

export function markNoteDeleted(queryClient: QueryClient, noteId: string): void {
  queryClient.setQueryData<readonly string[]>(DELETED, (ids = []) =>
    ids.includes(noteId) ? ids : [...ids, noteId],
  );
  dropDraftsOf("note", noteId);
}

/** The IDs of the notes known to be gone. */
export function useDeletedNotes(): ReadonlySet<string> {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: DELETED,
    queryFn: () => queryClient.getQueryData<readonly string[]>(DELETED) ?? [],
    initialData: [] as readonly string[],
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    select: (ids) => new Set(ids),
  });
  return data;
}
