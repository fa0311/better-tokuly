import { createContext, use, useLayoutEffect } from "react";

/** Asks the part of the page around to wait; what it returns lets go. */
export type Hold = () => () => void;

/** The part of a query that tells whether it reads for the first time. */
export interface FirstRead {
  isFetching: boolean;
  isPending: boolean;
  /** It shows a stand-in until its own answer is there. */
  isPlaceholderData?: boolean;
  failureCount: number;
}

/** Whether a query reads for the first time: what it decides is not known yet. */
export function reading(query: FirstRead): boolean {
  return (
    query.isFetching && (query.isPending || !!query.isPlaceholderData) && query.failureCount === 0
  );
}

/** The nearest `ShowTogether`, for what a component reads and for the words it shows. */
export const DataHold = createContext<Hold | null>(null);
export const WordsHold = createContext<Hold | null>(null);

function useHoldWhile(hold: Hold | null, held: boolean): void {
  // Before the paint: `ShowTogether` decides in its own layout effect, which runs after these.
  useLayoutEffect(() => (held ? hold?.() : undefined), [hold, held]);
}

/**
 * Keeps the `ShowTogether` around (every `Page` and profile has one) waiting while a query reads for
 * the first time: for a part whose size, or whether it is there at all, only its answer tells. A
 * read that failed once holds nothing back.
 */
export function useHold(...queries: FirstRead[]): void {
  useHoldWhile(use(DataHold), queries.some(reading));
}

/** The same for what is not told by one query: while `held` is true. */
export function useHoldWhen(held: boolean): void {
  useHoldWhile(use(DataHold), held);
}

/** The same for as long as the component is there: for a stand-in of a whole part. */
export function useHoldWhileShown(): void {
  useHoldWhile(use(DataHold), true);
}

/** The same for words that have not arrived (`useTranslation`). */
export function useHoldForWords(missing: boolean): void {
  useHoldWhile(use(WordsHold), missing);
}
