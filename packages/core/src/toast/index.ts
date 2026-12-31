/**
 * Where toasts may hang beside the field that somebody types in: the same rule on every client. Lengths are
 * counted from the edge the toasts hang from, in the direction they open: a client whose toasts stand at the
 * bottom counts from there upwards.
 */

/** Less than this between two things holds no toast. */
export const A_TOAST = 80;

/** What a toast with a button takes, with the edges of two that wait behind it and what is left free over it. */
export const A_WHOLE_TOAST = 128;

/** Three toasts spread out, each with its button or a second line, and what is between them. */
export const THREE_TOASTS = 3 * 112;

/** What the card of a celebration takes (a badge, a level). */
export const A_CARD = 300;

/** How many toasts show (more than one: `2`), whether a celebration's card is up, and whether toasts give way to one. */
export interface Company {
  toasts: number;
  card: boolean;
  behind: boolean;
}
export const ALONE: Company = { toasts: 0, card: false, behind: false };

/** `last`, after toasts or the card came or went. Toasts that came while a card was up stay behind each other. */
export function companyNow(
  last: Company,
  { toasts = last.toasts, card = last.card }: Partial<Company>,
): Company {
  return { toasts, card, behind: card || (toasts > 0 && last.behind) };
}

/**
 * Toasts that hang from `from` and open downwards, and the card of a celebration under them, down to `end`: whether
 * the toasts are spread out, which takes `three` for the most that show at once and leaves each one's button free, and
 * where the card begins. Where there is room for `both`, neither asks whether the other is there. Where there is not,
 * whichever came first has it and nothing moves: toasts stand behind each other while a card is up (`behind`), and a
 * card waits while several are spread out (`cardWaits`). Where not even that is left, the card stays on the screen.
 */
export function toastsOverCard(
  from: number,
  end: number,
  three: number,
  behind: boolean,
): { spread: boolean; both: boolean; card: number } {
  const room = end - from;
  const both = room >= three + A_CARD;
  const card = Math.min(both ? three : A_WHOLE_TOAST, Math.max(0, room - A_CARD));
  return { spread: both || (room >= three && !behind), both, card: from + card };
}

/** Whether a card that would come now waits until the toasts have gone; under a single one it has its place. */
export const cardWaits = (
  { toasts, card }: Company,
  { spread, both }: { spread: boolean; both: boolean },
): boolean => !card && toasts > 1 && spread && !both;

/** What a field or a control takes of the way: `top` is its nearer end. */
export interface Stretch {
  top: number;
  bottom: number;
}

/**
 * How far down reaches what stands under each other from `start`, with no room for a toast between: what a page has at
 * its top (its header, then the tabs, the search field and the chips its list begins with). What hangs from the top
 * hangs under all of it. What runs down a `side` of the screen leaves the rest free.
 */
export function endOf(start: number, parts: readonly (Stretch & { side?: number })[]): number {
  let end = start;
  for (const part of [...parts].sort((a, b) => a.top - b.top))
    if (part.side === undefined && part.top < end + A_TOAST) end = Math.max(end, part.bottom);
  return end;
}

/**
 * Where toasts hang that would hang from `start`, and where the room for them ends: past the field that is typed
 * in, where it leaves them no room before it. One that fills all there is up to `floor` has them on it.
 */
export function clearOfField(
  start: number,
  floor: number,
  field: Stretch | undefined,
): { from: number; end: number } {
  if (!field || field.bottom <= start) return { from: start, end: floor };
  if (field.top - start >= A_WHOLE_TOAST) return { from: start, end: field.top };
  if (floor - field.bottom >= A_TOAST) return { from: field.bottom, end: floor };
  return { from: start, end: field.top > start ? field.top : floor };
}

/**
 * Where toasts that take `needs` hang in the room from `from` to `end` so that they lie on none of `controls`: the
 * first room between them, and `from` where there is none.
 */
export function betweenControls(
  from: number,
  end: number,
  needs: number,
  controls: readonly Stretch[],
): number {
  let at = from;
  for (const { top, bottom } of [...controls].sort((a, b) => a.top - b.top)) {
    if (top - at >= needs) break;
    at = Math.max(at, bottom);
  }
  return end - at >= needs ? at : from;
}
