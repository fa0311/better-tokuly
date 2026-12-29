import { create } from "zustand";
import { holdsWords } from "./page-held";

/**
 * What the person typed or made in something open over the page and did not send. Before it is closed over,
 * by the person (Escape, its X, a press outside, back, a drag: `useBackToClose`) or by a link they followed
 * (`lib/followed-link.ts`), they are asked, here. What the code closes itself, a cancel button beside the
 * one that saves included, closes unasked.
 */

interface Question {
  discard(): void;
}

/** The question on the screen (`components/unsent-host.tsx`). */
export const useUnsent = create<{ question?: Question }>(() => ({}));

/** Asks whether what is unsent may go; `discard` is called on a yes. */
export const askUnsent = (discard: () => void) => useUnsent.setState({ question: { discard } });

/** On what `UnsentChoices` leaves in an overlay. */
export const MADE = "data-unsent";

/** Whether closing `element` would lose words typed in it, or work made in it (`UnsentChoices`). */
export const holdsUnsent = (element: Element | null): boolean =>
  element !== null && (element.querySelector(`[${MADE}]`) !== null || holdsWords(element));
