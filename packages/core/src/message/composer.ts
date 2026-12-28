/**
 * What can be added to a message beside its words, in the order the composer lists it. A room says
 * which of these it takes; no room puts one somewhere else.
 */
export const ADDS = [
  "photo",
  "camera",
  "library",
  "file",
  "time",
  "place",
  "poll",
  "miniApp",
  "pov",
  "assist",
] as const;

/** One of `ADDS`, or something another feature brings (making a plan from a talk): those come last. */
export type AddKey = (typeof ADDS)[number] | (string & {});

const placeOf = (key: string) => {
  const at = (ADDS as readonly string[]).indexOf(key);
  return at < 0 ? ADDS.length : at;
};

/** What a room takes, in the composer's order. */
export function inComposerOrder<A extends { key: AddKey }>(adds: readonly A[]): A[] {
  return [...adds].sort((a, b) => placeOf(a.key) - placeOf(b.key));
}

/** How many characters are left, once that is worth saying; `undefined` while there is plenty of room. */
export function leftToSay(length: number, max: number): number | undefined {
  const left = max - length;
  return left < Math.min(200, max / 5) ? left : undefined;
}
