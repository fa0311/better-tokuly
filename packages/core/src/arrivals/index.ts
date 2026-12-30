/**
 * What arrives in a list while somebody reads it (`docs/develop/ui.md`): shown at once where that moves
 * nothing, otherwise kept behind one button over the start of the list until it is asked for. One rule
 * for every list whose newest is on top: comments and their replies, a community thread read newest
 * first, the notices.
 */

/** One that arrived and is not shown yet. */
export interface Arrived<T> {
  /** The part of the list it waits in: a comment's ID for its replies, empty for the list itself. */
  under: string;
  /** How it stood, when it was listed already and what happened puts it on top: itself, and the IDs above it. */
  stood?: { item: T; above: readonly string[] };
}

export type Waiting<T = unknown> = ReadonlyMap<string, Arrived<T>>;

export const NONE_WAITING: Waiting<never> = new Map();

/** How a list stands before its reader when something arrives at its start. */
export interface Standing {
  /** It is the reader's own. */
  own: boolean;
  /** Nothing is listed yet. */
  empty: boolean;
  /** The list starts below what is on screen. */
  below: boolean;
}

/** Whether what arrives is shown at once: the reader's own is, anything else only where that moves nothing. */
export const showsAtOnce = ({ own, empty, below }: Standing): boolean => own || empty || below;

/** With one more that waits. One that is listed already keeps its place until then; on top it has nothing to wait for. */
export function withWaiting<T extends { id: string }>(
  waiting: Waiting<T>,
  id: string,
  under = "",
  shown: readonly T[] = [],
): Waiting<T> {
  const at = shown.findIndex((item) => item.id === id);
  if (at === 0 || (at > 0 && waiting.has(id))) return waiting;
  const item = shown[at];
  const stood = item && { item, above: shown.slice(0, at).map((other) => other.id) };
  return new Map(waiting).set(id, { under, stood });
}

/** A list as its reader left it for another page. */
export interface Left<T> {
  shown: readonly T[];
  waiting: Waiting<T>;
}

/**
 * What waits in a list its reader comes back to, where it was not drawn meanwhile: what came on top
 * since then too, as if it had stayed on screen.
 */
export function waitingSince<T extends { id: string }>(
  { shown, waiting }: Left<T>,
  listed: readonly T[],
): Waiting<T> {
  const ids = new Set(listed.map(({ id }) => id));
  const first = shown.find(({ id }) => ids.has(id));
  const above = first ? listed.findIndex(({ id }) => id === first.id) : 0;
  return listed
    .slice(0, above)
    .reduceRight((all, { id }) => withWaiting(all, id, "", shown), waiting);
}

/** Without what waits under `under`: that is shown now. */
export function letIn<T>(waiting: Waiting<T>, under = ""): Waiting<T> {
  const rest = new Map([...waiting].filter(([, arrived]) => arrived.under !== under));
  return rest.size === waiting.size ? waiting : rest;
}

/** What of a list to show, in which order, and how many of it wait. */
export function shownOf<T extends { id: string }>(
  listed: readonly T[],
  waiting: Waiting,
): { shown: T[]; arrived: number } {
  const shown = listed.filter(({ id }) => !waiting.has(id));
  const arrived = listed.length - shown.length;
  if (arrived > 0)
    for (const item of listed) {
      const above = waiting.get(item.id)?.stood?.above;
      if (above) shown.splice(shown.findLastIndex(({ id }) => above.includes(id)) + 1, 0, item);
    }
  return { shown, arrived };
}

/** Tells the lists on screen of what is about to be put in them, for what is kept current away from its screen. */
export interface Arrivals<T> {
  tell(item: T): void;
  /** Returns a function that stops it. */
  hear(listener: (item: T) => void): () => void;
}

export function arrivals<T>(): Arrivals<T> {
  const listeners = new Set<(item: T) => void>();
  return {
    tell: (item) => {
      for (const listener of listeners) listener(item);
    },
    hear: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
