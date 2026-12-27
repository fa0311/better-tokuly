import type { QueryClient } from "@tanstack/query-core";

/*
 * Which of two readings of the server is the later one, for what may arrive in another order than it
 * was read in: a push that says something is gone, and what gives it (a push or an answer). The
 * server numbers its readings, a later one higher.
 */

/**
 * Which readings something gone holds against (`docs/domains/realtime.md#client-contract`, rule 4):
 * the reading `goneReadNumber` found it gone, so what was read before goes and what was read after
 * stays. 0 is no reading: it goes whenever it was read.
 */
export const goneFor =
  (goneReadNumber: bigint) =>
  (readNumber: bigint): boolean =>
    goneReadNumber === 0n || readNumber <= goneReadNumber;

/** So many of the last things said to be gone are remembered: a push that crossed one is seconds late. */
const GONE_KEPT = 500;

/** By what is gone (a `Where`, a person, a gathering, a trip, an SOS): the last reading that found it gone, for each query client. */
const goneLately = new WeakMap<QueryClient, Map<string, bigint>>();

/** Something was said to be gone, by the reading `goneReadNumber`. */
export function rememberGone(queryClient: QueryClient, id: string, goneReadNumber: bigint): void {
  let gone = goneLately.get(queryClient);
  if (!gone) {
    gone = new Map();
    goneLately.set(queryClient, gone);
  }
  const before = gone.get(id) ?? 0n;
  // The newest last: the first one is the one to forget.
  gone.delete(id);
  gone.set(id, before > goneReadNumber ? before : goneReadNumber);
  const [oldest] = gone.keys();
  if (gone.size > GONE_KEPT && oldest !== undefined) gone.delete(oldest);
}

/** Whether `id` was said to be gone by a reading that is not older than `readNumber`, which gives it. */
export const wasGone = (queryClient: QueryClient, id: string, readNumber: bigint): boolean =>
  readNumber <= (goneLately.get(queryClient)?.get(id) ?? -1n);
