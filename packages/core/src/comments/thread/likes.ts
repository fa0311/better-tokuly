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
 * topic, which each row on screen follows (`subjectTopic`), and count everybody. The creator's heart is given
 * with the same kind of tap.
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

/**
 * A tap on a comment that the server confirms. It shows at once (`guess`), what the server answers takes its
 * place, and a refusal puts `before` back and is thrown on. What is pushed while the request is on its way is
 * newer than either, and stays. `send` resolves to nothing where nobody is there to send it for.
 */
async function tap<A>(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  { guess, answered, before }: { guess: Patch; answered(answer: A): Patch; before: Patch },
  send: () => Promise<A | undefined>,
): Promise<void> {
  patchHeld(queryClient, subject, commentId, guess);
  const request = send();
  await patchHeldAfter(
    queryClient,
    subject,
    commentId,
    request.then(
      (answer) => (answer === undefined ? before : answered(answer)),
      () => before,
    ),
  );
  await request;
}

/** Likes or dislikes a comment, or takes back what the reader gave it (no `kind`). */
export function likeComment(
  queryClient: QueryClient,
  subject: Subject,
  comment: Comment,
  kind: Kind,
  send: () => Promise<{ reactions?: engagement.ReactionSummary } | undefined>,
): Promise<void> {
  const { LIKE, DISLIKE } = engagement.ReactionKind;
  /** Counted from what the comment holds by then: a second tap before it was drawn again adds nothing. */
  const moved = ({ viewer }: Comment, each: engagement.ReactionKind) =>
    (kind === each ? 1n : 0n) - (viewer?.reaction?.kind === each ? 1n : 0n);
  return tap(
    queryClient,
    subject,
    comment.id,
    {
      guess: (now) =>
        withOwn(
          {
            ...now,
            likeCount: now.likeCount + moved(now, LIKE),
            dislikeCount: now.dislikeCount + moved(now, DISLIKE),
          },
          kind,
        ),
      answered:
        ({ reactions }) =>
        (now) =>
          withOwn({ ...now, ...(reactions && numbersOf(reactions)) }, kind),
      before: (now) => withOwn({ ...now, ...numbersOf(comment) }, comment.viewer?.reaction?.kind),
    },
    send,
  );
}

/** Gives a comment the creator's heart, or takes it back. */
export function heartComment(
  queryClient: QueryClient,
  subject: Subject,
  comment: Comment,
  hearted: boolean,
  send: () => Promise<object | undefined>,
): Promise<void> {
  const guess: Patch = (now) => ({ ...now, hearted });
  return tap(
    queryClient,
    subject,
    comment.id,
    {
      guess,
      answered: () => guess,
      before: (now) => ({ ...now, hearted: comment.hearted }),
    },
    send,
  );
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
