import type { QueryClient } from "@tanstack/query-core";
import { create, engagement, isNotFound } from "@tokuly/api";
import type { Subject } from "../../engagement";
import {
  type ClientSource,
  type HeldIn,
  patchHeld,
  pushInTurn,
  readInTurn,
  tap,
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

/** Wherever a subject's comments are held: a comment of theirs, by its ID. */
const heldAt = (subject: Subject, commentId: string): HeldIn<Comment>[] => [
  {
    queryKey: threadKeys.subject(subject),
    change: (data, patch) => withPatched(data, commentId, patch),
  },
  {
    queryKey: threadKeys.repliesOf(subject),
    change: (data, patch) => withPatchedReply(data, commentId, patch),
  },
  {
    queryKey: threadKeys.focusedAll,
    change: (data, patch) => withPatchedFocused(data, commentId, patch),
  },
];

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
    `comment-like:${comment.id}`,
    heldAt(subject, comment.id),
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
    `comment-heart:${comment.id}`,
    heldAt(subject, comment.id),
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
        patchHeld(queryClient, heldAt(subject, commentId), (now) => ({
          ...now,
          ...numbersOf(reactions),
        })),
      );
  } else if (event.case === "countersOutdated") {
    await readInTurn(queryClient, likesOf(commentId), async () => {
      try {
        const { comment } = await comments().getComment({ commentId });
        if (comment)
          patchHeld(queryClient, heldAt(subject, commentId), (now) => ({
            ...now,
            ...numbersOf(comment),
          }));
      } catch (error) {
        // Gone, or not for this reader any more: the thread's own topic says so.
        if (!isNotFound(error)) throw error;
      }
    });
  }
}
