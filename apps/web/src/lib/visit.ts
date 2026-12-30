import { type ParsedLocation, useRouterState } from "@tanstack/react-router";
import { useState } from "react";

/** By visit (an entry of the browser's history) and what it is of. */
const kept = new Map<string, unknown>();

const keyOf = (location: ParsedLocation) => location.state.__TSR_key;

/**
 * What a part of a page was like when it was last left, for when back or forward leads to the same
 * visit, and how to say what it is like now. The router keeps how far each page is scrolled; this
 * is for what a distance does not say. `of`: which part; without it nothing is kept.
 */
export function useVisitMemory<T>(of: string | undefined) {
  const [visit, setVisit] = useState(useRouterState({ select: ({ location }) => keyOf(location) }));
  // A page being left is still drawn while the next one comes, and is no part of that visit. One that
  // stays (its address was replaced, another tab of it opened) is.
  const settled = useRouterState({
    select: ({ location, resolvedLocation }) =>
      resolvedLocation && keyOf(resolvedLocation) === keyOf(location) ? keyOf(location) : undefined,
  });
  if (settled !== undefined && settled !== visit) setVisit(settled);
  const key = `${visit} ${of}`;
  const [left] = useState(() => (of === undefined ? undefined : (kept.get(key) as T | undefined)));
  const keep = (now: T | undefined) => {
    if (of === undefined || now === undefined) kept.delete(key);
    else kept.set(key, now);
  };
  return { left, keep };
}
