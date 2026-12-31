/**
 * Keeps the field that is typed in in view as the page gets shorter: a phone's keyboard came up, or got its row of
 * suggestions (docs/develop/ui.md, "The keyboard"). Chrome and Firefox do so by themselves; Safari leaves the page where
 * it was, with the field behind the keyboard. It moves no further than it has to, and not at all where the browser or
 * nobody had to move it. A page that only got wider or narrower, or taller, is left alone.
 */
export function keepTypedInView(): () => void {
  let width = window.innerWidth;
  let height = window.innerHeight;
  const resized = () => {
    const shorter = window.innerHeight < height && window.innerWidth === width;
    width = window.innerWidth;
    height = window.innerHeight;
    const typed = document.activeElement;
    if (shorter && typed?.matches(":read-write"))
      typed.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  window.addEventListener("resize", resized);
  return () => window.removeEventListener("resize", resized);
}
