import { common, toMillis, video } from "@tokuly/api";
import { type ChapterDraft, toChapters, toDrafts, validateChapters } from "./chapters";

const { ProcessingState, VideoStatus } = video;
const { Visibility } = common;

export const MAX_TAGS = 20;
export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 5000;

/** Words that cameras, phones and editors put into the names of their files. */
const MACHINE_WORDS = new Set(
  (
    "img image vid video mov movie mvi pxl dsc dscn dscf dji gopr cam camera rec record recording recorder " +
    "screen screenrecording screenrecorder screencast capture clip trim trimmed cut edit edited copy final " +
    "output export exported render rendered untitled file download download videoplayback whatsapp snapchat " +
    "tiktok instagram inshot capcut youcut line at am pm of the my new test sample hd fhd uhd fps kbps " +
    "動画 画面 収録 録画 画面収録 画面録画 ビデオ ムービー 無題 名称未設定 コピー 編集 編集済み のコピー"
  ).split(" "),
);

/**
 * A title to suggest out of a file's name, or "" where the name does not plainly read like one: what a
 * camera, a phone or an editor calls its files ("IMG_1234", "1000000021", "Screen Recording 2026-12-23")
 * says nothing, and the video would be shared under it.
 */
export function titleFromFile(name: string): string {
  const title = name
    .replace(/\.[A-Za-z0-9]{2,5}$/, "")
    // What the web's own trimmer adds (`media/editor/trim.ts`).
    .replace(/-trim$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TITLE_MAX);
  // Words of letters alone; one with digits in it is a number, a date or an identifier.
  const words = title
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => /^[\p{L}\p{M}]{2,}$/u.test(word) && !MACHINE_WORDS.has(word.toLowerCase()));
  // One word of Japanese can be a title ("文化祭"); of Latin letters it takes two.
  const reads = words.length >= 2 || words.some((word) => /[^\p{Script=Latin}]/u.test(word));
  return reads ? title : "";
}

/** The states the studio's video list filters by; `all` is every state. */
export const STUDIO_FILTERS = ["all", "published", "scheduled", "draft"] as const;
export type StudioFilter = (typeof STUDIO_FILTERS)[number];

export const FILTER_STATUS: Record<StudioFilter, video.VideoStatus> = {
  all: VideoStatus.UNSPECIFIED,
  published: VideoStatus.PUBLISHED,
  scheduled: VideoStatus.SCHEDULED,
  draft: VideoStatus.DRAFT,
};

/** Who can see a video, from widest to narrowest. `visibility.<key>` is its name, `visibility.<key>Hint` what it means. */
export const VIDEO_VISIBILITIES: { value: common.Visibility; key: string }[] = [
  { value: Visibility.PUBLIC, key: "public" },
  { value: Visibility.NO_FEED, key: "noFeed" },
  { value: Visibility.UNLISTED, key: "unlisted" },
  { value: Visibility.FOLLOWERS, key: "followers" },
  { value: Visibility.FRIENDS, key: "friends" },
  { value: Visibility.CLOSE_FRIENDS, key: "closeFriends" },
  { value: Visibility.CIRCLE, key: "circle" },
  { value: Visibility.PRIVATE, key: "private" },
];

/**
 * The visibilities someone may choose for a video, a short or a stream, of
 * `options` (any list, read by `visibilityOf`). Under 16 (`Me.publicPostingLimited`)
 * nothing they post is open to everyone, so public, no-feed and unlisted are
 * left out (the server would post them for followers); the one `current`
 * content already has stays, since what was posted before keeps its audience.
 */
export function offeredVisibilities<T>(
  options: readonly T[],
  visibilityOf: (option: T) => common.Visibility,
  publicPostingLimited: boolean,
  current?: common.Visibility,
): T[] {
  return options.filter((option) => {
    const value = visibilityOf(option);
    return !publicPostingLimited || value === current || !OPEN_VISIBILITIES.has(value);
  });
}

const OPEN_VISIBILITIES: ReadonlySet<common.Visibility> = new Set([
  Visibility.PUBLIC,
  Visibility.NO_FEED,
  Visibility.UNLISTED,
]);

/** How far the server's clock may be ahead of the device's. */
const CLOCKS_APART_MS = 60_000;

/**
 * Whether a video goes out by itself as soon as it is processed: published while it was not ready
 * yet. The server keeps such a one as scheduled, for a time that has come; that is its clock's time,
 * so one a little ahead of this device's counts as come (`CLOCKS_APART_MS`).
 */
export function publishesWhenReady(
  summary: Pick<video.VideoSummary, "status" | "processing" | "scheduledAt">,
  now = Date.now(),
): boolean {
  return (
    summary.status === VideoStatus.SCHEDULED &&
    summary.processing === ProcessingState.PROCESSING &&
    (!summary.scheduledAt || toMillis(summary.scheduledAt) <= now + CLOCKS_APART_MS)
  );
}

/** Everything the details tab of a video edits, as a form holds it. */
export interface DetailsDraft {
  title: string;
  description: string;
  tags: string[];
  category: video.VideoCategory;
  game: string;
  chapters: ChapterDraft[];
  visibility: common.Visibility;
  /** For CIRCLE: one of the caller's circles. */
  circleId: string;
  allowLink: boolean;
  ageRestricted: boolean;
  commentsEnabled: boolean;
  notifySubscribers: boolean;
}

export function draftFrom(item: video.Video): DetailsDraft {
  return {
    title: item.summary?.title ?? "",
    description: item.description,
    tags: [...item.tags],
    category: item.summary?.category ?? video.VideoCategory.UNSPECIFIED,
    game: item.game,
    chapters: toDrafts(item.chapters),
    visibility: item.summary?.visibility || Visibility.PRIVATE,
    circleId: item.studio?.circleId ?? "",
    allowLink: item.allowLink,
    ageRestricted: item.summary?.ageRestricted ?? false,
    commentsEnabled: item.commentsEnabled,
    notifySubscribers: item.studio?.notifySubscribers ?? true,
  };
}

/** The draft without what only the editor needs (row keys), to tell whether anything was changed. */
export function draftSignature(draft: DetailsDraft): string {
  return JSON.stringify({
    ...draft,
    chapters: draft.chapters.map((chapter) => [chapter.time, chapter.title]),
  });
}

/** Whether the draft can be saved: it has a title and its chapters are in order. */
export function draftProblem(
  draft: DetailsDraft,
  durationSeconds: number,
): "title" | "chapters" | null {
  if (!draft.title.trim()) return "title";
  return validateChapters(draft.chapters, durationSeconds).some(Boolean) ? "chapters" : null;
}

/** What `UpdateVideo` takes from a draft that has no problem (`draftProblem`). */
export function draftToUpdate(draft: DetailsDraft) {
  return {
    title: draft.title.trim(),
    description: draft.description,
    tags: { tags: draft.tags },
    category: draft.category,
    game: draft.game.trim(),
    visibility: draft.visibility,
    circleId: draft.visibility === Visibility.CIRCLE ? draft.circleId : "",
    ageRestricted: draft.ageRestricted,
    commentsEnabled: draft.commentsEnabled,
    notifySubscribers: draft.notifySubscribers,
    chapters: { chapters: toChapters(draft.chapters) },
    allowLink: draft.visibility === Visibility.FRIENDS && draft.allowLink,
  };
}
