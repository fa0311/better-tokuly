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
  /** The viewer's own moment of today. */
  moment?: moments.Moment;
  /** Friends' moments of their day, as they are read. */
  moments?: { pages: readonly { moments: readonly moments.Moment[] }[] };
  /** The viewer's own vlogs of today. */
  myVlogs?: readonly moments.Vlog[];
  /** Friends' vlogs of the last 24 hours, as they are read. */
  vlogs?: { pages: readonly { vlogs: readonly moments.Vlog[] }[] };
}

/**
 * The row above ともだち: one reel for each person who posted a story, their moment or a vlog
 * today. The viewer's own comes first, then who has something unseen, then the rest, the latest
 * first. Who may see a post was decided by its domain; nothing is decided here.
 */
export function dayReels(
  { stories = [], moment, moments, myVlogs = [], vlogs }: DayPosts,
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
  const ofFriends = moments?.pages.flatMap((page) => page.moments) ?? [];
  for (const shown of moment ? [moment, ...ofFriends] : ofFriends)
    add(shown.author, [{ kind: "moment", moment: shown }]);
  for (const vlog of [...myVlogs, ...(vlogs?.pages.flatMap((page) => page.vlogs) ?? [])])
    add(vlog.author, [{ kind: "vlog", vlog }]);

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

/**
 * The row while somebody looks at it, which was `before` (the people's IDs, in their places): everybody stays where they
 * are, whatever was watched or posted since, and who comes in stands at its end, where they push nobody. The viewer's
 * own comes in at its start. The order of `dayReels` is taken again once nobody sees the row change.
 */
export function inPlace(
  reels: readonly DayReel[],
  before: readonly string[],
  myId: string,
): DayReel[] {
  const place = ({ user }: DayReel) => {
    const at = before.indexOf(user.id);
    return user.id === myId ? -1 : at < 0 ? before.length : at;
  };
  return [...reels].sort((a, b) => place(a) - place(b));
}

const rank = (reel: DayReel, myId: string) => (reel.user.id === myId ? 0 : reel.unseen ? 1 : 2);
