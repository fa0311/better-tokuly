import type { ReactNode } from "react";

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
