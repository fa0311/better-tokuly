import type { QueryClient } from "@tanstack/query-core";
import { common, engagement } from "@tokuly/api";
import { placeKeys } from "../places/keys";
import { type ClientSource, nextCursor, type SentAs, tap } from "../query";
import { listKey } from "../shorts/lists";
import { engagementKeys } from "./keys";
import { type Engagement, type Subject, subjectKey } from "./model";
import type { SavedKind } from "./saved-kinds";

const TYPE_OF: Record<SavedKind, common.SubjectType> = {
  note: common.SubjectType.NOTE,
  short: common.SubjectType.SHORT,
  video: common.SubjectType.VIDEO,
  live: common.SubjectType.LIVE_STREAM,
  place: common.SubjectType.PLACE,
};

type OfKind = Pick<engagement.Collection, "kind">;

/** The collection with everything the person saved. */
export const holdsEverything = ({ kind }: OfKind): boolean =>
  kind === engagement.CollectionKind.SAVED;

/** お気に入り, which everybody has. */
export const isFavorites = ({ kind }: OfKind): boolean =>
  kind === engagement.CollectionKind.FAVORITES;

/** Whether being in the collection puts `subject` on the person's map: a place in お気に入り. */
export const putsOnMap = (collection: OfKind, subject: Subject): boolean =>
  isFavorites(collection) && subject.type === common.SubjectType.PLACE;

/**
 * The collections to put `subject` into, or to take it out of: everything saved holds it anyway, and
 * お気に入り is for places.
 */
export const collectionsToChoose = (
  collections: readonly engagement.Collection[],
  subject: Subject,
): engagement.Collection[] =>
  collections.filter(
    (collection) =>
      !holdsEverything(collection) &&
      (!isFavorites(collection) ||
        collection.containsSubject ||
        subject.type === common.SubjectType.PLACE),
  );

type Bookmarks = ClientSource<typeof engagement.BookmarkService>;

/**
 * Puts a place into お気に入り, or takes it out; it stays saved then, as with every collection.
 */
export const favorPlace = (client: Bookmarks, placeId: string, favorite: boolean) => {
  const subject: Subject = { type: common.SubjectType.PLACE, id: placeId };
  const request = { subject, collectionKind: engagement.CollectionKind.FAVORITES };
  return favorite ? client().addBookmark(request) : client().removeBookmark(request);
};

/**
 * Saves a subject (into `collectionId` and everything saved, or only the latter), or takes it out (of
 * `collectionId`, or of everything). Whether it is saved shows at the tap (`tap`), and what lists it is read
 * again; a refusal has the numbers read again and is thrown on. Resolves to whether it is saved afterwards:
 * `undefined` where nobody is there any more to save it for.
 */
export async function changeBookmark(
  queryClient: QueryClient,
  bookmarks: Bookmarks,
  subject: Subject,
  { save, collectionId = "" }: { save: boolean; collectionId?: string },
  as: SentAs = (send) => send(),
): Promise<boolean | undefined> {
  type Saved = Pick<Engagement, "bookmarked" | "bookmarkCount">;
  const key = engagementKeys.subject(subject);
  const before = queryClient.getQueryData<Engagement | null>(key);
  const shown = ({ bookmarked, bookmarkCount }: Saved) => ({ bookmarked, bookmarkCount });
  let saved: boolean | undefined;
  try {
    await tap<Engagement, Saved>(
      queryClient,
      `bookmark:${subjectKey(subject)}`,
      [{ queryKey: key, change: (held: Engagement, patch) => patch(held) }],
      {
        // Out of one collection it stays saved: only out of all of them is known before the answer.
        guess: (now) =>
          now.bookmarked === save || (!save && collectionId)
            ? now
            : {
                ...now,
                bookmarked: save,
                bookmarkCount: Math.max(0, now.bookmarkCount + (save ? 1 : -1)),
              },
        answered: (answer) => (now) => ({ ...now, ...answer }),
        before: (now) => (before ? { ...now, ...shown(before) } : now),
      },
      async () => {
        const answer = await as<
          { bookmarkCount: bigint } & Partial<Pick<engagement.RemoveBookmarkResponse, "bookmarked">>
        >(() =>
          save
            ? bookmarks().addBookmark({ subject, collectionId })
            : bookmarks().removeBookmark({ subject, collectionId }),
        );
        if (!answer) return undefined;
        saved = save || Boolean(answer.bookmarked);
        return { bookmarked: saved, bookmarkCount: Number(answer.bookmarkCount) };
      },
    );
  } catch (error) {
    void queryClient.invalidateQueries({ queryKey: key, exact: true });
    throw error;
  }
  if (saved !== undefined) void refreshSaved(queryClient);
  return saved;
}

/** Every list of what is saved, wherever it is drawn, is read again after a change. */
export const refreshSaved = (queryClient: QueryClient): Promise<unknown> =>
  Promise.all(
    [
      engagementKeys.collections,
      engagementKeys.bookmarks,
      listKey({ kind: "saved" }),
      placeKeys.favorites,
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );

/** What the screens of what is saved read, on every app. */
export const savedQueries = {
  /** The caller's collections: everything saved, then お気に入り, then their own by name. */
  collections: (client: Bookmarks) => ({
    queryKey: engagementKeys.collections,
    queryFn: async () => (await client().listCollections({})).collections,
  }),
  /** The same with `containsSubject` filled in: always the truth when a chooser opens. */
  collectionsFor: (client: Bookmarks, subject: Subject) => ({
    queryKey: engagementKeys.collectionsFor(subject),
    queryFn: async () => (await client().listCollections({ subject })).collections,
    staleTime: 0,
  }),
  /** One of the caller's, or somebody's public one; `COLLECTION_NOT_FOUND` is not asked twice. */
  collection: (client: Bookmarks, collectionId: string) => ({
    queryKey: engagementKeys.collection(collectionId),
    queryFn: async () => (await client().getCollection({ collectionId })).collection ?? null,
    retry: false,
  }),
  /** The collections a person shows to everybody. */
  publicCollections: (client: Bookmarks, userId: string) => ({
    queryKey: engagementKeys.publicCollections(userId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listPublicCollections({ userId, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),
  /** What a collection holds (`""` = everything saved), the latest saved first. */
  list: (client: Bookmarks, collectionId: string, kind?: SavedKind) => ({
    queryKey: engagementKeys.bookmarkList(collectionId, kind),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listBookmarks({
        collectionId,
        subjectType: kind && TYPE_OF[kind],
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),
};
