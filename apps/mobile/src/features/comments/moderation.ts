import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { create, engagement } from "@tokuly/api";
import { journal, nextCursor, pushTo } from "@tokuly/core/query";
import { useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { commentClient, showCommentError } from "./data";

/**
 * The comments that belong to the signed-in person, out of their threads: the ones that wait for
 * their review or came to their content, the ones they wrote, their rules and the people they
 * stopped from commenting (`tokuly.engagement.v1.CommentModerationService`).
 */
const moderationClient = () => api().service(engagement.CommentModerationService);

const { CommentStatus } = engagement;

export interface ReceivedFilter {
  status: engagement.CommentStatus;
  query: string;
  /** Only comments by whoever wrote this comment. */
  authorOfCommentId: string;
}

const ALL = ["engagement", "comments"] as const;

export const moderationKeys = {
  received: [...ALL, "received"] as const,
  receivedList: (filter: ReceivedFilter) => [...ALL, "received", filter] as const,
  mine: [...ALL, "mine"] as const,
  heldCount: [...ALL, "held-count"] as const,
  rules: [...ALL, "rules"] as const,
  blocked: [...ALL, "blocked"] as const,
};

/** How many comments wait for the signed-in person's review, across everything they own. */
export function useHeldCount() {
  return useQuery({
    queryKey: moderationKeys.heldCount,
    queryFn: async ({ signal }) =>
      Number(
        (
          await moderationClient().listReceivedComments(
            { status: CommentStatus.HELD, page: { limit: 1 } },
            { signal },
          )
        ).heldCount,
      ),
    // `reviewQueueChanged` pushes the count.
    persister: journal,
  });
}

/** The number of held comments moved (pushed to their owner): the count, and the lists again. */
export function applyReviewQueue(queryClient: QueryClient, event: engagement.EngagementEvent) {
  if (event.event.case !== "reviewQueueChanged") return;
  const held = Number(event.event.value.heldCount);
  pushTo<number>(queryClient, moderationKeys.heldCount, () => held);
  void queryClient.invalidateQueries({ queryKey: moderationKeys.received });
}

/** The comments other people wrote on the viewer's content. */
export function useReceivedComments(filter: ReceivedFilter) {
  return useInfiniteQuery({
    queryKey: moderationKeys.receivedList(filter),
    queryFn: ({ pageParam }) =>
      moderationClient().listReceivedComments({
        ...filter,
        page: { limit: 30, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** Everything the viewer has commented, newest first. */
export function useMyComments() {
  return useInfiniteQuery({
    queryKey: moderationKeys.mine,
    queryFn: ({ pageParam }) =>
      commentClient().listMyComments({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** The people who may not comment on the viewer's content. */
export function useBlockedCommenters() {
  return useInfiniteQuery({
    queryKey: moderationKeys.blocked,
    queryFn: ({ pageParam }) =>
      moderationClient().listBlockedCommenters({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

export type Decision = "approve" | "hide" | "delete" | "block";

const DONE = {
  approve: "comments:toast.approved",
  hide: "comments:toast.hidden",
  delete: "comments:toast.deleted",
  block: "comments:toast.blocked",
} as const;

function decide(account: Account, decision: Decision, commentId: string): Promise<unknown> {
  const moderation = account.api.service(engagement.CommentModerationService);
  switch (decision) {
    case "approve":
      return moderation.approveComment({ commentId });
    case "hide":
      return moderation.hideComment({ commentId });
    case "delete":
      return account.api.service(engagement.CommentService).deleteComment({ commentId });
    case "block":
      return moderation.blockCommenter({ target: { case: "commentId", value: commentId } });
  }
}

/**
 * What the owner decides about one comment. The lists, the count and every thread loaded are read
 * again before it counts as done, so the row shows (or leaves with) its new state.
 */
export function useDecision() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      decision,
      comment,
    }: {
      decision: Decision;
      comment: engagement.Comment;
    }) => {
      const done = await asAccount((account) => decide(account, decision, comment.id));
      if (!done) return;
      toast.success(i18n.t(DONE[decision], { name: nameOf(comment) }));
      await queryClient.invalidateQueries({ queryKey: ALL });
    },
    onError: showCommentError,
  });
}

/** Lets someone comment again. */
export function useUnblockCommenter() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blocked: engagement.BlockedCommenter) => {
      const done = await asAccount((account) =>
        account.api
          .service(engagement.CommentModerationService)
          .unblockCommenter({ blockId: blocked.id }),
      );
      if (!done) return;
      queryClient.setQueryData<InfiniteData<engagement.ListBlockedCommentersResponse>>(
        moderationKeys.blocked,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              commenters: page.commenters.filter((entry) => entry.id !== blocked.id),
            })),
          },
      );
      toast.success(
        i18n.t("comments:toast.unblocked", { name: nameOf({ author: blocked.commenter }) }),
      );
    },
    onError: showCommentError,
  });
}

/** The owner's screening rules. */
export function useModerationRules() {
  return useQuery({
    queryKey: moderationKeys.rules,
    queryFn: async () =>
      (await moderationClient().getModerationSettings({})).settings ??
      create(engagement.ModerationSettingsSchema),
  });
}

/**
 * Changes the rules. They are saved whole, so the changes go out one after another (`scope`),
 * each made from what the one before it left; the screen shows a change at once, and what the
 * server has when it refuses.
 */
export function useChangeRules() {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    scope: { id: "comment-rules" },
    onMutate: async (patch: RulesPatch) => {
      await queryClient.cancelQueries({ queryKey: moderationKeys.rules });
      const before = queryClient.getQueryData<engagement.ModerationSettings>(moderationKeys.rules);
      if (before) queryClient.setQueryData(moderationKeys.rules, { ...before, ...patch });
      return { before };
    },
    mutationFn: async (patch) => {
      const now = queryClient.getQueryData<engagement.ModerationSettings>(moderationKeys.rules);
      if (!now) return;
      const settings = { ...now, ...patch };
      return asAccount(({ api }) =>
        api.service(engagement.CommentModerationService).updateModerationSettings({ settings }),
      );
    },
    onSuccess: (saved) => {
      if (saved?.settings) queryClient.setQueryData(moderationKeys.rules, saved.settings);
    },
    onError: (_error, _change, context) => {
      queryClient.setQueryData(moderationKeys.rules, context?.before);
      void queryClient.invalidateQueries({ queryKey: moderationKeys.rules });
    },
  });
  return {
    isPending,
    /** Saves at once; a refusal is said in a toast. */
    change: (patch: RulesPatch) => void mutateAsync(patch).catch(showCommentError),
    /** The same for a form, which says the refusal at its field: rejects with it. */
    send: (patch: RulesPatch) => mutateAsync(patch),
  };
}

type RulesPatch = Partial<engagement.ModerationSettings>;
