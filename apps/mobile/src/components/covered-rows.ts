/**
 * The rows of a list under another page, where nothing keeps the row being read in its place: `was` it had when it
 * was covered, `first` of them the topmost in view, `now` it is to have.
 *
 * From that row on they are the ones of now: one that was deleted is gone and one that was changed says so before
 * anybody sees them again, and neither moves it. What stands above it waits, or it would: new rows, and those that
 * went or changed there, out of sight.
 */
export function coveredRows<T>(
  was: readonly T[],
  first: number,
  now: readonly T[],
  keyOf: (row: T, index: number) => string,
): readonly T[] {
  const places = new Map(now.map((row, index) => [keyOf(row, index), index]));
  // It may be the one that was deleted: then the next stands in its place.
  for (let index = first; index < was.length; index++) {
    const place = places.get(keyOf(was[index] as T, index));
    if (place === undefined) continue;
    const above = was.slice(0, first);
    const waiting = new Set(above.map(keyOf));
    const rest = now.slice(place).filter((row, offset) => !waiting.has(keyOf(row, place + offset)));
    return [...above, ...rest];
  }
  return now;
}
