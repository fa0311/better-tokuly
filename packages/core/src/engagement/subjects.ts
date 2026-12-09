import { common } from "@tokuly/api";

const TYPE_KEYS: Partial<Record<common.SubjectType, SubjectTypeKey>> = {
  [common.SubjectType.USER]: "user",
  [common.SubjectType.CHANNEL]: "channel",
  [common.SubjectType.NOTE]: "note",
  [common.SubjectType.STORY]: "story",
  [common.SubjectType.VIDEO]: "video",
  [common.SubjectType.SHORT]: "short",
  [common.SubjectType.LIVE_STREAM]: "live",
  [common.SubjectType.CLIP]: "clip",
  [common.SubjectType.PLAYLIST]: "playlist",
  [common.SubjectType.COMMENT]: "comment",
  [common.SubjectType.STAMP_PACK]: "stampPack",
  [common.SubjectType.STAMP]: "stamp",
  [common.SubjectType.PLACE]: "place",
  [common.SubjectType.NEWS_ARTICLE]: "news",
  [common.SubjectType.REMOTE_ACCOUNT]: "user",
};

export type SubjectTypeKey =
  | "user"
  | "channel"
  | "note"
  | "story"
  | "video"
  | "short"
  | "live"
  | "clip"
  | "playlist"
  | "comment"
  | "stampPack"
  | "stamp"
  | "place"
  | "news"
  | "other";

/** The name of a subject type in the `engagement` strings (`subjects.<key>`), with a catch-all. */
export function subjectTypeKey(type: common.SubjectType | undefined): SubjectTypeKey {
  return (type !== undefined && TYPE_KEYS[type]) || "other";
}

/** The emoji that stands for a subject type where it has no picture. */
export const SUBJECT_TYPE_EMOJI: Record<SubjectTypeKey, string> = {
  user: "🧑",
  channel: "📺",
  note: "📝",
  story: "📸",
  video: "🎬",
  short: "⚡",
  live: "🔴",
  clip: "✂️",
  playlist: "🎶",
  comment: "💬",
  stampPack: "🧸",
  stamp: "🧸",
  place: "📍",
  news: "📰",
  other: "✨",
};
