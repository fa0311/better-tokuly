import { anotherTry, failuresNow, NO_FAILURES, type TriedRead } from "@tokuly/core/query";
import { useState } from "react";

/**
 * What a button for another try on the map is drawn from: it stands until the read has an answer, and a
 * press while the map reads again by itself joins that read. `of` names what is read: a failure of one
 * thing says nothing of the next.
 */
export function useAnotherTry<Read extends TriedRead>(reads: readonly Read[], of = "") {
  const [before, setBefore] = useState(NO_FAILURES);
  const now = failuresNow(before, reads, of);
  if (now !== before) setBefore(now);
  return anotherTry(now, reads);
}
