import { common, type media, type moments, type notes, toMillis } from "@tokuly/api";

/** Something a person posted for the day: a story (記憶), their moment (いまの瞬間) or a vlog (2秒Vlog). */
export type DayPost =
  | { kind: "story"; story: notes.Story }
  | { kind: "moment"; moment: moments.Moment }
  | { kind: "vlog"; vlog: moments.Vlog };

/** One piece of a reel, as the viewer plays it: a photo, a video or a thing of a story, a moment, or a vlog. */
export type DaySegment = {
  /** Unique within the reel: `{post ID}:{item index}`. */
  key: string;
} & (
  | { kind: "story"; story: notes.Story; item: notes.StoryItem }
  | { kind: "moment"; moment: moments.Moment }
  | { kind: "vlog"; vlog: moments.Vlog }
);

/** The photo or video of a piece; nothing for a thing. */
export const itemMedia = (item: notes.StoryItem): media.Attachment | undefined =>
  item.content.case === "media" ? item.content.value : undefined;

/** The address of the thing a piece shows as its card (`LinkCard`); nothing for a photo or a video. */
export const itemThing = (item: notes.StoryItem): string | undefined =>
  item.content.case === "thingUrl" ? item.content.value : undefined;

/** Stories alone (a profile's ring, a highlight, the archive), as posts of a reel. */
export const storyPosts = (stories: readonly notes.Story[]): DayPost[] =>
  stories.map((story) => ({ kind: "story", story }));

/** The post itself, whichever it is. */
export function postOf(post: DayPost | DaySegment): notes.Story | moments.Moment | moments.Vlog {
  switch (post.kind) {
    case "story":
      return post.story;
    case "moment":
      return post.moment;
    case "vlog":
      return post.vlog;
  }
}

/** When it was posted, in milliseconds. */
export function postedAt(post: DayPost | DaySegment): number {
  if (post.kind === "story") return toMillis(post.story.createdAt);
  return toMillis(post.kind === "moment" ? post.moment.postedAt : post.vlog.postedAt);
}

/**
 * Whether the viewer has yet to watch it. A moment that is still locked shows nothing new: it is
 * something to see once the viewer has shared theirs.
 */
export const isUnseen = (post: DayPost | DaySegment): boolean =>
  !postOf(post).viewed && !(post.kind === "moment" && post.moment.locked);

/** A reel's posts (oldest first) as the pieces that play one after the other. */
export function daySegments(posts: readonly DayPost[]): DaySegment[] {
  return posts.flatMap((post): DaySegment[] =>
    post.kind === "story"
      ? post.story.items.map((item, index) => ({
          ...post,
          item,
          key: `${post.story.id}:${index}`,
        }))
      : [{ ...post, key: `${postOf(post).id}:0` }],
  );
}

/**
 * Where a reel starts: at the post asked for, else at the first one the
 * viewer has not watched yet, else at the beginning.
 */
export function reelStart(posts: readonly DayPost[], postId?: string): number {
  const wanted = daySegments(posts).findIndex((segment) =>
    postId ? postOf(segment).id === postId : isUnseen(segment),
  );
  return Math.max(0, wanted);
}

/** What a segment is to what can be said and done about it: reactions, comments, a report. */
export const SUBJECT_OF = {
  story: common.SubjectType.STORY,
  moment: common.SubjectType.MOMENT,
  vlog: common.SubjectType.VLOG,
} as const satisfies Record<DaySegment["kind"], common.SubjectType>;
