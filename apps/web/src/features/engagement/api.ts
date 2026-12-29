import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  answerBookmark,
  changeReaction,
  type Engagement,
  engagementKeys,
  engagementLoader,
  favorPlace as favor,
  type ReactionChange,
  refreshSaved as refreshBookmarks,
  type SavedKind,
  type Subject,
  savedQueries,
  type ViewerReaction,
} from "@tokuly/core/engagement";
import { journal } from "@tokuly/core/query";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { noteOwnReaction } from "./pop-events";

export const reactionClient = () => api().service(engagement.ReactionService);
export const bookmarkClient = () => api().service(engagement.BookmarkService);
export const engagementClient = () => api().service(engagement.EngagementService);
export const reportClient = () => api().service(engagement.ReportService);

// The keys live in `@tokuly/core/engagement`; the folder reads them from here.
export { engagementKeys, refreshBookmarks };

/** The engagement of one subject; calls of one moment travel together. `null` when it is gone or hidden from the caller. */
export const loadEngagement = engagementLoader(engagementClient);

/**
 * Counts and the caller's own reaction and bookmark for a subject. Lists need
 * nothing special: their rows each call this and share one request. The
 * numbers stay live while a control using `useSubjectLive` is on screen; a
 * read goes through the journal, so counts pushed while it was on its way
 * are applied to its answer (`applyCounters`). Rows share one request, so a
 * read that is replaced is not stopped, only no longer counted.
 */
export function useEngagement(subject: Subject | undefined) {
  return useQuery({
    queryKey: subject
      ? engagementKeys.subject(subject)
      : (["engagement", "subject", "none"] as const),
    queryFn: () => loadEngagement(subject!),
    persister: journal,
    enabled: Boolean(subject?.id),
    staleTime: 60_000,
  });
}

/** Loads the engagement of many subjects ahead of their controls rendering (one request per 100). */
export function prefetchEngagement(queryClient: QueryClient, subjects: Subject[]): Promise<void> {
  return Promise.all(
    subjects.map((subject) =>
      queryClient.prefetchQuery({
        queryKey: engagementKeys.subject(subject),
        queryFn: () => loadEngagement(subject),
        persister: journal,
        staleTime: 60_000,
      }),
    ),
  ).then(() => undefined);
}

function patch(
  queryClient: QueryClient,
  subject: Subject,
  update: (current: Engagement) => Engagement,
): void {
  queryClient.setQueryData<Engagement | null>(engagementKeys.subject(subject), (current) =>
    current ? update(current) : current,
  );
}

// ───────────────────────────── Reactions ─────────────────────────────

/** Changes the caller's reactions to a subject, shown at once (`changeReaction`); a refusal is said in a toast. */
export function useReactionChange(subject: Subject): (change: ReactionChange) => Promise<void> {
  const queryClient = useQueryClient();
  return (change) =>
    changeReaction(queryClient, reactionClient(), subject, change, (id, reaction) =>
      noteOwnReaction(subject.type, id, reaction),
    ).catch((error) => void toast.error(errorMessage(error, { namespace: "engagement" })));
}

/**
 * Reacts (`next`) or takes every reaction back (`undefined`). On a subject
 * that takes one reaction per person — most of them — that is all a control
 * needs; `useUnreact` takes back one of several.
 */
export function useReact(subject: Subject): (next: ViewerReaction | undefined) => Promise<void> {
  const change = useReactionChange(subject);
  return (next) => change(next ? { add: next } : { removeAll: true });
}

/** Takes back one reaction of the caller (one emoji of several). */
export function useUnreact(subject: Subject): (reaction: ViewerReaction) => Promise<void> {
  const change = useReactionChange(subject);
  return (reaction) => change({ remove: reaction });
}

/** The caller's settings for reactions to their own content. */
export function useReactionSettings() {
  return useQuery({
    queryKey: engagementKeys.reactionSettings,
    queryFn: async () => (await reactionClient().getReactionSettings({})).settings,
  });
}

/** Saves the caller's reaction settings; a refusal puts the switches back with a toast. */
export function useChangeReactionSettings(): (
  next: Pick<engagement.ReactionSettings, "customEmoji" | "sensitiveEmoji">,
) => Promise<void> {
  const queryClient = useQueryClient();
  return async (next) => {
    const key = engagementKeys.reactionSettings;
    const before = queryClient.getQueryData<engagement.ReactionSettings>(key);
    queryClient.setQueryData(key, (current: engagement.ReactionSettings | undefined) =>
      current ? { ...current, ...next } : current,
    );
    try {
      const response = await reactionClient().updateReactionSettings({ settings: next });
      queryClient.setQueryData(key, response.settings);
      // Rules of the caller's own content follow.
      void queryClient.invalidateQueries({ queryKey: engagementKeys.subjects });
    } catch (error) {
      queryClient.setQueryData(key, before);
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
}

/** Who reacted to a subject, most recent first; `emoji` narrows to one emoji. */
export function useReactors(subject: Subject, emoji: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: engagementKeys.reactors(subject, emoji),
    queryFn: ({ pageParam }) =>
      reactionClient().listReactions({
        subject,
        kind: emoji ? engagement.ReactionKind.EMOJI : engagement.ReactionKind.UNSPECIFIED,
        emoji,
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled,
  });
}

/** Subjects the caller reacted to, most recent first. */
export function useMyReactions() {
  return useInfiniteQuery({
    queryKey: engagementKeys.myReactions,
    queryFn: ({ pageParam }) =>
      reactionClient().listMyReactions({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}

// ───────────────────────────── Bookmarks ─────────────────────────────

/** The caller's collections: everything saved, then お気に入り, then their own. */
export const useCollections = () => useQuery(savedQueries.collections(bookmarkClient));

/** The caller's collections with `containsSubject` filled in for `subject`: the collection chooser. */
export const useCollectionsFor = (subject: Subject) =>
  useQuery(savedQueries.collectionsFor(bookmarkClient, subject));

/** One of the caller's collections, or somebody's public one. */
export const useCollection = (collectionId: string) =>
  useQuery(savedQueries.collection(bookmarkClient, collectionId));

/** The collections `userId` shows to everybody (none is asked for without an ID). */
export const usePublicCollections = (userId: string) =>
  useInfiniteQuery({
    ...savedQueries.publicCollections(bookmarkClient, userId),
    enabled: userId !== "",
  });

/** Saved subjects of a collection (`""` = everything saved), most recently saved first. */
export const useBookmarks = (collectionId: string, kind?: SavedKind) =>
  useInfiniteQuery(savedQueries.list(bookmarkClient, collectionId, kind));

/**
 * Saves a subject (into `collectionId` and everything saved, or only
 * the latter) or removes it (from `collectionId`, or from everywhere
 * when none is named). Returns whether the subject is saved afterwards;
 * `undefined` when the server refused (a toast says why).
 */
export function useBookmark(subject: Subject): {
  save(collectionId?: string): Promise<boolean | undefined>;
  remove(collectionId?: string): Promise<boolean | undefined>;
} {
  const queryClient = useQueryClient();
  const key = engagementKeys.subject(subject);

  const run = async (
    optimistic: boolean | undefined,
    call: () => Promise<{ bookmarked: boolean; bookmarkCount: bigint }>,
  ) => {
    await queryClient.cancelQueries({ queryKey: key, exact: true });
    const before = queryClient.getQueryData<Engagement | null>(key);
    if (optimistic !== undefined) {
      patch(queryClient, subject, (current) =>
        current.bookmarked === optimistic
          ? current
          : {
              ...current,
              bookmarked: optimistic,
              bookmarkCount: Math.max(0, current.bookmarkCount + (optimistic ? 1 : -1)),
            },
      );
    }
    try {
      const result = await answerBookmark(queryClient, subject, before, call());
      void refreshBookmarks(queryClient);
      return result.bookmarked;
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: key, exact: true });
      toast.error(errorMessage(error, { namespace: "engagement" }));
      return undefined;
    }
  };

  return {
    save: (collectionId = "") =>
      run(true, async () => {
        const response = await bookmarkClient().addBookmark({ subject, collectionId });
        return { bookmarked: true, bookmarkCount: response.bookmarkCount };
      }),
    // Leaving one named collection keeps the subject saved; only "everywhere" is shown ahead of the answer.
    remove: (collectionId = "") =>
      run(collectionId ? undefined : false, () =>
        bookmarkClient().removeBookmark({ subject, collectionId }),
      ),
  };
}

/** Puts a place into お気に入り, or takes it out. */
export const favorPlace = (placeId: string, favorite: boolean) =>
  favor(bookmarkClient, placeId, favorite);

// ───────────────────────────── Shares ─────────────────────────────

/** Records a share and returns the link to hand out. The share counter follows. */
export async function recordShare(
  queryClient: QueryClient,
  subject: Subject,
  target: engagement.ShareTarget,
): Promise<string> {
  const response = await engagementClient().recordShare({ subject, target });
  patch(queryClient, subject, (current) => ({
    ...current,
    shareCount: Number(response.shareCount),
  }));
  void queryClient.invalidateQueries({ queryKey: engagementKeys.shareStats(subject) });
  return response.url;
}

/** How often a subject was shared, by target. Only its owner may ask. */
export function useShareStats(subject: Subject, enabled: boolean) {
  return useQuery({
    queryKey: engagementKeys.shareStats(subject),
    queryFn: () => engagementClient().getShareStats({ subject }),
    enabled,
  });
}

// ───────────────────────────── Reports ─────────────────────────────

/** The caller's reports, newest first. */
export function useMyReports() {
  return useInfiniteQuery({
    queryKey: engagementKeys.reports,
    queryFn: ({ pageParam }) =>
      reportClient().listMyReports({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}
