import { useQuery, useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  answerReaction,
  type Engagement,
  engagementKeys,
  LIKE,
  type ReactionChange,
  type Subject,
  toEngagement,
  type ViewerReaction,
  withReactionChange,
} from "@tokuly/core/engagement";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

/**
 * Reactions of anything with a subject (comments are `#/features/comments`). The
 * rules are `@tokuly/core/engagement`; this is their wiring to the phone.
 */
export const engagementClient = () => api().service(engagement.EngagementService);
export const reactionClient = () => api().service(engagement.ReactionService);

/** Counts and the viewer's own reactions; `null` when the subject is gone or hidden. */
export function useEngagement(subject: Subject, enabled = true) {
  return useQuery({
    queryKey: engagementKeys.subject(subject),
    queryFn: async (): Promise<Engagement | null> => {
      const { engagement: found } = await engagementClient().getEngagement({ subject });
      return found ? toEngagement(found) : null;
    },
    enabled: enabled && Boolean(subject.id),
    staleTime: 60_000,
  });
}

/**
 * The like of a subject, shown at once; the server's totals replace the
 * guess when they arrive and a refusal puts things back (`answerReaction`),
 * as the account that tapped.
 */
export function useLike(subject: Subject): (like: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  return async (like) => {
    const key = engagementKeys.subject(subject);
    try {
      await asAccount(async (account) => {
        const reactions = account.api.service(engagement.ReactionService);
        await queryClient.cancelQueries({ queryKey: key, exact: true });
        const before = queryClient.getQueryData<Engagement | null>(key);
        const change = like ? { add: LIKE } : { removeAll: true as const };
        if (before) queryClient.setQueryData(key, withReactionChange(before, change));
        await answerReaction(
          queryClient,
          subject,
          before,
          like
            ? reactions.setReaction({ subject, reaction: { kind: LIKE.kind, emoji: "" } })
            : reactions.removeReaction({ subject }),
        );
      });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
}

/** A reaction as a request names it: its kind and emoji, nothing the server described. */
const asRequest = (reaction: ViewerReaction) => ({ kind: reaction.kind, emoji: reaction.emoji });

/**
 * Changes the viewer's reactions to a subject, as the account that tapped:
 * adds one (under the subject's rules a new one may replace the old), takes
 * one back, or takes all back. Shown at once; the server's totals replace
 * the guess when they arrive, and a refusal puts things back with a toast
 * (`answerReaction`). The web's `useReactionChange`.
 */
export function useReactionChange(subject: Subject): (change: ReactionChange) => Promise<void> {
  const queryClient = useQueryClient();
  return async (change) => {
    const key = engagementKeys.subject(subject);
    try {
      await asAccount(async (account) => {
        const reactions = account.api.service(engagement.ReactionService);
        await queryClient.cancelQueries({ queryKey: key, exact: true });
        const before = queryClient.getQueryData<Engagement | null>(key);
        if (before) {
          const after = withReactionChange(before, change);
          if (after === before) return;
          queryClient.setQueryData(key, after);
        }
        await answerReaction(
          queryClient,
          subject,
          before,
          "add" in change
            ? reactions.setReaction({ subject, reaction: asRequest(change.add) })
            : reactions.removeReaction({
                subject,
                reaction: "remove" in change ? asRequest(change.remove) : undefined,
              }),
        );
        void queryClient.invalidateQueries({ queryKey: engagementKeys.reactorLists });
      });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
}
