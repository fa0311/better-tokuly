import { engagement } from "@tokuly/api";
import type { SubjectTypeKey } from "./subjects";

/**
 * Sharing a thing of one feature into another (`docs/develop/ui.md`,
 * "Sharing"): where a thing can go, and which things go where. Both apps
 * build their share menu from this table, so a kind offers the same places
 * everywhere; what arrives is the thing's link, which every text draws as
 * its card (`@tokuly/core/link-cards`).
 */

/** Where a share can go, in the order the menu lists them. */
export const SHARE_SURFACES = ["chat", "note", "thread", "copy", "system"] as const;

/**
 * - `chat`: sent to conversations the sharer picks
 * - `note`: the composer opens with the link, for a note of the sharer's
 * - `thread`: a new thread in a community the sharer picks
 * - `copy`: the link on the clipboard
 * - `system`: the device's own share sheet (another app)
 */
export type ShareSurface = (typeof SHARE_SURFACES)[number];

/** How the server counts a share to each surface (`RecordShare`). */
export const SHARE_TARGET: Record<ShareSurface, engagement.ShareTarget> = {
  chat: engagement.ShareTarget.CHAT,
  note: engagement.ShareTarget.NOTE,
  thread: engagement.ShareTarget.COMMUNITY,
  copy: engagement.ShareTarget.LINK_COPY,
  system: engagement.ShareTarget.EXTERNAL,
};

const EVERYWHERE = SHARE_SURFACES;
/** Things meant for the people invited: they go to people, not onto a timeline or a board. */
const TO_PEOPLE: readonly ShareSurface[] = ["chat", "copy", "system"];
/** Things that pass within a day, shown to whom their author chose. */
const IN_PASSING: readonly ShareSurface[] = ["chat", "copy"];

/** Kinds × surfaces: the one table of what can be shared where. */
const SHARE_TABLE: Record<SubjectTypeKey, readonly ShareSurface[]> = {
  user: EVERYWHERE,
  channel: EVERYWHERE,
  // A note inside a note is a quote, which the note offers itself.
  note: ["chat", "thread", "copy", "system"],
  story: IN_PASSING,
  video: EVERYWHERE,
  short: EVERYWHERE,
  live: EVERYWHERE,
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
  space: TO_PEOPLE,
  community: EVERYWHERE,
  // A thread stays on its board: another thread about it is not offered.
  thread: ["chat", "note", "copy", "system"],
  event: EVERYWHERE,
  studyRoom: TO_PEOPLE,
  moment: IN_PASSING,
  vlog: IN_PASSING,
  watchParty: TO_PEOPLE,
  groupInvite: TO_PEOPLE,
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
  kind: SubjectTypeKey,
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
