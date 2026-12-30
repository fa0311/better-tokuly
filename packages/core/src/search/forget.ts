import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import type { search } from "@tokuly/api";
import { changePages, forgetQueries, pushToAll, without } from "../query";
import { searchKeys } from "./keys";

/**
 * The viewer blocked them: hits they own (them too) leave every loaded result list at once, and the
 * results and suggestions are read again.
 */
export function forgetBlockedUserSearch(queryClient: QueryClient, userId: string): Promise<void> {
  pushToAll<InfiniteData<search.SearchResponse>>(queryClient, searchKeys.resultLists, (data) =>
    changePages(data, "hits", (hits) => without(hits, (hit) => hit.owner?.id === userId)),
  );
  return forgetQueries(queryClient, [searchKeys.resultLists, searchKeys.suggestions]);
}
