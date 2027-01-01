/**
 * "Today is the day": what a countdown that reached zero, or a counter at a milestone, is celebrated with, and
 * which days this device showed already. It opens by itself once; where the list is kept is each app's.
 */

/** What falls, after the thing's own emoji. */
const GLYPHS = ["🎉", "✨", "🎊", "⭐", "💜", "🌈"];

export const momentGlyphs = (emoji: string): string[] => (emoji ? [emoji, ...GLYPHS] : GLYPHS);

/** The days kept: older ones are long past. */
const KEPT = 31;

const entriesOf = (kept: string | null | undefined) => (kept ?? "").split(",").filter(Boolean);

/** Whether the moment of `id` on `day` is among those `kept`. */
export const momentSeen = (kept: string | null | undefined, id: string, day: string): boolean =>
  entriesOf(kept).includes(`${id}:${day}`);

/** What to keep once the moment of `id` on `day` was shown. */
export function withMomentSeen(kept: string | null | undefined, id: string, day: string): string {
  const entry = `${id}:${day}`;
  return [...entriesOf(kept).filter((other) => other !== entry), entry].slice(-KEPT).join(",");
}
