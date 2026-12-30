import { useQuery } from "@tanstack/react-query";
import { engagement, video } from "@tokuly/api";
import { heldCountKey, heldCountQuery } from "@tokuly/core/comments/moderation";
import { threadKeys } from "@tokuly/core/comments/thread";
import { api } from "#/lib/api";

export const commentClient = () => api().service(engagement.CommentService);
export const moderationClient = () => api().service(engagement.CommentModerationService);
export const reactionClient = () => api().service(engagement.ReactionService);
/** Channels are the identities a comment can be written as. */
const channelClient = () => api().service(video.ChannelService);

/** Query keys of comments. They start with `"engagement"`, the domain that serves them. */
export const commentKeys = {
  all: ["engagement", "comments"] as const,
  ...threadKeys,
  mine: ["engagement", "comments", "mine"] as const,
  received: ["engagement", "comments", "received"] as const,
  receivedList: (filter: ReceivedFilter) => ["engagement", "comments", "received", filter] as const,
  heldCount: heldCountKey,
  rules: ["engagement", "comments", "rules"] as const,
  blocked: ["engagement", "comments", "blocked"] as const,
  identities: ["engagement", "comments", "identities"] as const,
};

export interface ReceivedFilter {
  status: engagement.CommentStatus;
  query: string;
  /** Only comments by whoever wrote this comment. */
  authorOfCommentId: string;
}

/** The channels the signed-in person can comment as. Empty for people without a channel. */
export function useCommentIdentities(enabled: boolean) {
  return useQuery({
    queryKey: commentKeys.identities,
    queryFn: async () =>
      (await channelClient().listMyChannels({})).channels.flatMap((channel) =>
        channel.summary ? [channel.summary] : [],
      ),
    staleTime: 5 * 60_000,
    enabled,
  });
}

/** How many comments wait for the signed-in person's review, across everything they own. */
export const useHeldCount = (enabled = true) =>
  useQuery({ ...heldCountQuery(moderationClient), enabled });
