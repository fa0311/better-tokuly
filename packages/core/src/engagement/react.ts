import type { QueryClient } from "@tanstack/query-core";
import type { engagement } from "@tokuly/api";
import type { ClientSource } from "../query";
import { answerReaction } from "./cache";
import { engagementKeys } from "./keys";
import {
  type Engagement,
  type ReactionChange,
  type Subject,
  type ViewerReaction,
  withReactionChange,
} from "./model";

/** A reaction as a request names it: its kind and emoji, nothing the server described. */
const asRequest = ({ kind, emoji }: ViewerReaction) => ({ kind, emoji });

/**
 * Changes the caller's reactions to a subject: adds one (under the subject's rules a new one may replace the
 * old), takes one back, or takes all back. The controls show it at once and the server's totals replace the
 * guess (`answerReaction`); a refusal puts things back, has the numbers read again and is thrown on. `onAdd`
 * is told of one that goes out, with the subject's UUID where it is known: realtime names the subject by it.
 */
export async function changeReaction(
  queryClient: QueryClient,
  client: ReturnType<ClientSource<typeof engagement.ReactionService>>,
  subject: Subject,
  change: ReactionChange,
  onAdd?: (subjectId: string, reaction: ViewerReaction) => void,
): Promise<void> {
  const key = engagementKeys.subject(subject);
  await queryClient.cancelQueries({ queryKey: key, exact: true });
  const before = queryClient.getQueryData<Engagement | null>(key);
  if (before) {
    const after = withReactionChange(before, change);
    if (after === before) return;
    queryClient.setQueryData(key, after);
  }
  if ("add" in change) onAdd?.(before?.subjectId || subject.id, change.add);
  try {
    await answerReaction(
      queryClient,
      subject,
      before,
      "add" in change
        ? client.setReaction({ subject, reaction: asRequest(change.add) })
        : client.removeReaction({
            subject,
            reaction: "remove" in change ? asRequest(change.remove) : undefined,
          }),
    );
  } catch (error) {
    void queryClient.invalidateQueries({ queryKey: key, exact: true });
    throw error;
  }
  void queryClient.invalidateQueries({ queryKey: engagementKeys.reactorsOf(subject) });
  void queryClient.invalidateQueries({ queryKey: engagementKeys.myReactions });
}

/** How an emoji of a reaction is read out and copied: the shortcode for a custom one. */
export const reactionLabel = (emoji: string, custom?: { name: string }): string =>
  custom ? `:${custom.name}:` : emoji;
