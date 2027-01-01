import { useQuery, useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  changeReaction,
  engagementKeys,
  engagementLoader,
  LIKE,
  type ReactionChange,
  type Subject,
} from "@tokuly/core/engagement";
import { journal } from "@tokuly/core/query";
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

/** The engagement of one subject; calls of one moment travel together. `null` when it is gone or hidden from the caller. */
export const loadEngagement = engagementLoader(engagementClient);

/**
 * Counts, the viewer's own reactions and where the map shows it; `null` when the subject is gone or
 * hidden. The rows of a list each ask and share one request. The numbers stay live while a control
 * using `useSubjectLive` is on screen; the read goes through the journal, so counts pushed while it
 * was on its way are applied to its answer.
 */
export function useEngagement(subject: Subject, enabled = true) {
  return useQuery({
    queryKey: engagementKeys.subject(subject),
    queryFn: () => loadEngagement(subject),
    persister: journal,
    enabled: enabled && Boolean(subject.id),
    staleTime: 60_000,
  });
}

/**
 * Changes the viewer's reactions to a subject, as the account that tapped, shown at once
 * (`changeReaction`). Returns whether the server took it; a refusal is said in a toast.
 */
export function useReactionChange(subject: Subject): (change: ReactionChange) => Promise<boolean> {
  const queryClient = useQueryClient();
  return async (change) => {
    try {
      const taken = await asAccount(async (account) => {
        await changeReaction(
          queryClient,
          account.api.service(engagement.ReactionService),
          subject,
          change,
        );
        return true;
      });
      return taken ?? false;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
      return false;
    }
  };
}

/** The like of a subject. */
export function useLike(subject: Subject): (like: boolean) => Promise<boolean> {
  const change = useReactionChange(subject);
  return (like) => change(like ? { add: LIKE } : { removeAll: true });
}
