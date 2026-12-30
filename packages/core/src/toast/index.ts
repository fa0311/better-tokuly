/**
 * Where toasts may hang beside the field that somebody types in: the same rule on every client. Lengths are
 * counted from the edge the toasts hang from, in the direction they open: a client whose toasts stand at the
 * bottom counts from there upwards.
 */

/** Less than this between two things holds no toast. */
export const A_TOAST = 80;

/** What a toast with a button takes, with the edges of two that wait behind it and what is left free over it. */
const A_WHOLE_TOAST = 128;

/** What a field takes of the way: `top` is its nearer end. */
export interface Stretch {
  top: number;
  bottom: number;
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
