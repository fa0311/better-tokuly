import type { QueryClient } from "@tanstack/query-core";
import { reread } from "../query";
import { communityKeys as keys } from "./keys";

/**
 * Whom the viewer sees changed: the numbers of a community, a thread and an event on their own pages are read
 * again. Lists wait for their next showing, so that no row comes in where someone reads.
 */
export function recountCommunities(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: keys.all, refetchType: "none" });
  void reread(queryClient, [keys.communities, keys.threadsById, keys.eventsById]);
}
