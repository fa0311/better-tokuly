/** How many emoji a reaction row offers in one tap, beside "more". */
export const QUICK_COUNT = 6;

/** What fills the row when the viewer's own emoji are too few, or not ones the place takes. */
const COMMON = ["👍", "❤️", "😆", "😮", "🎉", "😢"];

/**
 * The emoji a reaction row offers in one tap: the viewer's deck, then what
 * they used last, then common ones, only what `takes` allows. The ones they already gave
 * (`selected`) are among them, so they can be taken back: one that is in the
 * row anyway stays where it is, any other takes a place at the end.
 */
export function quickEmoji({
  selected = [],
  deck,
  recent,
  takes,
  count = QUICK_COUNT,
}: {
  selected?: readonly string[];
  deck: readonly { emoji: string }[] | undefined;
  recent: readonly { emoji: string }[] | undefined;
  takes(emoji: string): boolean;
  count?: number;
}): string[] {
  const unique = (list: readonly string[]) => [...new Set(list)].filter(takes);
  const own = [...(deck ?? []), ...(recent ?? [])].map((item) => item.emoji);
  const row = unique([...own, ...COMMON]).slice(0, count);
  const given = unique(selected).slice(0, count);
  const missing = given.filter((emoji) => !row.includes(emoji));
  // Makes room from the end, never by dropping one that was given.
  for (let at = row.length - 1; at >= 0 && row.length + missing.length > count; at -= 1)
    if (!given.includes(row[at]!)) row.splice(at, 1);
  return [...row, ...missing];
}
