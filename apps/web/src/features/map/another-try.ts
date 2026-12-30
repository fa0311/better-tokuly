import { failuresNow, NO_FAILURES, type TriedRead, tryAgain } from "@tokuly/core/query";
import { useState } from "react";

/**
 * What a button for another try on the map is drawn from. It stands from the error until the read has an
 * answer, also while the map reads again by itself, and a press during that joins the read
 * (`failuresNow` and `tryAgain` of `@tokuly/core/query`). `of` names what is read: a failure of one thing
 * says nothing of the next.
 */
export function useAnotherTry<Read extends TriedRead>(reads: readonly Read[], of = "") {
  const [before, setBefore] = useState(NO_FAILURES);
  const now = failuresNow(before, reads, of);
  if (now !== before) setBefore(now);
  const failed = reads.filter((_, at) => now.errors[at]);
  return {
    /** The reads whose failure stands. */
    failed,
    /** The first of their errors. */
    error: now.errors.find(Boolean),
    /** One of them is being read again. */
    trying: failed.some((read) => read.isFetching),
    retry: () => tryAgain(failed),
  };
}
