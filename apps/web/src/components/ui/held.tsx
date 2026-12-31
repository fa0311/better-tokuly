import type { FirstRead } from "@tokuly/core/query";
import { type ReactNode, useState } from "react";

/**
 * Stands in the place of a part of the page while nobody can say how large it will be, or whether it
 * will be there at all (a card only some people get, a text of unknown length): what stands under it
 * in the page stays out of sight until the part is there, so nothing a person reads is pushed
 * (`docs/develop/ui.md`, "Nothing moves once it is shown"; the rule is `fills-down` in `styles.css`,
 * which a page's column has). What is above it is on screen meanwhile.
 *
 *   if (query.isLoading) return <Held />;
 *
 * With `children` (a skeleton, a spinner) it shows them. Only for the rare part: one of a known size
 * keeps its room with a skeleton of that size and holds nothing back.
 */
export function Held({ children }: { children?: ReactNode }) {
  return (
    <div data-held="" className={children ? "contents" : "hidden"}>
      {children}
    </div>
  );
}

/**
 * The place of a part that only `read` tells of, among others of a page that is whole without it: `waiting` (`Held`)
 * until its first answer, then `here`. `missed` when that failed: what stands under the part is in sight then, so an
 * answer that comes after all, as it does by itself once the connection is back, is for the next time the page opens.
 *
 *   const place = usePlace(query);
 *   if (place === "waiting") return <Held />;
 *   if (place === "missed") return null;
 */
export function usePlace(
  read: Pick<FirstRead, "isPending" | "isLoadingError" | "isFetching">,
): "waiting" | "here" | "missed" {
  const [missed, setMissed] = useState(false);
  const unread = read.isPending || read.isLoadingError;
  if (unread && !read.isFetching && !missed) setMissed(true);
  if (missed) return "missed";
  return unread ? "waiting" : "here";
}
