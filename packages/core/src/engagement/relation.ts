import type { QueryClient } from "@tanstack/query-core";
import { reread } from "../query";
import { engagementKeys } from "./keys";

/**
 * Whom the viewer sees changed: the numbers of reactions and comments beside every subject are read again. The
 * comments themselves and who reacted wait for their next showing, so that no row comes in where someone reads.
 */
export function recountEngagement(queryClient: QueryClient): void {
  void reread(queryClient, [engagementKeys.subjects]);
  for (const queryKey of [["engagement", "comments"], engagementKeys.reactorLists])
    void queryClient.invalidateQueries({ queryKey, refetchType: "none" });
}
