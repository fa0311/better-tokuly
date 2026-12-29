import { MADE } from "#/lib/unsent";

/**
 * Written in a dialog or a sheet whose choices count once a button is pressed, or in which something is
 * made: while `changed`, it asks before it closes over them, as over typed words.
 */
export function UnsentChoices({ changed }: { changed: boolean }) {
  return changed && <span hidden {...{ [MADE]: "" }} />;
}
