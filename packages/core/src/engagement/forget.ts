import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import type { engagement } from "@tokuly/api";
import { changePages, forgetQueries, pushToAll, withoutUser } from "../query";
import { engagementKeys } from "./keys";

/** The viewer blocked them: they leave who reacted, at once, and the lists are read again. */
export function forgetBlockedUserReactions(
  queryClient: QueryClient,
  userId: string,
): Promise<void> {
  pushToAll<InfiniteData<engagement.ListReactionsResponse>>(
    queryClient,
    engagementKeys.reactorLists,
    (data) => changePages(data, "reactors", (reactors) => withoutUser(reactors, userId)),
  );
  return forgetQueries(queryClient, [engagementKeys.reactorLists]);
}
