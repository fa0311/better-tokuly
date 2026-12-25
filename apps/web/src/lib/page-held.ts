import { attentionHeld } from "@tokuly/core/attention";

/**
 * Whether a reload the page does by itself (`lib/deploy.ts`) would take something from the person:
 * text in a field, an open composer or question (`@tokuly/core/attention`), an editor with unsaved
 * work, an upload, a call. What is such a thing and is not text in a field says so (`holdPage`).
 */

const holders = new Set<symbol>();

/** The page must not be reloaded until the returned function is called. */
export function holdPage(): () => void {
  const holder = Symbol("page");
  holders.add(holder);
  return () => {
    holders.delete(holder);
  };
}

/** Fields the person typed into since the page loaded. */
const typedIn = new Set<HTMLElement>();

/** Controls whose value nobody typed, and searches, which are typed again in a moment. */
const NOT_TEXT = new Set(["button", "checkbox", "color", "radio", "range", "search", "submit"]);

function noteTyping({ target }: Event): void {
  for (const field of typedIn) if (!field.isConnected) typedIn.delete(field);
  if (!(target instanceof HTMLElement)) return;
  if (target instanceof HTMLSelectElement) return;
  if (target instanceof HTMLInputElement && NOT_TEXT.has(target.type)) return;
  typedIn.add(target);
}

/** Follows what is typed, from the start of the page. Returns what stops it. */
export function watchTyping(): () => void {
  document.addEventListener("input", noteTyping, true);
  return () => document.removeEventListener("input", noteTyping, true);
}

const textOf = (field: HTMLElement) =>
  field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
    ? field.value
    : (field.textContent ?? "");

export function pageHeld(): boolean {
  return holders.size > 0 || personBusy();
}

/**
 * Whether the person is in the middle of something: there is text in a field, or something is open
 * over the page. What would come up by itself waits (a badge's card, `features/quest`); an upload or
 * a call that goes on beside them does not hold it back.
 */
export function personBusy(): boolean {
  if (attentionHeld()) return true;
  for (const field of typedIn) if (field.isConnected && textOf(field).trim() !== "") return true;
  return false;
}
