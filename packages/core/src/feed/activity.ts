import type { feed } from "@tokuly/api";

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
  ["clip", "✂️"],
  ["playlist", "🎶"],
  ["channel", "📺"],
  ["stamp", "🧸"],
  ["chat", "💬"],
  ["ask", "💭"],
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

/** "今日" / "昨日" / "11月20日(金)", with the year once it is not this one. */
export function dayLabel(
  date: Date,
  language: string,
  words: { today: string; yesterday: string },
  now = new Date(),
): string {
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, now)) return words.today;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (same(date, yesterday)) return words.yesterday;
  return date.toLocaleDateString(
    language,
    date.getFullYear() === now.getFullYear()
      ? { month: "long", day: "numeric", weekday: "short" }
      : { year: "numeric", month: "long", day: "numeric", weekday: "short" },
  );
}
