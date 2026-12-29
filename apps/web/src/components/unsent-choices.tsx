import { useLayoutEffect, useRef } from "react";
import { type KeepUnsent, keepOf, MADE } from "#/lib/unsent";

/**
 * Written in a dialog or a sheet whose choices count once a button is pressed, or in which something is
 * made: while `changed`, it asks before it closes over them, as over typed words. `keep` is a third
 * answer to that question, where what was made can be kept somewhere else.
 */
export function UnsentChoices({ changed, keep }: { changed: boolean; keep?: KeepUnsent }) {
  const mark = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!mark.current) return;
    if (keep) keepOf.set(mark.current, keep);
    else keepOf.delete(mark.current);
  });
  return changed && <span ref={mark} hidden {...{ [MADE]: "" }} />;
}
