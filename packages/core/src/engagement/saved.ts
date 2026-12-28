import type { QueryClient } from "@tanstack/query-core";
import { common, engagement } from "@tokuly/api";
import { placeKeys } from "../places/keys";
import { type ClientSource, nextCursor } from "../query";
import { listKey } from "../shorts/lists";
import { engagementKeys } from "./keys";
import type { Subject } from "./model";

/** The kinds of what is saved that are offered to filter by; the rest is under "everything". */
export const SAVED_KINDS = ["note", "short", "video", "live", "place"] as const;
export type SavedKind = (typeof SAVED_KINDS)[number];

const TYPE_OF: Record<SavedKind, common.SubjectType> = {
  note: common.SubjectType.NOTE,
  short: common.SubjectType.SHORT,
  video: common.SubjectType.VIDEO,
  live: common.SubjectType.LIVE_STREAM,
  place: common.SubjectType.PLACE,
};

/** The kind a link names (`?kind=`), if it is one of them. */
export const readSavedKind = (value: unknown): SavedKind | undefined =>
  SAVED_KINDS.find((kind) => kind === value);

type OfKind = Pick<engagement.Collection, "kind">;

/** The collection with everything the person saved. */
export const holdsEverything = ({ kind }: OfKind): boolean =>
  kind === engagement.CollectionKind.SAVED;

/** お気に入り, which everybody has. */
export const isFavorites = ({ kind }: OfKind): boolean =>
  kind === engagement.CollectionKind.FAVORITES;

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
