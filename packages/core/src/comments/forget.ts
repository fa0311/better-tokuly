import type { QueryClient } from "@tanstack/query-core";
import type { engagement } from "@tokuly/api";
import { changePages, forgetQueries, pushToAll, without } from "../query";
import type { ReplyPages, ThreadPages } from "./thread";
import { threadKeys } from "./thread/keys";

/**
 * The viewer blocked them: their comments and replies leave every loaded thread at once (counts follow
 * with the read again), a comment a link pointed at is gone when it or what it answers is theirs, and the
 * threads, replies and received comments are read again.
 */
export function forgetBlockedUserComments(queryClient: QueryClient, userId: string): Promise<void> {
  const theirs = (comment: engagement.Comment) => comment.author?.user?.id === userId;
  pushToAll<ThreadPages>(queryClient, threadKeys.threads, (data) =>
    changePages(data, "comments", (comments) => without(comments, theirs)),
  );
  pushToAll<ReplyPages>(queryClient, threadKeys.replyLists, (data) =>
    changePages(data, "replies", (replies) => without(replies, theirs)),
  );
  pushToAll<engagement.GetCommentResponse | null>(queryClient, threadKeys.focusedAll, (focused) =>
    [focused.comment, focused.parent].some((comment) => comment && theirs(comment))
      ? null
      : focused,
  );
  return forgetQueries(queryClient, [
    threadKeys.threads,
    threadKeys.replyLists,
    threadKeys.focusedAll,
    ["engagement", "comments", "received"],
  ]);
}
