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

/** What a button for another try is drawn from and what it does, of the `failures` that stand (`failuresNow`). */
export function anotherTry<Read extends TriedRead>({ errors }: Failures, reads: readonly Read[]) {
  const failed = reads.filter((_, at) => errors[at]);
  return {
    /** The reads whose failure stands. */
    failed,
    /** The first of their errors. */
    error: errors.find(Boolean),
    /** One of them is being read again. */
    trying: failed.some((read) => read.isFetching),
    /** Asks for each again; one that is on its way already is joined, not begun again. */
    retry: () => {
      for (const read of failed) void read.refetch({ cancelRefetch: false });
    },
  };
}
