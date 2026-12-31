import { caretLine, seenAround } from "./typed-line";

/**
 * Keeps the field that is typed in in view as the page gets shorter: a phone's keyboard came up, or got its row of
 * suggestions (docs/develop/ui.md, "The keyboard"). Chrome and Firefox do so by themselves; Safari leaves the page where
 * it was, with the field behind the keyboard. It moves no further than it has to, and not at all where the browser or
 * nobody had to move it. Of a field higher than what is left, the line that is written in is in view. A page that only got wider or narrower, or taller, is left alone.
 */
export function keepTypedInView(): () => void {
  let width = window.innerWidth;
  let height = window.innerHeight;
  const resized = () => {
    const shorter = window.innerHeight < height && window.innerWidth === width;
    width = window.innerWidth;
    height = window.innerHeight;
    const typed = document.activeElement;
    if (!shorter || !typed?.matches(":read-write")) return;
    typed.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (typed instanceof HTMLTextAreaElement) keepLineInView(typed);
  };
  window.addEventListener("resize", resized);
  return () => window.removeEventListener("resize", resized);
}

/** Scrolls no further than the line of `field` with the caret needs, within what its page keeps free (`Scroller`). */
function keepLineInView(field: HTMLTextAreaElement): void {
  const seen = seenAround(field);
  if (!seen.scroller) return;
  const free = getComputedStyle(seen.scroller);
  const top = seen.top + (Number.parseFloat(free.scrollPaddingTop) || 0);
  const bottom = seen.bottom - (Number.parseFloat(free.scrollPaddingBottom) || 0);
  const line = caretLine(field, field.selectionEnd);
  const over = Math.max(0, line.bottom - bottom) || Math.min(0, line.top - top);
  if (over) seen.scroller.scrollBy({ top: over, behavior: "instant" });
}
