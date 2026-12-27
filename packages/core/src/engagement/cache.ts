import type { QueryClient } from "@tanstack/query-core";
import type { common, engagement } from "@tokuly/api";
import { pushAfter, pushInTurn, pushToAll, readInTurn, reread } from "../query";
import { engagementKeys } from "./keys";
import { type Engagement, reactionFields, type Subject, withCounters } from "./model";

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
  fields: (answer: A, current: Engagement | null) => Partial<Engagement>,
): Promise<A> {
  await pushAfter<Engagement | null>(queryClient, engagementKeys.subject(subject), async () => {
    try {
      const answer = await request;
      return (current) => ({ ...current, ...fields(answer, current) });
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
  await answerEngagement(queryClient, subject, before, request, ({ reactions }, current) => {
    const fields = reactionFields(reactions);
    return { ...fields, apart: { comments: 0, ...current?.apart, ...fields.apart } };
  });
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

/** What is read again when a subject's numbers are out of date, and no push is applied to meanwhile. */
const numbersOf = (type: common.SubjectType, uuid: string) => `counters:${type}:${uuid}`;

/**
 * A realtime `counters_changed`: applied to every cached entry of that subject
 * (it may be cached under its short ID too), and to their reads in flight. A
 * read that answers under the short ID is only known to be this subject once
 * it lands, so the change is kept for every read of that type and checks then.
 */
export function applyCounters(
  queryClient: QueryClient,
  type: common.SubjectType,
  uuid: string,
  counters: engagement.CountersChanged,
): void {
  pushInTurn(queryClient, numbersOf(type, uuid), () =>
    pushToAll<Engagement | null>(queryClient, [...engagementKeys.subjects, type], (current) =>
      current.subjectId === uuid ? withCounters(current, counters) : current,
    ),
  );
}

/**
 * A realtime `counters_outdated`: everybody's numbers of the subject moved by something the caller's
 * did not, or the other way round. They are read again; what is on screen stays until they are in.
 */
export function rereadCounters(
  queryClient: QueryClient,
  type: common.SubjectType,
  uuid: string,
): Promise<void> {
  return readInTurn(queryClient, numbersOf(type, uuid), () => {
    const held = queryClient.getQueryCache().findAll({
      queryKey: [...engagementKeys.subjects, type],
      // One on its first read may be this subject under its short ID.
      predicate: ({ state }) => {
        const data = state.data as Engagement | null | undefined;
        return data === undefined || data?.subjectId === uuid;
      },
    });
    return reread(
      queryClient,
      held.map((query) => query.queryKey),
    );
  });
}

/**
 * A post is off the map: it no longer offers the way there, wherever its engagement is held.
 * `gone` says whether what a reading of that number answered goes.
 */
export function dropWhere(
  queryClient: QueryClient,
  whereId: string,
  gone: (readNumber: bigint) => boolean,
): void {
  pushToAll<Engagement | null>(queryClient, engagementKeys.subjects, (held) =>
    held?.whereId === whereId && gone(held.whereReadNumber) ? { ...held, whereId: "" } : held,
  );
}

/** Asks again about every post held as being on the map, when which of them are is not known. */
export async function rereadWheres(queryClient: QueryClient): Promise<void> {
  await queryClient.invalidateQueries({
    queryKey: engagementKeys.subjects,
    predicate: ({ state }) => Boolean((state.data as Engagement | null | undefined)?.whereId),
  });
}
