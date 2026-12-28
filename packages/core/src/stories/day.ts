import type { common, moments, notes } from "@tokuly/api";
import { type DayPost, isUnseen, postedAt, postOf, storyPosts } from "./segments";

/** What one person posted today, under one ring. */
export interface DayReel {
  user: common.UserSummary;
  /** Oldest first, the order they play in. */
  posts: DayPost[];
  /** Something of it was not watched yet: the ring is coloured. */
  unseen: boolean;
}

/** What each domain answers for itself; the row only puts it together. */
export interface DayPosts {
  /** The story tray: the viewer's own reel and their friends'. */
  stories?: readonly notes.StoryReel[];
  /** Friends' moments of their day, and the viewer's own. */
  moments?: readonly moments.Moment[];
  /** Friends' vlogs of the last 24 hours, and the viewer's own of today. */
  vlogs?: readonly moments.Vlog[];
}

/**
 * The row above ともだち: one reel for each person who posted a story, their moment or a vlog
 * today. The viewer's own comes first, then who has something unseen, then the rest, the latest
 * first. Who may see a post was decided by its domain; nothing is decided here.
 */
export function dayReels(
  { stories = [], moments = [], vlogs = [] }: DayPosts,
  myId: string,
): DayReel[] {
  const people = new Map<string, { user: common.UserSummary; posts: Map<string, DayPost> }>();
  const add = (user: common.UserSummary | undefined, posts: readonly DayPost[]) => {
    if (!user || posts.length === 0) return;
    const person = people.get(user.id) ?? { user, posts: new Map() };
    for (const post of posts) person.posts.set(postOf(post).id, post);
    people.set(user.id, person);
  };
  for (const reel of stories)
    add(
      reel.user,
      storyPosts(reel.stories).filter((post) => post.kind === "story" && post.story.items.length),
    );
  for (const moment of moments) add(moment.author, [{ kind: "moment", moment }]);
  for (const vlog of vlogs) add(vlog.author, [{ kind: "vlog", vlog }]);

  return [...people.values()]
    .map(({ user, posts }) => {
      const inOrder = [...posts.values()].sort((a, b) => postedAt(a) - postedAt(b));
      return {
        reel: { user, posts: inOrder, unseen: user.id !== myId && inOrder.some(isUnseen) },
        latest: postedAt(inOrder.at(-1)!),
      };
    })
    .sort((a, b) => rank(a.reel, myId) - rank(b.reel, myId) || b.latest - a.latest)
    .map(({ reel }) => reel);
}

const rank = (reel: DayReel, myId: string) => (reel.user.id === myId ? 0 : reel.unseen ? 1 : 2);
