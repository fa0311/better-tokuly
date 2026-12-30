import type { QueryClient } from "@tanstack/query-core";
import { create, engagement, isNotFound } from "@tokuly/api";
import type { Subject } from "../../engagement";
import {
  type ClientSource,
  pushAfter,
  pushInTurn,
  pushToAll,
  readInTurn,
  type Update,
} from "../../query";
import { withPatched, withPatchedFocused, withPatchedReply } from "./cache";
import { threadKeys } from "./keys";

/*
 * The likes and dislikes of a comment. A comment is a subject of its own: its numbers are told on its own
 * topic, which each row on screen follows (`subjectTopic`), and count everybody.
 */

type Comment = engagement.Comment;
type Patch = (comment: Comment) => Comment;
type Change = (data: never, commentId: string, patch: Patch) => object;

/** Wherever a subject's comments are held. */
const heldUnder = (subject: Subject) =>
  [
    { queryKey: threadKeys.subject(subject), change: withPatched as Change },
    { queryKey: threadKeys.repliesOf(subject), change: withPatchedReply as Change },
    { queryKey: threadKeys.focusedAll, change: withPatchedFocused as Change },
  ] as const;

function patchHeld(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  patch: Patch,
): void {
  for (const { queryKey, change } of heldUnder(subject))
    pushToAll<unknown>(queryClient, queryKey, (data) => change(data as never, commentId, patch));
}

/** `patchHeld` for what `read` decides: it lands after the pushes made while that is on its way. */
async function patchHeldAfter(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  read: Promise<Patch | undefined>,
): Promise<void> {
  await Promise.all(
    heldUnder(subject).flatMap(({ queryKey, change }) =>
      queryClient
        .getQueryCache()
        .findAll({ queryKey })
        .map((query) =>
          pushAfter<unknown>(queryClient, query.queryKey, async () => {
            const patch = await read;
            return (
              patch && (((data) => change(data as never, commentId, patch)) as Update<unknown>)
            );
          }),
        ),
    ),
  );
}

type Kind = engagement.ReactionKind | undefined;
type Numbers = Pick<Comment, "likeCount" | "dislikeCount">;

const numbersOf = ({ likeCount, dislikeCount }: Numbers): Numbers => ({ likeCount, dislikeCount });

const withOwn = (comment: Comment, kind: Kind): Comment => ({
  ...comment,
  viewer: comment.viewer && {
    ...comment.viewer,
    reaction: kind === undefined ? undefined : create(engagement.ReactionSchema, { kind }),
  },
});

/** The thumb answers the tap at once; the server's numbers follow (`answerLike`). */
export function guessLike(
  queryClient: QueryClient,
  subject: Subject,
  comment: Comment,
  kind: Kind,
): void {
  const { LIKE, DISLIKE } = engagement.ReactionKind;
  const held = comment.viewer?.reaction?.kind;
  const moved = (each: engagement.ReactionKind) =>
    (kind === each ? 1n : 0n) - (held === each ? 1n : 0n);
  patchHeld(queryClient, subject, comment.id, (now) =>
    withOwn(
      {
        ...now,
        likeCount: now.likeCount + moved(LIKE),
        dislikeCount: now.dislikeCount + moved(DISLIKE),
      },
      kind,
    ),
  );
}

type Answer = { reactions?: engagement.ReactionSummary } | undefined;

/**
 * The answer to the reader's like or dislike, or to taking it back. Takes the request as it is sent: numbers
 * pushed while it was on its way are newer than what it says. A refusal is thrown on, and puts back `before`,
 * the comment as it was before a guess; whatever else changed meanwhile stays.
 */
export async function answerLike(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  kind: Kind,
  request: Promise<Answer>,
  before?: Comment,
): Promise<Answer> {
  await patchHeldAfter(
    queryClient,
    subject,
    commentId,
    request.then(
      (answer): Patch | undefined =>
        answer &&
        ((now) => withOwn({ ...now, ...(answer.reactions && numbersOf(answer.reactions)) }, kind)),
      (): Patch | undefined =>
        before &&
        ((now) => withOwn({ ...now, ...numbersOf(before) }, before.viewer?.reaction?.kind)),
    ),
  );
  return request;
}

/** What is read again when a comment's numbers are out of date, and no push is applied to meanwhile. */
const likesOf = (commentId: string) => `comment-likes:${commentId}`;

/** Applies what a comment's own topic tells of its numbers; the comment stays where it stands. */
export async function applyLikes(
  queryClient: QueryClient,
  comments: ClientSource<typeof engagement.CommentService>,
  subject: Subject,
  commentId: string,
  event: engagement.EngagementEvent["event"],
): Promise<void> {
  if (event.case === "countersChanged") {
    const { reactions } = event.value;
    if (reactions)
      pushInTurn(queryClient, likesOf(commentId), () =>
        patchHeld(queryClient, subject, commentId, (now) => ({ ...now, ...numbersOf(reactions) })),
      );
  } else if (event.case === "countersOutdated") {
    await readInTurn(queryClient, likesOf(commentId), async () => {
      try {
        const { comment } = await comments().getComment({ commentId });
        if (comment)
          patchHeld(queryClient, subject, commentId, (now) => ({ ...now, ...numbersOf(comment) }));
      } catch (error) {
        // Gone, or not for this reader any more: the thread's own topic says so.
        if (!isNotFound(error)) throw error;
      }
    });
  }
}
