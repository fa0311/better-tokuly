/** How quest's celebrations queue and how loud they are: no schema needed, so the reveal layer can load early. */

/**
 * How loud a celebration is, from the ドパガキ度 factor (0 with motion off):
 * - `toast`: words only;
 * - `card`: a card pops in over the page, with a little confetti;
 * - `full`: the whole screen lights up.
 */
export type Loudness = "toast" | "card" | "full";

export function loudness(factor: number): Loudness {
  if (factor >= 1.3) return "full";
  if (factor >= 0.75) return "card";
  return "toast";
}

/**
 * Adds a reveal at the end. The first one is on screen and always stays;
 * past the limit the oldest of those still waiting make room.
 */
export function enqueue<T>(queue: T[], item: T, limit: number): T[] {
  const next = [...queue, item];
  if (next.length <= limit) return next;
  const [shown, ...waiting] = next;
  return shown === undefined ? next : [shown, ...waiting.slice(-(limit - 1))];
}

/** More than this many reveals waiting is a backlog nobody wants to sit through. */
export const REVEALS_WAITING = 6;

/** How long a reveal stays unless it is tapped away. */
export const REVEAL_MS = { card: 4200, full: 5200 } as const;

/** What rains down with a reveal. */
export const REVEAL_GLYPHS = {
  badge: ["🏅", "✨", "🎉", "⭐"],
  level: ["⭐", "🎉", "✨", "🆙"],
  streak: ["🔥", "✨", "🔥", "💜"],
  claim: ["🪙", "✨", "🎉", "⭐"],
};
