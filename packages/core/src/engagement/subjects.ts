import { common } from "@tokuly/api";
import { POST_KINDS, type PostKind } from "../map/address";

// The server names links with the same kinds and emoji, from `kinds.json`; a test keeps them equal.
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
  [common.SubjectType.CUSTOM_EMOJI]: "emoji",
  [common.SubjectType.QUESTION]: "question",
  [common.SubjectType.RECEIVED_QUESTION]: "question",
  [common.SubjectType.PLAN]: "plan",
  [common.SubjectType.DATE_POLL]: "datePoll",
  [common.SubjectType.SPACE]: "space",
  [common.SubjectType.COMMUNITY]: "community",
  [common.SubjectType.COMMUNITY_THREAD]: "thread",
  [common.SubjectType.COMMUNITY_REPLY]: "thread",
  [common.SubjectType.STUDY_ROOM]: "studyRoom",
  [common.SubjectType.MOMENT]: "moment",
  [common.SubjectType.VLOG]: "vlog",
  [common.SubjectType.WATCH_PARTY]: "watchParty",
  [common.SubjectType.GROUP_INVITE]: "groupInvite",
  [common.SubjectType.ROOM_INVITE]: "roomInvite",
  [common.SubjectType.DROP]: "drop",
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
  | "emoji"
  | "question"
  | "plan"
  | "datePoll"
  | "space"
  | "community"
  | "thread"
  | "studyRoom"
  | "moment"
  | "vlog"
  | "watchParty"
  | "groupInvite"
  | "roomInvite"
  | "drop"
  | "other";

/** Whether a case or a report is about an account that was deleted since: it no longer says which. */
export function isDeletedAccount(subject: common.SubjectRef | undefined): boolean {
  return subject?.type === common.SubjectType.USER && subject.id === "";
}

/** The name of a subject type in the `engagement` strings (`subjects.<key>`), with a catch-all. */
export function subjectTypeKey(type: common.SubjectType | undefined): SubjectTypeKey {
  return (type !== undefined && TYPE_KEYS[type]) || "other";
}

const POST_TYPES: Record<PostKind, common.SubjectType> = {
  note: common.SubjectType.NOTE,
  short: common.SubjectType.SHORT,
  video: common.SubjectType.VIDEO,
  stream: common.SubjectType.LIVE_STREAM,
  story: common.SubjectType.STORY,
  moment: common.SubjectType.MOMENT,
  vlog: common.SubjectType.VLOG,
  question: common.SubjectType.QUESTION,
};

/** A post as the engagement services name it. */
export const postSubject = (kind: PostKind, id: string) => ({ type: POST_TYPES[kind], id });

/** Which kind of post a subject is, or `undefined` for a thing that is none. */
export const postKindOf = (type: common.SubjectType | undefined): PostKind | undefined =>
  POST_KINDS.find((kind) => POST_TYPES[kind] === type);

/** The emoji that stands for a subject type where it has no picture. */
export const SUBJECT_TYPE_EMOJI: Record<SubjectTypeKey, string> = {
  user: "🧑",
  channel: "📺",
  note: "📝",
  story: "📸",
  video: "🎬",
  short: "📱",
  live: "🔴",
  clip: "✂️",
  playlist: "🎶",
  comment: "💬",
  stampPack: "🧸",
  stamp: "🧸",
  place: "📍",
  news: "📰",
  emoji: "😀",
  question: "❓",
  plan: "🗓️",
  datePoll: "🗳️",
  space: "🎙️",
  community: "🏘️",
  thread: "🧵",
  studyRoom: "📚",
  moment: "⏱️",
  vlog: "🎞️",
  drop: "🍬",
  watchParty: "🍿",
  groupInvite: "💌",
  roomInvite: "💌",
  other: "✨",
};
