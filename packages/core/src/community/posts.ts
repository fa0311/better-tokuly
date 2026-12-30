/**
 * What a community's posts say of themselves wherever they are drawn: beside the name of who wrote
 * one, and on the card of a thread. The screens of each app own only the look.
 */
import { community, toMillis } from "@tokuly/api";

/** A mark beside the name of who wrote a post. */
export type AuthorMark = "anonymous" | "mine";

/**
 * The marks beside a post's author. A name says who wrote it, also to the person themselves; under a
 * pseudonym the viewer is told which posts are their own, as the server says (`viewer.mine`).
 */
export function authorMarks({
  pseudonym,
  mine,
}: {
  pseudonym?: community.Pseudonym;
  mine?: boolean;
}): AuthorMark[] {
  if (!pseudonym) return [];
  return mine ? ["anonymous", "mine"] : ["anonymous"];
}

/** What state a thread is in. */
export type ThreadFlag = "pinned" | "announcement" | "locked" | "hidden";

export function threadFlags(thread: community.Thread): ThreadFlag[] {
  const is: Record<ThreadFlag, boolean> = {
    pinned: thread.pinned,
    announcement: thread.announcement,
    locked: thread.locked,
    hidden: thread.state === community.PostState.HIDDEN,
  };
  return (Object.keys(is) as ThreadFlag[]).filter((flag) => is[flag]);
}

/** How many of its tags a card names. */
const CARD_TAGS = 3;

/** What the card of a thread shows besides its author, title and text. */
export function threadCard(thread: community.Thread) {
  const { viewer } = thread;
  const replies = viewer?.unreadReplyCount ?? 0;
  return {
    /** When it was written: it stands under the name of who wrote it. */
    at: toMillis(thread.createdAt),
    flags: threadFlags(thread),
    picture: thread.images[0],
    replies: thread.replyCount,
    likes: Number(thread.likeCount),
    /** How many voted, of a thread with a poll. */
    voters: thread.poll?.voterCount,
    tags: thread.tags.slice(0, CARD_TAGS),
    /** The words of the unread mark: how many replies are new, or that the thread itself is. */
    unread: !viewer?.unread
      ? undefined
      : replies > 0
        ? { label: "thread.unreadReplies" as const, count: replies }
        : { label: "thread.new" as const, count: 0 },
  };
}
