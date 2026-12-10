import { useState } from "react";

/**
 * A value that lists carry (a relationship, a follow state), with what the last tap made of it
 * shown until those lists have re-read: `[current, set]`. What was set holds only while `shown`
 * is still the value it replaced, so a re-read that brings anything else wins.
 */
export function useUntilReread<T>(shown: T): [T, (next: T) => void] {
  const [override, setOverride] = useState<{ from: T; to: T }>();
  return [
    override !== undefined && override.from === shown ? override.to : shown,
    (to) => setOverride({ from: shown, to }),
  ];
}
