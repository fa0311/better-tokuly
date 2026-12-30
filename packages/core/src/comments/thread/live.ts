import type { QueryClient } from "@tanstack/query-core";
import { type engagement, isNotFound } from "@tokuly/api";
import { type Subject, subjectTopic } from "../../engagement";
import {
  type ClientSource,
  followTopic,
  pushInTurn,
  readInTurn,
  reread,
  type TopicConnection,
} from "../../query";
import {
  type ReplyPages,
  type ThreadPages,
  withComment,
  withoutComment,
  withoutReply,
  withPinned,
  withPushedTotal,
  withReply,
  withTotal,
  withUpdated,
  withUpdatedReply,
} from "./cache";
import {
  dropFocused,
  listedComment,
  updateReplies,
  updateRepliesAfter,
  updateThread,
  updateThreadAfter,
  viewerStateFor,
} from "./changes";
import { threadKeys } from "./keys";

type Comment = engagement.Comment;
type Comments = ClientSource<typeof engagement.CommentService>;

/** Told of a comment the thread does not list, right before it is put there; `parentId` when it is a reply. */
export type Arriving = (comment: Comment, parentId: string) => void;

/** What is read again when a thread's number of comments is out of date, and no push is applied to meanwhile. */
const totalOf = (key: Subject) => `comment-total:${key.type}:${key.id}`;

/** The comment an event is about: carried by the event, or fetched when the author's blocks kept it out. */
async function eventComment(
  comments: Comments,
  carried: Comment | undefined,
  commentId: string,
): Promise<Comment | undefined> {
  if (carried) return carried;
  try {
    return (await comments().getComment({ commentId })).comment;
  } catch (error) {
    // Refused: this viewer is not meant to see it.
    if (isNotFound(error)) return undefined;
    throw error;
  }
}

/** A comment as cached: in its parent's replies, or in any sort order of the thread. */
function listed(
  queryClient: QueryClient,
  subject: Subject,
  commentId: string,
  parentId: string,
): Comment | undefined {
  if (parentId)
    return queryClient
      .getQueryData<ReplyPages>(threadKeys.replies(subject, parentId))
      ?.pages.flatMap((page) => page.replies)
      .find((reply) => reply.id === commentId);
  return listedComment(queryClient, subject, commentId);
}

/** Puts what `read` answers where the comment is listed, after what was pushed meanwhile. */
function placeAfter(
  queryClient: QueryClient,
  key: Subject,
  parentId: string,
  read: () => Promise<Comment | undefined>,
  inThread: (data: ThreadPages, comment: Comment) => ThreadPages,
  inReplies: (data: ReplyPages, comment: Comment) => ReplyPages,
): Promise<void> {
  return parentId
    ? updateRepliesAfter(queryClient, key, parentId, async () => {
        const comment = await read();
        return comment && ((data) => inReplies(data, comment));
      })
    : updateThreadAfter(queryClient, key, async () => {
        const comment = await read();
        return comment && ((data) => inThread(data, comment));
      });
}

/**
 * Applies one pushed event of a subject's topic to its cached thread and
 * replies. Every change goes through the read journal (`updateThread`, and
 * `updateThreadAfter` where a comment is fetched first), so neither a read on
 * its way nor a fetch that answers late brings back a removed comment.
 */
export async function applyThreadEvent(
  queryClient: QueryClient,
  comments: Comments,
  key: Subject,
  canModerate: boolean,
  event: engagement.EngagementEvent["event"],
  arriving?: Arriving,
): Promise<void> {
  switch (event.case) {
    case "commentAdded": {
      const { commentId, parentId } = event.value;
      const carried = event.value.comment;
      return placeAfter(
        queryClient,
        key,
        parentId,
        async () => {
          const comment = await eventComment(comments, carried, commentId);
          if (!comment) return undefined;
          // Pushes carry no viewer state. A comment the cache already holds keeps the state it has
          // (it may be the viewer's own, just approved); a new one is someone else's.
          const known = listed(queryClient, key, commentId, parentId);
          if (known) return comment;
          arriving?.(comment, parentId);
          return comment.viewer ? comment : { ...comment, viewer: viewerStateFor(canModerate) };
        },
        (data, comment) => withComment(data, comment, false),
        (data, comment) => withReply(data, comment),
      );
    }
    case "commentUpdated": {
      const { commentId, parentId } = event.value;
      const carried = event.value.comment;
      const place = () =>
        placeAfter(
          queryClient,
          key,
          parentId,
          () => eventComment(comments, carried, commentId),
          withUpdated,
          withUpdatedReply,
        );
      return carried ? place() : readInTurn(queryClient, `comment:${commentId}`, place);
    }
    case "commentRemoved": {
      const { commentId, parentId } = event.value;
      const remove = () => {
        if (parentId)
          updateReplies(queryClient, key, parentId, (data) => withoutReply(data, commentId));
        // Counts follow with `countersChanged`.
        else updateThread(queryClient, key, (data) => withoutComment(data, commentId, 0));
        dropFocused(queryClient, commentId);
      };
      if (!listed(queryClient, key, commentId, parentId)?.viewer?.isAuthor) return remove();
      // The viewer's own comment may only have been hidden or held again: they keep seeing it,
      // with its state.
      let kept = false;
      await placeAfter(
        queryClient,
        key,
        parentId,
        async () => {
          const comment = await eventComment(comments, undefined, commentId);
          kept = comment !== undefined;
          return comment;
        },
        withUpdated,
        withUpdatedReply,
      );
      if (!kept) remove();
      return;
    }
    case "commentPinned": {
      const { commentId, pinned } = event.value;
      updateThread(queryClient, key, (data) => withPinned(data, commentId, pinned));
      if (!pinned || listed(queryClient, key, commentId, "")) return;
      // The pinned comment sits on a page that is not loaded: bring it in, pinned.
      return updateThreadAfter(queryClient, key, async () => {
        const comment = await eventComment(comments, undefined, commentId);
        return (
          comment && ((data) => withPinned(withComment(data, comment, false), commentId, true))
        );
      });
    }
    case "countersChanged": {
      const total = event.value.commentCount;
      pushInTurn(queryClient, totalOf(key), () =>
        updateThread(queryClient, key, (data) => withPushedTotal(data, total)),
      );
      return;
    }
    // Everybody's number moved by a comment the viewer's did not, or the other way round: only the
    // number is read, the comments on screen stay where they are.
    case "countersOutdated":
      return readInTurn(queryClient, totalOf(key), () =>
        updateThreadAfter(queryClient, key, async () => {
          const read = await comments().listComments({ subject: key, page: { limit: 1 } });
          return (data) => withTotal(data, read);
        }),
      );
    default:
      return;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The UUID of what a thread is on, which its topic is named by: a comment read tells it for a short ID. */
export const threadUuid = ({ id }: Subject, comments: readonly Comment[]): string | undefined =>
  UUID.test(id) ? id : comments[0]?.subject?.id;

/** Reads a subject's comments again, in every order, and the replies under them. */
export const rereadThread = (queryClient: QueryClient, subject: Subject): Promise<void> =>
  reread(queryClient, [threadKeys.subject(subject), threadKeys.repliesOf(subject)]);

/**
 * Keeps a subject's cached thread current from its realtime topic: comments
 * arrive, change, get pinned and leave while the thread is on screen.
 * `uuid` is the subject's UUID (topics are not addressed by short ID).
 * `arriving` hears of someone's new comment before it is listed, for a screen
 * that does not show it at once. Returns a function that stops it.
 */
export function followThread(
  queryClient: QueryClient,
  connection: TopicConnection,
  comments: Comments,
  key: Subject,
  uuid: string,
  canModerate: boolean,
  arriving?: Arriving,
): () => void {
  return followTopic(connection, subjectTopic(key.type, uuid), {
    onFrame: ({ body }) => {
      if (body.case !== "engagement") return;
      const { subject, event } = body.value as engagement.EngagementEvent;
      if (subject?.type !== key.type || subject.id !== uuid) return;
      void applyThreadEvent(queryClient, comments, key, canModerate, event, arriving).catch(() => {
        // A failed catch-up read only delays the update until the next read.
      });
    },
    // In effect (first, or back after a gap): whatever happened before, including while the
    // comments were first being read, is caught up by reading again, replies too.
    onSubscribed: () => void rereadThread(queryClient, key),
  });
}
