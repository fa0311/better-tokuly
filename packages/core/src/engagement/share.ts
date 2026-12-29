import { engagement } from "@tokuly/api";
import { NetworkError } from "../errors/transfer-error";
import type { Subject } from "./model";
import { type SubjectTypeKey, subjectTypeKey } from "./subjects";

/**
 * Sharing a thing of one feature into another (`docs/develop/ui.md`,
 * "Sharing"): where a thing can go, and which things go where. Both apps
 * build their share menu from this table, so a kind offers the same places
 * everywhere; what arrives is the thing's link, which every text draws as
 * its card (`@tokuly/core/link-cards`).
 */

/** Where a share can go, in the order the menu lists them. */
export const SHARE_SURFACES = [
  "chat",
  "note",
  "story",
  "thread",
  "copy",
  "embed",
  "system",
] as const;

/**
 * - `chat`: sent to conversations the sharer picks
 * - `note`: the composer opens with the link, for a note of the sharer's
 * - `story`: the story composer opens with the thing, for a story of the sharer's
 * - `thread`: a new thread in a community the sharer picks
 * - `copy`: the link on the clipboard
 * - `embed`: the code that plays it on another site, on the clipboard (`embedCode`)
 * - `system`: the device's own share sheet (another app)
 */
export type ShareSurface = (typeof SHARE_SURFACES)[number];

/** How the server counts a share to each surface (`RecordShare`). */
export const SHARE_TARGET: Record<ShareSurface, engagement.ShareTarget> = {
  chat: engagement.ShareTarget.CHAT,
  note: engagement.ShareTarget.NOTE,
  story: engagement.ShareTarget.STORY,
  thread: engagement.ShareTarget.COMMUNITY,
  copy: engagement.ShareTarget.LINK_COPY,
  // Its link, inside the code.
  embed: engagement.ShareTarget.LINK_COPY,
  system: engagement.ShareTarget.EXTERNAL,
};

/** `engagement:` keys of the menu's words. */
export const SHARE_LABELS = {
  chat: "share.chat",
  note: "share.note",
  story: "share.story",
  thread: "share.thread",
  copy: "share.copy",
  embed: "share.embed",
  system: "share.other",
} as const satisfies Record<ShareSurface, string>;

const EVERYWHERE: readonly ShareSurface[] = ["chat", "note", "story", "thread", "copy", "system"];
/** Things with a player of their own for other sites. */
const PLAYED_ELSEWHERE: readonly ShareSurface[] = [...EVERYWHERE, "embed"];
/** Things meant for the people invited: they go to people (a story to one's friends), not onto a timeline or a board. */
const TO_PEOPLE: readonly ShareSurface[] = ["chat", "story", "copy", "system"];
/** Things that pass within a day, shown to whom their author chose. */
const IN_PASSING: readonly ShareSurface[] = ["chat", "copy"];

/** What is shared: a kind of thing, a community's plan apart from one among friends. */
export type SharedKind = SubjectTypeKey | "communityPlan";

/** Kinds × surfaces: the one table of what can be shared where. */
const SHARE_TABLE: Record<SharedKind, readonly ShareSurface[]> = {
  user: EVERYWHERE,
  channel: EVERYWHERE,
  // A note inside a note is a quote, which the note offers itself.
  note: ["chat", "story", "thread", "copy", "system"],
  story: IN_PASSING,
  video: PLAYED_ELSEWHERE,
  short: PLAYED_ELSEWHERE,
  live: PLAYED_ELSEWHERE,
  clip: EVERYWHERE,
  playlist: EVERYWHERE,
  comment: IN_PASSING,
  stampPack: EVERYWHERE,
  stamp: EVERYWHERE,
  place: EVERYWHERE,
  news: EVERYWHERE,
  emoji: EVERYWHERE,
  question: EVERYWHERE,
  plan: TO_PEOPLE,
  datePoll: TO_PEOPLE,
  space: TO_PEOPLE,
  community: EVERYWHERE,
  // A thread stays on its board: another thread about it is not offered.
  thread: ["chat", "note", "story", "copy", "system"],
  communityPlan: EVERYWHERE,
  studyRoom: TO_PEOPLE,
  moment: IN_PASSING,
  vlog: IN_PASSING,
  // Only those it was left for ever learn of it: it is not passed on.
  drop: [],
  watchParty: TO_PEOPLE,
  groupInvite: TO_PEOPLE,
  roomInvite: TO_PEOPLE,
  other: ["copy", "system"],
};

/** Where an address goes that is no thing of the server's (a point of the map): no share of it is counted. */
export const LINK_SURFACES: readonly ShareSurface[] = ["chat", "copy", "system"];

/**
 * Where a thing of `kind` can be shared, in menu order. `can` leaves out what
 * the device or the session lacks (no share sheet in this browser, no
 * account signed in).
 */
export function shareSurfaces(
  kind: SharedKind,
  can: (surface: ShareSurface) => boolean = () => true,
): ShareSurface[] {
  const offered = SHARE_TABLE[kind];
  return SHARE_SURFACES.filter((surface) => offered.includes(surface) && can(surface));
}

/**
 * The text a note or a thread starts from when a link is shared into it: what
 * the person had written (a draft), then the link on a line of its own. A
 * link already in the text is not added twice.
 */
export function withSharedLink(text: string, url: string): string {
  if (!url || text.includes(url)) return text;
  return text.trim() === "" ? url : `${text.trimEnd()}\n${url}`;
}

/** The pages of the things in the table's `embed` column. */
const PLAYER_PAGES: Partial<Record<SubjectTypeKey, string>> = {
  video: "/watch/",
  short: "/shorts/",
  live: "/live/",
};

/**
 * The code that puts the player of a thing on another site, as the web of `server` (its origin) gives
 * it to anybody who asks (`/oembed`): the frame's size and address are decided there alone. `null` when
 * other sites may not play the thing, because not everybody may watch it.
 */
export async function embedCode(server: string, subject: Subject): Promise<string | null> {
  const page = PLAYER_PAGES[subjectTypeKey(subject.type)];
  if (!page) return null;
  const path = encodeURIComponent(`${page}${subject.id}`);
  const response = await fetch(`${server}/oembed?path=${path}`).catch((error: unknown) => {
    throw new NetworkError("the embed code did not arrive", { cause: error });
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new NetworkError(`/oembed answered ${response.status}`);
  const answer = (await response.json()) as { type?: string; html?: string };
  return answer.type === "video" && answer.html ? answer.html : null;
}
