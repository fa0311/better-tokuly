import { create } from "zustand";
import { holdsWords } from "./page-held";

/**
 * What the person typed or made in something open over the page and did not send. Before it is closed over,
 * by the person (Escape, its X, a press outside, back, a drag: `useBackToClose`) or by a link they followed
 * (`lib/followed-link.ts`), they are asked, here. What the code closes itself, a cancel button beside the
 * one that saves included, closes unasked.
 */

/** Another answer than losing it or going on: it is kept somewhere, as a note among the drafts. */
export interface KeepUnsent {
  label: string;
  /** Keeps it, and closes what it was in once that went well. */
  run(): void;
}

interface Question {
  discard(): void;
  keep?: KeepUnsent;
}

/** The question on the screen (`components/unsent-host.tsx`). */
export const useUnsent = create<{ question?: Question }>(() => ({}));

/** Asks whether what is unsent may go; `discard` is called on a yes. `keep`: `keepUnsent()` of what is closed. */
export const askUnsent = (discard: () => void, keep?: KeepUnsent) =>
  useUnsent.setState({ question: { discard, keep } });

/** On what `UnsentChoices` leaves in an overlay. */
export const MADE = "data-unsent";

/** How what `UnsentChoices` stands for can be kept, by its mark. */
export const keepOf = new WeakMap<Element, KeepUnsent>();

/** How what is unsent in `element` can be kept instead, where it says so. */
export function keepUnsent(element: Element | null): KeepUnsent | undefined {
  const mark = element?.querySelector(`[${MADE}]`);
  return mark ? keepOf.get(mark) : undefined;
}

/** Whether closing `element` would lose words typed in it, or work made in it (`UnsentChoices`). */
export const holdsUnsent = (element: Element | null): boolean =>
  element !== null && (element.querySelector(`[${MADE}]`) !== null || holdsWords(element));

/** Goes on with `close`, which takes `element` away, after asking over what is unsent in it. */
export function closeOver(element: Element | null, close: () => void): void {
  if (holdsUnsent(element)) askUnsent(close, keepUnsent(element));
  else close();
}
