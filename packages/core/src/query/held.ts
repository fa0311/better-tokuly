import { notThere } from "@tokuly/api";

/*
 * A screen of one thing that a list already showed draws what the list holds until its own read is
 * in. That stays when the read fails (`docs/develop/ui.md`, "What is on screen stays"), which
 * TanStack Query's `placeholderData` does not: it is gone once the first read ended, also when it
 * ended in an error. Which of the two below: whether a row of the list is the whole thing.
 */

/**
 * For a list whose rows are the whole thing: the row is the query's first answer
 * (`{ ...options, ...startingFrom(() => findInLists(…)) }`), one that is out of date, so the thing
 * is read at once (with a `staleTime` that ends: an infinite one trusts any answer). It is held, changed by pushes and kept on the device as an answer of its own is.
 */
export const startingFrom = <T>(held: () => T | undefined) => ({
  initialData: held,
  initialDataUpdatedAt: 0,
});

/**
 * For a list whose rows are a part of the thing (a plan without its checklist): what to draw is what
 * its own read brought, else what the list holds. The part never gets into the query, whose other
 * readers would take it for the whole. Nothing when the server says that the thing is not there.
 */
export function orHeld<T>(
  read: { data: T | undefined; error: unknown },
  held: () => NoInfer<T> | undefined,
): T | undefined {
  if (read.data !== undefined) return read.data;
  return notThere(read.error) ? undefined : held();
}
