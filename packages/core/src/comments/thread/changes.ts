import type { QueryClient } from "@tanstack/query-core";
import { create, engagement } from "@tokuly/api";
import type { Subject } from "../../engagement";
import { pushAfter, pushTo, pushToAll, reread } from "../../query";
import {
  findComment,
  type ReplyPages,
  type ThreadPages,
  withComment,
  withoutComment,
  withoutReply,
  withPinned,
  withReply,
  withReplyCountMoved,
  withUpdated,
  withUpdatedReply,
} from "./cache";
import { threadKeys } from "./keys";

/*
 * Every change to a cached thread or replies goes through the read journal
 * (`docs/domains/realtime.md#client-contract`, rule 2): their queries read with
 * `persister: journal`, and a change made while a read is on its way is
 * applied to its answer too, so an older read cannot bring back a removed
 * comment. Changes must therefore be idempotent (by comment ID).
 */

/** A top-level comment as cached in any sort order of a subject's thread. */
export function listedComment(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
): engagement.Comment | undefined {
  for (const [, data] of queryClient.getQueriesData<ThreadPages>({
    queryKey: threadKeys.subject(subject),
  })) {
    const found = findComment(data, commentId);
    if (found) return found;
  }
  return undefined;
}

/** Whether a reply is among those read under the comments that are open. */
export function holdsReply(queryClient: QueryClient, subject: Subject, replyId: string): boolean {
  return queryClient
    .getQueriesData<ReplyPages>({ queryKey: threadKeys.repliesOf(subject), type: "active" })
    .some(([, read]) =>
      read?.pages.some((page) => page.replies.some((reply) => reply.id === replyId)),
    );
}

/** Applies a change to every cached sort order of a subject's thread, and to their reads in flight. */
export function updateThread(
  queryClient: QueryClient,
  subject: Subject,
  change: (data: ThreadPages) => ThreadPages,
): void {
  pushToAll<ThreadPages>(queryClient, threadKeys.subject(subject), change);
}

/** Applies a change to the cached replies of one comment, and to their reads in flight. */
export function updateReplies(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  change: (data: ReplyPages) => ReplyPages,
): void {
  pushTo<ReplyPages>(queryClient, threadKeys.replies(subject, commentId), change);
}

/** A read (a comment fetched after a push) and the change its answer makes, if any. */
type ReadChange<T> = () => Promise<((data: T) => T) | undefined>;

/** `updateThread` for a change `read` decides: it lands after the pushes made while it ran (`pushAfter`). */
export async function updateThreadAfter(
  queryClient: QueryClient,
  subject: Subject,
  read: ReadChange<ThreadPages>,
): Promise<void> {
  const answer = read();
  const threads = queryClient.getQueryCache().findAll({ queryKey: threadKeys.subject(subject) });
  await Promise.all([
    answer,
    ...threads.map((query) => pushAfter<ThreadPages>(queryClient, query.queryKey, () => answer)),
  ]);
}

/** `updateReplies` for a change `read` decides. */
export function updateRepliesAfter(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  read: ReadChange<ReplyPages>,
): Promise<void> {
  return pushAfter<ReplyPages>(queryClient, threadKeys.replies(subject, commentId), read);
}

/** Forgets the comment a link pointed at once it, or the comment it answers, left public view. */
export function dropFocused(queryClient: QueryClient, commentId: string): void {
  pushToAll<engagement.GetCommentResponse | null>(queryClient, threadKeys.focusedAll, (focused) =>
    focused.comment?.id === commentId || focused.parent?.id === commentId ? null : focused,
  );
}

/**
 * The viewer state of a comment that arrived without one (realtime pushes
 * carry none): someone else's comment, which the subject's owner may moderate.
 */
export function viewerStateFor(canModerate: boolean): engagement.CommentViewerState {
  return create(engagement.CommentViewerStateSchema, {
    isAuthor: false,
    canEdit: false,
    canDelete: canModerate,
    canModerate,
  });
}

/** Stores the server's version of a comment after a change. */
export function putComment(
  queryClient: QueryClient,
  subject: Subject,
  comment: engagement.Comment,
): void {
  if (comment.parentId)
    updateReplies(queryClient, subject, comment.parentId, (data) =>
      withUpdatedReply(data, comment),
    );
  else updateThread(queryClient, subject, (data) => withUpdated(data, comment));
}

/** How many replies each listed comment has: taken before a change is sent, for what its answer moves. */
export type ReplyCounts = ReadonlyMap<string, number>;

/**
 * Taken as a reply is written or taken away: the push of that very change may be here before its answer, and the count
 * the answer finds would have it already.
 */
export function replyCounts(queryClient: QueryClient, subject: Subject): ReplyCounts {
  const counts = new Map<string, number>();
  for (const [, data] of queryClient.getQueriesData<ThreadPages>({
    queryKey: threadKeys.subject(subject),
  }))
    for (const page of data?.pages ?? [])
      for (const comment of page.comments) counts.set(comment.id, comment.replyCount);
  return counts;
}

/** Takes a comment the viewer had out of the lists and off the counts. */
export function dropComment(
  queryClient: QueryClient,
  subject: Subject,
  comment: engagement.Comment,
  removedCount: number,
  /** From before it was sent. */
  before: ReplyCounts,
): void {
  if (comment.parentId) {
    const { parentId } = comment;
    updateReplies(queryClient, subject, parentId, (data) => withoutReply(data, comment.id));
    const from = before.get(parentId);
    if (from !== undefined)
      updateThread(queryClient, subject, (data) => withReplyCountMoved(data, parentId, from, -1));
  } else {
    updateThread(queryClient, subject, (data) => withoutComment(data, comment.id, removedCount));
  }
}

/** Shows a comment the viewer just wrote: on top of the thread under the pinned one, or last under what it answers. */
export function addOwnComment(
  queryClient: QueryClient,
  subject: Subject,
  comment: engagement.Comment,
  /** From before it was sent. */
  before: ReplyCounts,
): void {
  const { parentId } = comment;
  if (!parentId) {
    updateThread(queryClient, subject, (data) => withComment(data, comment, true));
    return;
  }
  updateReplies(queryClient, subject, parentId, (data) => withReply(data, comment, true));
  const from = before.get(parentId);
  if (from !== undefined)
    updateThread(queryClient, subject, (data) => withReplyCountMoved(data, parentId, from, 1));
}

/** Reads a subject's comments again, in every order, and the replies under them. */
export const rereadThread = (queryClient: QueryClient, subject: Subject): Promise<void> =>
  reread(queryClient, [threadKeys.subject(subject), threadKeys.repliesOf(subject)]);

/**
 * Shows the pin the viewer just gave or took back: the comment moves at once. Where one that lost it
 * belongs only the server knows, so the thread is read again.
 */
export function movePin(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  pinned: boolean,
): void {
  updateThread(queryClient, subject, (data) => withPinned(data, commentId, pinned));
  void rereadThread(queryClient, subject);
}
