import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  answerBookmark,
  engagementKeys,
  refreshSaved as refreshBookmarks,
  type SavedKind,
  type Subject,
  savedQueries,
} from "@tokuly/core/engagement";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

export { refreshBookmarks };

export const bookmarkClient = () => api().service(engagement.BookmarkService);

/** The viewer's collections: everything saved, then お気に入り, then their own. */
export const useCollections = () => useQuery(savedQueries.collections(bookmarkClient));

/** The collections with `containsSubject` filled in for `subject`: the collection chooser. */
export const useCollectionsFor = (subject: Subject, enabled: boolean) =>
  useQuery({ ...savedQueries.collectionsFor(bookmarkClient, subject), enabled });

/** One of the viewer's collections, or somebody's public one. */
export const useCollection = (collectionId: string) =>
  useQuery(savedQueries.collection(bookmarkClient, collectionId));

/** The collections a person shows to everybody. */
export const usePublicCollections = (userId: string) =>
  useInfiniteQuery({
    ...savedQueries.publicCollections(bookmarkClient, userId),
    enabled: userId !== "",
  });

/** What a collection holds (`""` = everything saved), the latest saved first. */
export const useBookmarks = (collectionId: string, kind?: SavedKind, enabled = true) =>
  useInfiniteQuery({ ...savedQueries.list(bookmarkClient, collectionId, kind), enabled });

/** What the viewer reacted to, most recent first. */
export const useMyReactions = () =>
  useInfiniteQuery({
    queryKey: engagementKeys.myReactions,
    queryFn: ({ pageParam }) =>
      api()
        .service(engagement.ReactionService)
        .listMyReactions({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

/**
 * Saves a subject (into `collectionId` and the default collection) or takes
 * it out (of `collectionId`, or of everything), as the account that asked.
 * Answers whether it is saved afterwards; `undefined` when refused (a toast
 * says why) or another account is in use by then.
 */
export function useBookmark(subject: Subject) {
  const queryClient = useQueryClient();
  const run = async (call: () => Promise<{ bookmarked: boolean; bookmarkCount: bigint }>) => {
    try {
      const answer = await asAccount(() =>
        answerBookmark(
          queryClient,
          subject,
          queryClient.getQueryData(engagementKeys.subject(subject)),
          call(),
        ),
      );
      if (answer === undefined) return undefined;
      void refreshBookmarks(queryClient);
      return answer.bookmarked;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
      return undefined;
    }
  };
  return {
    save: (collectionId = "") =>
      run(async () => {
        const answer = await bookmarkClient().addBookmark({ subject, collectionId });
        return { bookmarked: true, bookmarkCount: answer.bookmarkCount };
      }),
    remove: (collectionId = "") =>
      run(() => bookmarkClient().removeBookmark({ subject, collectionId })),
  };
}
