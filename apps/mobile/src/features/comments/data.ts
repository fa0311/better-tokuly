import { type InfiniteData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { common, engagement } from "@tokuly/api";
import { engagementKeys, type Subject } from "@tokuly/core/engagement";
import { nextCursor } from "@tokuly/core/query";
import { toast } from "#/components/toast";
import { AccountChanged } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { dropDraftsOf } from "#/features/session/drafts";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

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

export const commentKeys = {
  /** Every order of a subject's thread, and the replies in it. */
  subject: (subject: Subject) => ["engagement", "comments", subject.type, subject.id] as const,
  thread: (subject: Subject, order: CommentOrder) =>
    [...commentKeys.subject(subject), "thread", order] as const,
  allReplies: (subject: Subject) => [...commentKeys.subject(subject), "replies"] as const,
  replies: (subject: Subject, commentId: string) =>
    [...commentKeys.allReplies(subject), commentId] as const,
  /** Every comment an address led to. */
  linkedAll: ["engagement", "comments", "linked"] as const,
  linked: (commentId: string) => [...commentKeys.linkedAll, commentId] as const,
};

/** The comment an address leads to, with the one it answers and what they are on. */
export const linkedCommentQuery = (commentId: string | undefined) => ({
  queryKey: commentKeys.linked(commentId ?? ""),
  queryFn: () => commentClient().getComment({ commentId: commentId ?? "" }),
  enabled: Boolean(commentId),
  retry: false,
});

/** The top-level comments of a subject. */
export function useThread(subject: Subject, order: CommentOrder, enabled = true) {
  return useInfiniteQuery({
    queryKey: commentKeys.thread(subject, order),
    queryFn: ({ pageParam }) =>
      commentClient().listComments({
        subject,
        sort: SORT[order],
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: enabled && Boolean(subject.id),
  });
}

/** The replies of one comment, oldest first; read once they are opened. */
export function useReplies(subject: Subject, commentId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: commentKeys.replies(subject, commentId),
    queryFn: ({ pageParam }) =>
      commentClient().listReplies({ commentId, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled,
  });
}

/** Whether a reply is among those read under the comments that are open on the screen. */
export function useHoldsReply(subject: Subject): (id: string) => boolean {
  const queryClient = useQueryClient();
  return (id) =>
    queryClient
      .getQueriesData<InfiniteData<engagement.ListRepliesResponse>>({
        queryKey: commentKeys.allReplies(subject),
        type: "active",
      })
      .some(([, read]) =>
        read?.pages.some((page) => page.replies.some((reply) => reply.id === id)),
      );
}

/** Shows a refusal, unless the account changed meanwhile (whoever took over sees nothing of it). */
export function showCommentError(error: unknown): void {
  if (error instanceof AccountChanged) return;
  toast.error(errorMessage(error, { namespace: "comments" }));
}

/** Sends one request as the account in use; `null` when another account took over. */
async function asCommenter<R>(
  request: (service: ReturnType<typeof commentClient>) => Promise<R>,
): Promise<R | null> {
  return (
    (await asAccount((account) => request(account.api.service(engagement.CommentService)))) ?? null
  );
}

/**
 * What the viewer does in a thread. Each call re-reads the thread and the
 * subject's counts once the server answered; a refusal is shown.
 */
export function useCommentActions(subject: Subject, onChanged?: () => void) {
  const queryClient = useQueryClient();
  const reread = () => {
    void queryClient.invalidateQueries({ queryKey: commentKeys.subject(subject) });
    void queryClient.invalidateQueries({ queryKey: commentKeys.linkedAll });
    void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
    onChanged?.();
  };
  const run = async <R>(
    request: (service: ReturnType<typeof commentClient>) => Promise<R>,
  ): Promise<R | null> => {
    try {
      const response = await asCommenter(request);
      if (response !== null) reread();
      return response;
    } catch (error) {
      showCommentError(error);
      return null;
    }
  };
  return {
    /** Writes a comment, or a reply to `parentId`; the answer, or `null` when nothing was written. */
    write: (written: CommentDraft) =>
      run((service) => service.createComment({ subject, ...written })),
    remove: async (comment: engagement.Comment) => {
      const removed = await run((service) => service.deleteComment({ commentId: comment.id }));
      if (removed) dropDraftsOf("comment", comment.id);
      return removed;
    },
    /** New words for one's own comment. */
    edit: (comment: engagement.Comment, text: string) =>
      run((service) => service.updateComment({ commentId: comment.id, text })),
    pin: (comment: engagement.Comment, pinned: boolean) =>
      run<unknown>((service) =>
        pinned
          ? service.pinComment({ commentId: comment.id })
          : service.unpinComment({ commentId: comment.id }),
      ),
    heart: (comment: engagement.Comment, hearted: boolean) =>
      run((service) => service.setCommentHeart({ commentId: comment.id, hearted })),
    /** The thread changed another way (`useDecision`): it and the subject's counts are read again. */
    reread,
    /** Likes or dislikes a comment, or takes that back. */
    react: async (comment: engagement.Comment, kind: engagement.ReactionKind | undefined) => {
      const target = { type: common.SubjectType.COMMENT, id: comment.id };
      try {
        const done = await asAccount<unknown>((account) => {
          const reactions = account.api.service(engagement.ReactionService);
          return kind === undefined
            ? reactions.removeReaction({ subject: target })
            : reactions.setReaction({ subject: target, reaction: { kind, emoji: "" } });
        });
        if (done) reread();
      } catch (error) {
        showCommentError(error);
      }
    },
  };
}
