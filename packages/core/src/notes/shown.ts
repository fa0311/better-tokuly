import { engagement, notes, toMillis } from "@tokuly/api";
import type { i18n as I18n, TFunction } from "i18next";
import { ageOrDay } from "../format";
import { shortAddress } from "../hosts";
import { antennaSourceKey, antennaWords } from "./antennas";

const { ShareTarget } = engagement;
const { UserTimelineFilter } = notes;

const LINK_TEXT_MAX = 36;

/** An address as a link in a note shows it, cut when it is long. */
export function linkText(url: string): string {
  const bare = shortAddress(url);
  return bare.length > LINK_TEXT_MAX ? `${bare.slice(0, LINK_TEXT_MAX)}…` : bare;
}

/** What an antenna listens to and when it last caught something; `t` of the `notelists` strings. */
export function antennaSummary(
  t: TFunction<"notelists">,
  i18n: I18n,
  antenna: notes.Antenna,
): { words: string; details: string } {
  const caught = antenna.lastMatchedAt
    ? t("antennas.lastMatched", { time: ageOrDay(i18n, toMillis(antenna.lastMatchedAt)) })
    : t("antennas.never");
  return {
    words: antennaWords(antenna) || t("antennas.noKeywords"),
    details: [t(`antennas.source.${antennaSourceKey(antenna.source)}`), caught].join(" · "),
  };
}

/** Where a note was shared to, as keys of the `notes` strings' `stats.targets`. */
export const shareTargetKey = (target: engagement.ShareTarget): string =>
  SHARE_TARGETS[target] ?? "other";

const SHARE_TARGETS: Partial<Record<engagement.ShareTarget, string>> = {
  [ShareTarget.LINK_COPY]: "linkCopy",
  [ShareTarget.CHAT]: "chat",
  [ShareTarget.EXTERNAL]: "external",
  [ShareTarget.NOTE]: "note",
  [ShareTarget.COMMUNITY]: "community",
  [ShareTarget.STORY]: "story",
};

/** The numbers under the note a page is about, each with who or what is behind it; what nobody did yet is left out. */
export function noteFigures(note: notes.Note): { key: NoteFigure; count: number }[] {
  const { likeCount, renoteCount, quoteCount, viewCount } = note.counters ?? {};
  const figures: [NoteFigure, bigint | undefined][] = [
    ["likes", likeCount],
    ["renotes", renoteCount],
    ["quotes", quoteCount],
    ["views", viewCount],
  ];
  return figures.flatMap(([key, count]) => (count ? [{ key, count: Number(count) }] : []));
}
export type NoteFigure = "likes" | "renotes" | "quotes" | "views";

/** The tabs of the notes on someone's page: what each asks for, and what it shows when it is empty. */
export const PROFILE_NOTES = {
  notes: { filter: UserTimelineFilter.NOTES, empty: "ownNotes", emoji: "📝" },
  replies: { filter: UserTimelineFilter.WITH_REPLIES, empty: "ownReplies", emoji: "📝" },
  media: { filter: UserTimelineFilter.MEDIA, empty: "ownMedia", emoji: "🖼️" },
  likes: { filter: UserTimelineFilter.LIKES, empty: "ownLikes", emoji: "💗" },
} as const;
export type ProfileNotesTab = keyof typeof PROFILE_NOTES;

/** Stands where somebody has no public lists. */
export const NO_PUBLIC_LISTS_EMOJI = "🗂️";

/** What each tab of the channels says when it is empty. */
export const CHANNELS_EMPTY = {
  featured: "noteChannels",
  followed: "noteChannelsFollowed",
  managed: "noteChannelsManaged",
} as const;
