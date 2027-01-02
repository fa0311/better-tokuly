import { type ParsedLocation, useRouterState } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";

/** By visit (an entry of the browser's history) and what it is of. */
let kept = new Map<string, unknown>();

/**
 * What was kept is the account's, a message among it, of a secret talk too: signed out, it goes. A page still
 * drawn then goes on writing to the map it began with, which nobody reads any more.
 */
export function forgetVisits(): void {
  kept = new Map();
}

const keyOf = (location: ParsedLocation) => location.state.__TSR_key;

/**
 * Whether the page of the entry the browser is at is the one that is drawn: not while a page that was opened is
 * still coming. Back in that time leads to the page that never went, and nothing of it is mounted again.
 */
export const usePageArrived = () =>
  useRouterState({
    select: ({ location, resolvedLocation }) =>
      resolvedLocation !== undefined && keyOf(resolvedLocation) === keyOf(location),
  });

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
  const [mine, setMine] = useState(kept);
  if (settled !== undefined && settled !== visit) {
    setVisit(settled);
    setMine(kept);
  }
  const key = `${visit} ${of}`;
  const [left] = useState(() => (of === undefined ? undefined : (mine.get(key) as T | undefined)));
  const keep = (now: T | undefined) => {
    if (of === undefined || now === undefined) mine.delete(key);
    else mine.set(key, now);
  };
  return { left, keep };
}

/**
 * `useState` for what a page was put to by its reader and its address does not say: a tab, a filter, an order,
 * the words a list is narrowed by. Come back to, the page is as it was left; opened anew it begins with `initial`.
 * `of`: which control of which page, with the id of what it shows where the page has one; for another it begins anew.
 */
export function useVisitState<T>(of: string, initial: T) {
  const { left, keep } = useVisitMemory<{ value: T }>(of);
  const [held, setHeld] = useState({ of, value: left ? left.value : initial });
  const value = held.of === of ? held.value : initial;
  useEffect(() => keep(value === initial ? undefined : { value }));
  return [value, (next: T) => setHeld({ of, value: next })] as const;
}

/** How far what lies in a sheet is scrolled (`place` of `Dialog`). */
export interface SheetPlace {
  top: number;
}

/**
 * Whose each kept sheet is: what it is about can be in a list twice, and one of the two shows it. It is free once
 * that one is gone, for whoever is there when the page is come back to.
 */
const holders = new WeakMap<object, string>();

/**
 * `useState` for a sheet or a dialog that leads to other pages (a list of people, the comments): `shown` is what
 * it shows, nothing while it is closed. Come back to, it is open again, as far read as it was: `place` goes to its
 * `Dialog`. `of`: which sheet, with the id of what it is about.
 */
export function useVisitSheet<T>(of: string) {
  const id = useId();
  const { left, keep } = useVisitMemory<{ shown: T; place: SheetPlace }>(`sheet ${of}`);
  const [held, setHeld] = useState(() => {
    if (!left || (holders.get(left) ?? id) !== id) return undefined;
    holders.set(left, id);
    return { shown: left.shown, place: { ...left.place } };
  });
  const show = (shown: T | undefined) => {
    if (shown === undefined) keep(undefined);
    setHeld(shown === undefined ? undefined : { shown, place: { top: 0 } });
  };
  useEffect(() => {
    if (!held) return;
    const now = { ...held };
    holders.set(now, id);
    keep(now);
    return () => void holders.delete(now);
  });
  return { shown: held?.shown, place: held?.place, show };
}
