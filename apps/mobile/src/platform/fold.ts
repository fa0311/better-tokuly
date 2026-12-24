/** The fold of a foldable, in the window's own coordinates (dp), while it parts the window in two. */
export interface Fold {
  /** `down`: from top to bottom, a book's; `across`: from side to side, the phone stands like a laptop. */
  runs: "down" | "across";
  /** Where it begins and ends: from the left edge for `down`, from the top for `across`. */
  start: number;
  end: number;
}

/** Only Android builds read the fold (`fold.android.ts`). */
export const useFold = (): Fold | null => null;
