/** The part of a TanStack query that a button for another try goes by. */
export interface TriedRead {
  error: unknown;
  isPending: boolean;
  /** What is shown is another key's (`keepPreviousData`): of its own it has nothing yet. */
  isPlaceholderData?: boolean;
  isFetching: boolean;
  refetch(options?: { cancelRefetch?: boolean }): unknown;
}

/** What failed of the reads of one thing, each in its place, and stands until there is an answer. */
export interface Failures {
  of: string;
  errors: readonly unknown[];
}

export const NO_FAILURES: Failures = { of: "", errors: [] };

/**
 * What stands of `before` now that the reads are as they are. A read that has nothing to show forgets its
 * error as soon as it is asked again, whoever asks: the person, the map that came to rest, the network that
 * is back. A button for another try drawn from that error is gone under the finger that goes for it. So
 * the error stands until the read has an answer, a good one or the next error; of another thing (`of`)
 * nothing stands. The same object while nothing changed.
 */
export function failuresNow(before: Failures, reads: readonly TriedRead[], of = ""): Failures {
  const errors = reads.map((read, at) => {
    if (read.error) return read.error;
    const waits = read.isPending || read.isPlaceholderData;
    return waits && before.of === of ? before.errors[at] : undefined;
  });
  const same =
    before.of === of &&
    before.errors.length === errors.length &&
    errors.every((error, at) => error === before.errors[at]);
  return same ? before : { of, errors };
}

/** Another try of each: one that is on its way already is joined, not begun again. */
export function tryAgain(reads: readonly Pick<TriedRead, "refetch">[]): void {
  for (const read of reads) void read.refetch({ cancelRefetch: false });
}
