import { queryOptions, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { common, create, engagement } from "@tokuly/api";
import {
  addOwnComment,
  dropComment,
  followThread,
  patchComment,
  putComment,
  threadKeys,
  updateThread,
  withPinned,
} from "@tokuly/core/comments/thread";
import { engagementKeys, type Subject } from "@tokuly/core/engagement";
import { journal, nextCursor } from "@tokuly/core/query";
import { useEffect, useEffectEvent, useState } from "react";
import { toast } from "#/components/toast";
import { type Account, AccountChanged } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { dropDraftsOf } from "#/features/session/drafts";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";

/**
 * The comments of any subject (`tokuly.engagement.v1.CommentService`): the
 * thread in either order, the replies of one comment, and what the viewer
 * does to them. Writes go out as the account in use when they were asked,
 * and their answer is dropped when another account took over meanwhile.
 */
export const commentClient = () => api().service(engagement.CommentService);

/** What a new comment carries. */
export interface CommentDraft {
  text: string;
  /** The comment or reply it answers. */
  parentId?: string;
  stampId?: string;
  imageAssetId?: string;
  /** The moment of the video it is about. */
  timestampSeconds?: number;
  /** The channel it is from; oneself without. */
  channelId?: string;
}

export type CommentOrder = "top" | "new";

const SORT: Record<CommentOrder, engagement.CommentSort> = {
  top: engagement.CommentSort.TOP,
  new: engagement.CommentSort.NEWEST,
};

/** The comment an address leads to, with the one it answers and what they are on; `null` once it is gone. */
export const linkedCommentQuery = (commentId: string | undefined) =>
  queryOptions<engagement.GetCommentResponse | null>({
    queryKey: threadKeys.focused(commentId ?? ""),
    queryFn: () => commentClient().getComment({ commentId: commentId ?? "" }),
    persister: journal,
    enabled: Boolean(commentId),
    retry: false,
  });

/** The top-level comments of a subject. */
export function useThread(subject: Subject, order: CommentOrder, enabled = true) {
  return useInfiniteQuery({
    queryKey: threadKeys.thread(subject, SORT[order]),
    queryFn: ({ pageParam }) =>
      commentClient().listComments({
        subject,
        sort: SORT[order],
        page: { cursor: pageParam, limit: 30 },
      }),
    persister: journal,
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: enabled && Boolean(subject.id),
  });
}

/** The replies of one comment, oldest first; read once they are opened. */
export function useReplies(subject: Subject, commentId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: threadKeys.replies(subject, commentId),
    queryFn: ({ pageParam }) =>
      commentClient().listReplies({ commentId, page: { cursor: pageParam, limit: 30 } }),
    persister: journal,
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled,
  });
}

/**
 * Follows a subject's comments while its thread is on screen: they arrive, change and go. What arrives
 * is listed at once, and `waiting` says which of it the screen leaves out until `letIn`: a comment of
 * somebody else that would push what is read. `atOnce`: its place is not in view, or it is one's own.
 */
export function useLiveThread(
  subject: Subject,
  uuid: string | undefined,
  canModerate: boolean,
  atOnce: (comment: engagement.Comment, parentId: string) => boolean,
) {
  const queryClient = useQueryClient();
  /** What arrived and is not shown yet, with the comment each answers. */
  const [waiting, setWaiting] = useState<ReadonlyMap<string, string>>(new Map());
  const arriving = useEffectEvent((comment: engagement.Comment, parentId: string) => {
    if (!atOnce(comment, parentId))
      setWaiting((before) => new Map(before).set(comment.id, parentId));
  });
  const { type, id } = subject;
  useEffect(() => {
    if (!uuid) return;
    return followThread(
      queryClient,
      realtime(),
      commentClient,
      { type, id },
      uuid,
      canModerate,
      (comment, parentId) => arriving(comment, parentId),
    );
  }, [queryClient, type, id, uuid, canModerate]);
  return {
    waiting,
    /** Shows what waits under `parentId`, or on top of the thread without one. */
    letIn: (parentId = "") =>
      setWaiting((before) => {
        const rest = new Map([...before].filter(([, under]) => under !== parentId));
        return rest.size === before.size ? before : rest;
      }),
  };
}

/** Shows a refusal, unless the account changed meanwhile (whoever took over sees nothing of it). */
export function showCommentError(error: unknown): void {
  if (error instanceof AccountChanged) return;
  toast.error(errorMessage(error, { namespace: "comments" }));
}

/**
 * What the viewer does in a thread. The answer is put where the comment stands and nothing around it
 * moves; the subject's counts are read again. A refusal is shown.
 */
export function useCommentActions(subject: Subject, onChanged?: () => void) {
  const queryClient = useQueryClient();
  const recount = () => {
    void queryClient.invalidateQueries({ queryKey: threadKeys.focusedAll });
    void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
    onChanged?.();
  };
  const run = async <R>(
    request: (account: Account) => Promise<R>,
    show: (response: R) => void,
  ): Promise<R | null> => {
    try {
      const response = (await asAccount(request)) ?? null;
      if (response === null) return null;
      show(response);
      recount();
      return response;
    } catch (error) {
      showCommentError(error);
      return null;
    }
  };
  const comments = (account: Account) => account.api.service(engagement.CommentService);
  return {
    /** Writes a comment, or a reply to `parentId`; the answer, or `null` when nothing was written. */
    write: (written: CommentDraft) =>
      run(
        (account) => comments(account).createComment({ subject, ...written }),
        ({ comment }) => comment && addOwnComment(queryClient, subject, comment),
      ),
    remove: (comment: engagement.Comment) =>
      run(
        (account) => comments(account).deleteComment({ commentId: comment.id }),
        ({ removedCount }) => {
          dropComment(queryClient, subject, comment, removedCount);
          dropDraftsOf("comment", comment.id);
        },
      ),
    /** New words for one's own comment. */
    edit: (comment: engagement.Comment, text: string) =>
      run(
        (account) => comments(account).updateComment({ commentId: comment.id, text }),
        (response) => response.comment && putComment(queryClient, subject, response.comment),
      ),
    pin: (comment: engagement.Comment, pinned: boolean) =>
      run<unknown>(
        (account) =>
          pinned
            ? comments(account).pinComment({ commentId: comment.id })
            : comments(account).unpinComment({ commentId: comment.id }),
        () => updateThread(queryClient, subject, (data) => withPinned(data, comment.id, pinned)),
      ),
    heart: (comment: engagement.Comment, hearted: boolean) =>
      run(
        (account) => comments(account).setCommentHeart({ commentId: comment.id, hearted }),
        () => patchComment(queryClient, subject, comment, (now) => ({ ...now, hearted })),
      ),
    /** Another thing changed the thread (`useDecision`): the subject's counts are read again. */
    recount,
    /** Likes or dislikes a comment, or takes that back. */
    react: (comment: engagement.Comment, kind: engagement.ReactionKind | undefined) => {
      const target = { type: common.SubjectType.COMMENT, id: comment.id };
      return run<{ reactions?: engagement.ReactionSummary }>(
        (account) => {
          const service = account.api.service(engagement.ReactionService);
          return kind === undefined
            ? service.removeReaction({ subject: target })
            : service.setReaction({ subject: target, reaction: { kind, emoji: "" } });
        },
        ({ reactions }) =>
          patchComment(queryClient, subject, comment, (now) => ({
            ...now,
            likeCount: reactions?.likeCount ?? now.likeCount,
            dislikeCount: reactions?.dislikeCount ?? now.dislikeCount,
            viewer: now.viewer && {
              ...now.viewer,
              reaction:
                kind === undefined ? undefined : create(engagement.ReactionSchema, { kind }),
            },
          })),
      );
    },
  };
}
