import { notThere } from "@tokuly/api";

/**
 * Whether a failed read takes the content's place: it brought nothing yet, or the server says that the
 * thing is not there (any more). Any other failure of a later read leaves what is on screen, so a
 * screen asks this, never the query's `isError` (`lint/no-is-error.grit`). What of it is "not found"
 * is the screen's own to say (`notThere`).
 */
export function readFailed<Q extends { isLoadingError: boolean; error: unknown }>(
  query: Q,
): query is Q & { isLoadingError: true } {
  return query.isLoadingError || notThere(query.error);
}
