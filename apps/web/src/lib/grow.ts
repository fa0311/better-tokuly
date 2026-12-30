/**
 * Makes a text area as high as what is written in it, up to `tallest`. What holds it keeps its height
 * while it is measured: a page, a sheet or a talk that is shorter for that moment loses the place it is
 * scrolled to.
 */
export function growWithText(field: HTMLTextAreaElement, tallest = Number.POSITIVE_INFINITY): void {
  const holder = field.parentElement;
  const fit = () => {
    if (holder) holder.style.minHeight = `${holder.offsetHeight}px`;
    // Not stretched to that height, or it would never get shorter.
    field.style.alignSelf = "flex-start";
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, tallest)}px`;
    field.style.alignSelf = "";
    if (holder) holder.style.minHeight = "";
  };
  const page = field.closest<HTMLElement>("[data-scroll-restoration-id]");
  const kept = page && document.activeElement === field && roomUnder(page);
  if (kept) growDownwards(field, page, kept, fit);
  else fit();
}

/** What the page's `Scroller` keeps free under the line typed in, over a phone's keyboard (`typing:scroll-pb`). */
const roomUnder = (page: HTMLElement) =>
  Number.parseFloat(getComputedStyle(page).scrollPaddingBottom) || 0;

/**
 * Over a phone's keyboard a field gets higher downwards while there is room for it, then upwards. The
 * browser would keep what is under it in place instead (scroll anchoring) and push its first lines out at
 * the top, or put a line that is out of view in the middle of what is left.
 */
function growDownwards(
  field: HTMLTextAreaElement,
  page: HTMLElement,
  kept: number,
  fit: () => void,
): void {
  const before = field.offsetHeight;
  page.style.overflowAnchor = "none";
  fit();
  const { bottom, height } = field.getBoundingClientRect();
  const over = bottom - (page.getBoundingClientRect().bottom - kept);
  if (over > 0 && height > before)
    page.scrollBy({ top: Math.min(over, height - before), behavior: "instant" });
  page.style.overflowAnchor = "";
}
