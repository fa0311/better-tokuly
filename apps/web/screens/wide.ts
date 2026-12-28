import type { Page } from "@playwright/test";

/**
 * No page is wider than the window (docs/develop/ui.md). A page cannot be scrolled sideways: what
 * is too wide is cut by its scroller (`components/ui/scroller.tsx`) or by a card with round corners,
 * and the document stays as wide as the window. So this looks for what is cut.
 */

/** The narrow phones every page fits. */
export const NARROW = [360, 320] as const;

/** How far something may stick out: a rounded pixel. */
const SLACK = 1.5;

/**
 * What is cut at the side of the window or of a box inside it, one line each. What a person can
 * bring into view (a rail that scrolls), text that ends in "…" on purpose, decoration
 * (`aria-hidden`) and what lies on a map are not cut.
 */
export async function cutOff(page: Page): Promise<string[]> {
  return page.evaluate((slack) => {
    const found = new Map<string, string>();
    const root = document.documentElement;
    if (root.scrollWidth > innerWidth)
      found.set("page", `the page is ${root.scrollWidth} px wide and scrolls sideways`);
    const name = (element: Element) =>
      element.getAttribute("data-testid") ??
      `${element.tagName.toLowerCase()}.${(element.getAttribute("class") ?? "").slice(0, 70)}`;

    /** Where `box`, drawn by `element`, is cut: the box that cuts it and by how much. */
    const cutBy = (element: Element, box: DOMRect, text: boolean) => {
      let position = getComputedStyle(element).position;
      // A box ends only its own lines in "…": what a flex row inside it holds is cut bare.
      let inline = true;
      let { left, right } = box;
      let inside: Element | null = null;
      for (let at = text ? element : element.parentElement; at; at = at.parentElement) {
        const style = getComputedStyle(at);
        if (inside) inline &&= getComputedStyle(inside).display === "inline";
        inside = at;
        // Laid out against the window or a box further out, it is not cut by those between.
        const holds =
          at === element ||
          position === "static" ||
          position === "relative" ||
          position === "sticky" ||
          (position === "absolute" && style.position !== "static") ||
          style.transform !== "none";
        if (!holds) continue;
        if (at !== element) position = style.position;
        if (at === document.body || at === root) break;
        if (style.overflowX === "visible") continue;
        if (style.overflowX === "auto" || style.overflowX === "scroll") return undefined;
        const frame = at.getBoundingClientRect();
        // Hidden from sight for screen readers, or folded up.
        if (frame.width < 2 || frame.height < 2) return undefined;
        if (style.webkitLineClamp !== "none" || (style.textOverflow === "ellipsis" && inline)) {
          // It ends in "…" here, and a box further out may still cut that end.
          left = Math.max(left, frame.left);
          right = Math.min(right, frame.right);
          continue;
        }
        const over = Math.max(right - frame.right, frame.left - left);
        if (over > slack) return { by: name(at), over };
      }
      const over = Math.max(right - innerWidth, -left);
      return over > slack ? { by: "the window", over } : undefined;
    };

    for (const element of document.body.querySelectorAll("*")) {
      if (element.closest('[aria-hidden="true"], [inert], svg *, .maplibregl-map, script, style'))
        continue;
      if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const boxes: [DOMRect, boolean][] = [];
      if (element.matches("a, button, input, select, textarea, [role=button], [role=tab], table"))
        boxes.push([element.getBoundingClientRect(), false]);
      const scrolls = ["auto", "scroll"].includes(getComputedStyle(element).overflowX);
      if (scrolls) boxes.push([element.getBoundingClientRect(), false]);
      for (const node of element.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) boxes.push([line, true]);
      }
      for (const [box, text] of boxes) {
        if (box.width < 1 || box.height < 1) continue;
        const cut = cutBy(element, box, text);
        if (!cut) continue;
        const words = (element.textContent || element.getAttribute("aria-label") || "").trim();
        // Of a row that is too wide, the first thing that is cut is enough.
        if (!found.has(cut.by))
          found.set(
            cut.by,
            `${name(element)} "${words.slice(0, 30)}" is cut by ${Math.round(cut.over)} px at ${cut.by}`,
          );
        break;
      }
    }
    return [...found.values()];
  }, SLACK);
}
