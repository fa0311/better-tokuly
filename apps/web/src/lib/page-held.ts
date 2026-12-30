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
/** What a field held as the person came to it. */
const cameTo = new WeakMap<EventTarget, string>();

/** Controls whose value nobody typed, and searches, which are typed again in a moment. */
const NOT_TEXT = new Set(["button", "checkbox", "color", "radio", "range", "search", "submit"]);

function noteTyping({ target }: Event): void {
  for (const field of typedIn) if (!field.isConnected) typedIn.delete(field);
  if (!(target instanceof HTMLElement)) return;
  if (target instanceof HTMLSelectElement) return;
  if (target instanceof HTMLInputElement && NOT_TEXT.has(target.type)) return;
  typedIn.add(target);
}

function noteComing({ target }: Event): void {
  if (target instanceof HTMLElement && !cameTo.has(target)) cameTo.set(target, textOf(target));
}

/** Follows what is typed, from the start of the page. Returns what stops it. */
export function watchTyping(): () => void {
  document.addEventListener("focusin", noteComing, true);
  document.addEventListener("input", noteTyping, true);
  return () => {
    document.removeEventListener("focusin", noteComing, true);
    document.removeEventListener("input", noteTyping, true);
  };
}

/**
 * Whether `element` holds words the person typed that closing it would lose: not what a field was
 * opened with, nor a search or a code, which are typed again in a moment, nor what is kept as a draft when
 * it closes (`data-kept` on the field).
 */
export function holdsWords(element: Element): boolean {
  for (const field of typedIn) {
    if (!field.isConnected || !element.contains(field)) continue;
    if (field.getAttribute("autocomplete") === "one-time-code" || "kept" in field.dataset) continue;
    const text = textOf(field);
    if (text.trim() !== "" && text !== cameTo.get(field)) return true;
  }
  return false;
}

const textOf = (field: HTMLElement) =>
  field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
    ? field.value
    : (field.textContent ?? "");

export function pageHeld(): boolean {
  return holders.size > 0 || attentionHeld() || wordsLeft();
}

/** Whether a field holds what the person typed. */
function wordsLeft(): boolean {
  for (const field of typedIn) if (field.isConnected && textOf(field).trim() !== "") return true;
  return false;
}

/** Whether the person is in a field that is written in, a search too and an empty one too. */
function writing(): boolean {
  const field = document.activeElement;
  if (field instanceof HTMLInputElement)
    return field.type === "search" || !NOT_TEXT.has(field.type);
  return (
    field instanceof HTMLTextAreaElement ||
    (field instanceof HTMLElement && field.isContentEditable)
  );
}

/**
 * Whether the person is in the middle of something: they are in a field, there is text in one, or
 * something is open over the page. What would come up by itself waits (a badge's card,
 * `features/quest`); an upload or a call that goes on beside them does not hold it back. A component
 * asks with `usePersonBusy` (`lib/person-busy.ts`).
 */
export function personBusy(): boolean {
  return attentionHeld() || writing() || wordsLeft();
}
