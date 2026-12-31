/**
 * Focus that never moves the page: a field that takes the focus as it appears
 * leaves the page where it is (`docs/develop/ui.md`, "Scroll"), and on a
 * touch screen, where focus raises the keyboard over half the screen, it
 * takes the focus only when a tap just now opened it (a "reply" button, a
 * dialog), never when the page opened by itself.
 *
 * Use it as the ref of the field instead of `autoFocus`, which scrolls the
 * page to the field and opens the keyboard whatever led there (`TextField`
 * and `TextArea` do so for their `autoFocus`):
 *
 *   <input ref={focusOnOpen} />
 *
 * Focus moved by code after a tap (a reply puts the cursor in the composer)
 * passes `{ preventScroll: true }` for the same reason.
 */
export function focusOnOpen(element: HTMLElement | null): void {
  if (!element || (touchFirst() && !justTapped())) return;
  element.focus({ preventScroll: true });
}

function touchFirst(): boolean {
  return typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
}

/** Whether the person has just tapped or typed: what the browser calls transient user activation. */
function justTapped(): boolean {
  return typeof navigator !== "undefined" && navigator.userActivation?.isActive === true;
}
