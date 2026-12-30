import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import type { common } from "@tokuly/api";
import { changePages, pushToAll, without } from "../query";

/**
 * The viewer blocked them: they leave who liked or renoted a note at once. What an unfriend forgets reads
 * the lists again.
 */
export function forgetBlockedUserNotes(queryClient: QueryClient, userId: string): void {
  for (const people of [
    ["notes", "likers"],
    ["notes", "renoters"],
  ])
    pushToAll<InfiniteData<{ users: common.UserSummary[] }>>(queryClient, people, (data) =>
      changePages(data, "users", (users) => without(users, (user) => user.id === userId)),
    );
}
