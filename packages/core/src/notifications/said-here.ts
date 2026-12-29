const saidHere = new Map<string, number>();

/**
 * What is open says these kinds of notification itself, as they happen: nothing says them a second
 * time (no toast on the web, no banner of the system in the app) until the returned function is called.
 */
export function saysItself(kinds: readonly string[]): () => void {
  const count = (by: 1 | -1) => {
    for (const kind of kinds) saidHere.set(kind, (saidHere.get(kind) ?? 0) + by);
  };
  count(1);
  return () => count(-1);
}

/** Whether what is open says this kind itself. */
export const isSaidHere = (kind: string): boolean => (saidHere.get(kind) ?? 0) > 0;
