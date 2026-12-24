import type { QueryClient } from "@tanstack/query-core";
import type { engagement } from "@tokuly/api";
import { pushAfter, pushToAll } from "../query";
import { engagementKeys } from "./keys";
import { type Engagement, reactionFields, type Subject } from "./model";

/*
 * The answers to the caller's own changes of a subject's engagement, over the
 * guess the controls showed at once. Each takes the request as it is sent,
 * and `before`, what the subject held before the guess. The answer's fields
 * are written, and then the counts pushed while it was on its way
 * (`pushAfter`: an answer is a read), so they are not undone. A refusal puts
 * back `before` with those pushes on top, and is thrown on.
 */

/** Writes what `fields` takes from the answer; resolves to the answer. */
async function answerEngagement<A>(
  queryClient: QueryClient,
  subject: Subject,
  before: Engagement | null | undefined,
  request: Promise<A>,
  fields: (answer: A) => Partial<Engagement>,
): Promise<A> {
  await pushAfter<Engagement | null>(queryClient, engagementKeys.subject(subject), async () => {
    try {
      const changed = fields(await request);
      return (current) => ({ ...current, ...changed });
    } catch {
      return before ? () => before : undefined;
    }
  });
  return request;
}

/** The answer to adding or taking back a reaction (the guess: `withReactionChange`). */
export async function answerReaction(
  queryClient: QueryClient,
  subject: Subject,
  before: Engagement | null | undefined,
  request: Promise<{ reactions?: engagement.ReactionSummary }>,
): Promise<void> {
  await answerEngagement(queryClient, subject, before, request, ({ reactions }) =>
    reactionFields(reactions),
  );
}

/** The answer to saving a subject or taking it out of the caller's bookmarks; resolves to it. */
export function answerBookmark<A extends { bookmarked: boolean; bookmarkCount: bigint }>(
  queryClient: QueryClient,
  subject: Subject,
  before: Engagement | null | undefined,
  request: Promise<A>,
): Promise<A> {
  return answerEngagement(queryClient, subject, before, request, (answer) => ({
    bookmarked: answer.bookmarked,
    bookmarkCount: Number(answer.bookmarkCount),
  }));
}

/** A post is off the map: it no longer offers the way there, wherever its engagement is held. */
export function dropWhere(queryClient: QueryClient, whereId: string): void {
  pushToAll<Engagement | null>(queryClient, engagementKeys.subjects, (held) =>
    held?.whereId === whereId ? { ...held, whereId: "" } : held,
  );
}

/** Asks again about every post held as being on the map, when which of them are is not known. */
export async function rereadWheres(queryClient: QueryClient): Promise<void> {
  await queryClient.invalidateQueries({
    queryKey: engagementKeys.subjects,
    predicate: ({ state }) => Boolean((state.data as Engagement | null | undefined)?.whereId),
  });
}
