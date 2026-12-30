import type { Query, QueryCache } from "@tanstack/query-core";

/** What stands of a query: its error, or what was asked for when a further page of a list failed. */
type Standing = Pick<Query["state"], "status" | "error"> | Pick<Query["state"], "fetchMeta">;

/**
 * A read that failed with nothing to show has failed until it has an answer, a good one or the next
 * error. TanStack Query forgets the error as soon as the read is asked again, whoever asks: the person,
 * the network that is back, a timer, the map that came to rest. What was drawn from it, the words and the
 * button for another try, was gone under the finger that went for it, and came back with the next error.
 *
 * Here the query keeps its error and `isLoadingError` while it is read again, as the library itself does
 * for one that has data; `isFetching` says that an answer is on its way. A further page of a list that
 * failed stands the same way (`isFetchNextPageError`) while the whole list is read again: that read is its
 * other try, and says so (`isFetchingNextPage`). Once nobody looks at it any more the failure is over:
 * whoever opens the page anew sees it load.
 *
 * It uses what the library documents for its own persister and devtools: the cache's events, a query's
 * `state` and `setState`. That a read again is told apart from the last one by that state alone, and that
 * nobody is told of the state in between, is held by `failures-stand.test.ts`.
 */
export function failuresStand(cache: QueryCache): void {
  const standing = new WeakMap<Query, Standing>();
  cache.subscribe((event) => {
    const { query } = event;
    if (event.type === "observerRemoved" && query.getObserversCount() === 0) {
      const over = standing.get(query);
      standing.delete(query);
      if (over && "error" in over && query.state.fetchStatus !== "idle")
        query.setState({ status: "pending", error: null });
    }
    if (event.type !== "updated") return;
    const { state } = query;
    const stands = standing.get(query);
    if (state.status === "success") standing.delete(query);
    else if (state.fetchStatus !== "idle") {
      // It is being read again, and the library has forgotten what came of the last read.
      if (stands && ("error" in stands ? state.status === "pending" : !state.fetchMeta?.fetchMore))
        query.setState(stands);
    } else if (state.status === "pending") standing.delete(query);
    else if (query.getObserversCount() > 0) {
      if (state.data === undefined) standing.set(query, { status: "error", error: state.error });
      else if (state.fetchMeta?.fetchMore) standing.set(query, { fetchMeta: state.fetchMeta });
    }
  });
}
