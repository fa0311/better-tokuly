import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import { answerBookmark, engagementKeys, type Subject } from "@tokuly/core/engagement";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

export const bookmarkClient = () => api().service(engagement.BookmarkService);

/** The longest collection name the server takes. */
export const COLLECTION_NAME_MAX = 50;

/** The viewer's collections, the default one ("ぜんぶ") first. */
export const useCollections = () =>
  useQuery({
    queryKey: engagementKeys.collections,
    queryFn: async () => (await bookmarkClient().listCollections({})).collections,
  });

/** The collections with `containsSubject` filled in for `subject`: the collection chooser. */
export const useCollectionsFor = (subject: Subject, enabled: boolean) =>
  useQuery({
    queryKey: engagementKeys.collectionsFor(subject),
    queryFn: async () => (await bookmarkClient().listCollections({ subject })).collections,
    enabled,
    staleTime: 0,
  });

/** Saved subjects of a collection (`""` = everything saved), most recently saved first. */
export const useBookmarks = (collectionId: string, enabled = true) =>
  useInfiniteQuery({
    enabled,
    queryKey: engagementKeys.bookmarkList(collectionId),
    queryFn: ({ pageParam }) =>
      bookmarkClient().listBookmarks({ collectionId, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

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

/** Everything that lists saved subjects or collections is read again. */
export const refreshBookmarks = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: engagementKeys.collections }),
    queryClient.invalidateQueries({ queryKey: engagementKeys.bookmarks }),
  ]);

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
