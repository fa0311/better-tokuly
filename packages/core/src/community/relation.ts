import type { QueryClient } from "@tanstack/query-core";
import { planKeys } from "../plans/keys";
import { reread } from "../query";
import { communityKeys as keys } from "./keys";

/**
 * Whom the viewer sees changed: the numbers of a community, a thread and a plan on their own pages are read
 * again. Lists wait for their next showing, so that no row comes in where someone reads.
 */
export function recountCommunities(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: keys.all, refetchType: "none" });
  void queryClient.invalidateQueries({
    queryKey: planKeys.everyCommunityList,
    refetchType: "none",
  });
  void reread(queryClient, [keys.communities, keys.threadsById, planKeys.everyPlan]);
}
