import { notThere } from "@tokuly/api";

/** The part of a TanStack query that tells whether it has something to show. */
export interface FirstRead {
  isPending: boolean;
  isLoadingError: boolean;
  error: unknown;
  isFetching: boolean;
  refetch(options?: { cancelRefetch?: boolean }): unknown;
}

/** What a button for another try needs of a read, or of anything else that is asked again. */
export type TriedRead = Pick<FirstRead, "isFetching" | "refetch">;

/** The next page of a list as what is asked for again, for where it is the page that failed. */
export const nextPageOf = (list: {
  isFetchingNextPage: boolean;
  fetchNextPage(options?: { cancelRefetch?: boolean }): unknown;
}): TriedRead => ({
  isFetching: list.isFetchingNextPage,
  refetch: (how) => list.fetchNextPage(how),
});

/** Asks for each again; one that is on its way already, whoever asked for it, is joined, not begun again. */
export function tryAgain(reads: readonly TriedRead[]): void {
  // Asked of the query as well: what a screen drew may be older than a read that has begun since.
  for (const read of reads) if (!read.isFetching) void read.refetch({ cancelRefetch: false });
}

/**
 * Why a read has nothing to show, if it has not: it is on its way, what it asks for is not there for
 * this person (any more), or it failed. `undefined` when there is something to show, which a later
 * read that failed leaves on screen. Of several reads that are shown together, what is gone comes
 * before what failed, and that before what is on its way. What failed stays so while it is asked again
 * (`failuresStand`): `isFetching` tells.
 */
export function unreadBecause(
  ...reads: readonly FirstRead[]
): "loading" | "gone" | "failed" | undefined {
  if (reads.some((read) => notThere(read.error))) return "gone";
  if (reads.some((read) => read.isLoadingError)) return "failed";
  if (reads.some((read) => read.isPending)) return "loading";
  return undefined;
}

/**
 * Whether any of these is read again after it failed with nothing to show: how large the content will be is as
 * unknown as in the first read, so what that held back is held back again (`NotRead` of each client).
 */
export const triedAgain = (
  ...reads: readonly Pick<FirstRead, "isLoadingError" | "isFetching">[]
): boolean => reads.some((read) => read.isLoadingError && read.isFetching);

/** What a query is while it has nothing to show, as TanStack Query's types tell it. */
type Unread = { isPending: true } | { isLoadingError: true };

/**
 * Whether a query has nothing to show, for whatever reason: the app's `NotRead` stands in the place of
 * the content then. After it the types know that there is `data`.
 */
export function notRead<Query extends FirstRead>(query: Query): query is Query & Unread {
  return unreadBecause(query) !== undefined;
}
