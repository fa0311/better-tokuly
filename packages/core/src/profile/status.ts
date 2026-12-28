import { type identity, toMillis } from "@tokuly/api";
import { graphemes } from "../format";

/** ひとこと: the emoji and the words beside a person's name, for as long as they chose. */

/** One-tap statuses; the text is `settings:profile.status.presets.<key>`. */
export const STATUS_PRESETS = [
  { key: "free", emoji: "🙌" },
  { key: "eating", emoji: "🍚" },
  { key: "studying", emoji: "📚" },
  { key: "working", emoji: "💼" },
  { key: "gaming", emoji: "🎮" },
  { key: "moving", emoji: "🚃" },
  { key: "home", emoji: "🏠" },
  { key: "music", emoji: "🎧" },
  { key: "sleepy", emoji: "😴" },
] as const;

/** How long it stays; the text is `settings:profile.status.durations.<id>`. */
export const STATUS_DURATIONS = ["30m", "1h", "4h", "today", "week", "forever"] as const;
export type StatusDuration = (typeof STATUS_DURATIONS)[number];

/** Seconds a status lasts; 0 keeps it until it is cleared. */
export function statusSeconds(id: StatusDuration, now = new Date()): number {
  switch (id) {
    case "30m":
      return 30 * 60;
    case "1h":
      return 3600;
    case "4h":
      return 4 * 3600;
    case "today": {
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      return Math.max(60, Math.round((midnight.getTime() - now.getTime()) / 1000));
    }
    case "week":
      return 7 * 24 * 3600;
    case "forever":
      return 0;
  }
}

/** The API takes one or two emoji: what was typed last is kept. */
export const lastTwoEmoji = (value: string) => graphemes(value.trim()).slice(-2).join("");

/** The status that is showing right now (the account that was read may hold one that ran out). */
export function currentStatus(
  me: Pick<identity.Me, "status">,
  now = Date.now(),
): identity.Status | undefined {
  const status = me.status;
  if (!status || (!status.emoji && !status.text)) return undefined;
  if (status.expiresAt && toMillis(status.expiresAt) <= now) return undefined;
  return status;
}
