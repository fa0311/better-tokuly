/** What was put into a form that writes a note besides its words and what is set by one tap. */
export interface WrittenBesides {
  pictures: number;
  stamp: unknown;
  /** Who is there, and who a drop is for ("I'm here"). */
  people?: number;
  /** A place that was looked for, for all of it or for the note. */
  placeFound: boolean;
  /** The name of a place that is being typed, not attached yet. */
  placeTyped?: string;
  poll: unknown;
  scheduleAt: unknown;
}

/**
 * Whether leaving the note composer or "I'm here" loses something. The words are kept as a draft with
 * what was set for them by one tap, so they are not asked about; the rest is kept nowhere. `over` are
 * the words that stand over a hidden note: they are kept with its words, never alone. `kept` is false
 * where the words are no draft: once one kind of "I'm here" was made, or while a draft of the server is
 * edited.
 */
export function losesOnLeaving(
  { pictures, stamp, people = 0, placeFound, placeTyped = "", poll, scheduleAt }: WrittenBesides,
  { text, over = "", kept }: { text: string; over?: string; kept: boolean },
): boolean {
  const drafted = kept && text.trim() !== "";
  return (
    pictures > 0 ||
    people > 0 ||
    placeFound ||
    placeTyped.trim() !== "" ||
    stamp !== undefined ||
    poll !== undefined ||
    scheduleAt !== undefined ||
    (!drafted && `${text}${over}`.trim() !== "")
  );
}
