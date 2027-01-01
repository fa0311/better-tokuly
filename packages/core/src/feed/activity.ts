import { common, feed } from "@tokuly/api";

/** The emoji that leads an activity, by what kind of thing happened: the longest prefix first. */
const KIND_EMOJI: [prefix: string, emoji: string][] = [
  ["social.bumped", "👊"],
  ["social.friend_added", "🤝"],
  ["account.joined", "🎉"],
  ["geo.new_region", "🗺️"],
  ["geo.trip", "🧭"],
  ["drop.sealed", "📦"],
  ["drop.found", "🎉"],
  ["drop", "🍬"],
  ["note", "📝"],
  ["story", "📸"],
  ["video", "🎬"],
  ["short", "📱"],
  ["moment", "⚡"],
  ["vlog", "🎞️"],
  ["live", "🔴"],
  ["party", "🍿"],
  ["clip", "✂️"],
  ["playlist", "🎶"],
  ["channel", "📺"],
  ["stamp", "🧸"],
  ["chat", "💬"],
  ["ask", "💭"],
  ["plans", "📅"],
  ["community.event_attended", "🎪"],
  ["wallet", "🪙"],
  ["geo", "📍"],
  ["social", "💜"],
  ["account", "🙋"],
];

export function kindEmoji(kind: string): string {
  return (
    KIND_EMOJI.find(([prefix]) => kind === prefix || kind.startsWith(`${prefix}.`))?.[1] ?? "✨"
  );
}

/**
 * The kinds a filter offers: those the log actually holds. A family (`note`)
 * and its members (`note.posted`, `note.replied`) can carry the same name;
 * each name is offered once, as its widest kind.
 */
export function filterKinds(
  kinds: readonly feed.ActivityKindPreference[] | undefined,
): feed.ActivityKindPreference[] {
  const byLabel = new Map<string, feed.ActivityKindPreference>();
  for (const entry of kinds ?? []) {
    if (entry.entryCount <= 0) continue;
    const known = byLabel.get(entry.label);
    if (!known || entry.kind.length < known.kind.length) byLabel.set(entry.label, entry);
  }
  return [...byLabel.values()];
}

/** The time ranges the log can be cleared by, the narrowest first. */
export const CLEAR_RANGES = ["today", "week", "month", "everything"] as const;
export type ClearRange = (typeof CLEAR_RANGES)[number];

/** Where a range starts (it always runs up to now); `undefined` = the whole log. */
export function rangeStart(range: ClearRange, now = new Date()): Date | undefined {
  if (range === "everything") return undefined;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "week") start.setDate(start.getDate() - 6);
  else if (range === "month") start.setDate(start.getDate() - 29);
  return start;
}

const PICTURES: ReadonlySet<feed.ActivityCardType> = new Set([
  feed.ActivityCardType.STORY,
  feed.ActivityCardType.VIDEO,
  feed.ActivityCardType.SHORT,
  feed.ActivityCardType.LIVE,
  feed.ActivityCardType.CLIP,
  feed.ActivityCardType.PLAYLIST,
]);

/**
 * How a card of the friends' log is drawn: a note as the note (`noteId`), what is looked at as its picture
 * (`takes`: what likes, shares and saves under it go to; a story takes none), anything else as a line.
 */
export function cardLook(
  card: feed.ActivityCard,
):
  | { look: "note"; noteId: string }
  | { look: "picture"; tall: boolean; takes: common.SubjectRef | undefined }
  | { look: "line" } {
  const subject = card.activity?.subject;
  if (card.type === feed.ActivityCardType.NOTE && subject?.type === common.SubjectType.NOTE)
    return { look: "note", noteId: subject.id };
  if (!PICTURES.has(card.type)) return { look: "line" };
  const story = card.type === feed.ActivityCardType.STORY;
  return { look: "picture", tall: story, takes: story ? undefined : subject };
}

/** The name of what an activity is about: the one its domain gave, else what happened. */
export function activityTitle({ dataJson, summary }: feed.Activity): string {
  if (!dataJson) return summary;
  try {
    const data: unknown = JSON.parse(dataJson);
    const title = data && typeof data === "object" && "title" in data ? data.title : undefined;
    return typeof title === "string" && title ? title : summary;
  } catch {
    return summary;
  }
}

/** The pictures of the rest of a burst, under the card's own. */
export const burstPictures = ({ more }: feed.ActivityCard): feed.Activity[] =>
  more.filter((activity) => activity.imageUrl).slice(0, 4);
