import { type RefCallback, useSyncExternalStore } from "react";

/**
 * The sheets that fill the screen (`fullScreen` of `Sheet`), the one in front last: each has a place in it for what
 * stays while something goes on elsewhere (the small player). In there it can be seen, pressed and read out; beside an
 * open sheet it could not.
 */
let places: readonly HTMLElement[] = [];
const listeners = new Set<() => void>();
function change(next: readonly HTMLElement[]): void {
  places = next;
  for (const listener of listeners) listener();
}

/** The ref of that place, while its sheet is open. */
export const fullScreenPlace: RefCallback<HTMLElement> = (place) => {
  if (!place) return;
  change([...places, place]);
  return () => change(places.filter((other) => other !== place));
};

/** The place in the sheet that fills the screen; none while a page does. A sheet that does not lies over either. */
export function useFullScreenPlace(): HTMLElement | undefined {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => places.at(-1),
    () => undefined,
  );
}
