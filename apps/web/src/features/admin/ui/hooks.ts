import { useState } from "react";
import { useDebounce } from "use-debounce";
import { useMediaQuery } from "#/lib/media-query";

/** Tables turn into cards below this width. */
export const useIsWide = () => useMediaQuery("(min-width: 1024px)");

/** Room for a pane beside a two-column page (the queue next to a case). */
export const useIsExtraWide = () => useMediaQuery("(min-width: 1536px)");

/**
 * Search-as-you-type for a list whose filters live in the address: `text` is
 * what the field shows, `query` (debounced) is what the list asks the server
 * for, and `commit` hands the text over to be written to the address once the
 * typing is done (the field calls it on Enter and on blur).
 *
 * The address is deliberately not moved while typing: a navigation started
 * from a timer could cancel the one a click on a result has just begun.
 * `commit` leaves the page where it is (`resetScroll: false`): the press that ends the typing is on a result.
 */
export function useSearchText(
  applied: string | undefined,
  onCommit: (text: string | undefined) => void,
) {
  const [text, setText] = useState(applied ?? "");
  const [debounced] = useDebounce(text.trim(), 300);
  const query = debounced || undefined;
  const commit = () => {
    const next = text.trim() || undefined;
    if (next !== applied) onCommit(next);
  };
  return { text, setText, query, commit };
}
