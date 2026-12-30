import { useCallback, useSyncExternalStore } from "react";
import { openOverlays, watchOverlays } from "./overlay-history";
import { NOT_TEXT } from "./page-held";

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
 * Whether the person is in the middle of something: they are in a field, or something is open over
 * the page. What would come up by itself waits (a badge's card, `features/quest`), as with the app's
 * function of the same name. Words left in a field that was left hold nothing back: a draft may lie in
 * a talk's field for days. They do hold the page (`pageHeld`), which would lose them.
 */
export const personBusy = (): boolean => writing() || openOverlays() > 0;

/** How often it is looked whether they are done: a field that is left or goes tells nobody. */
const LOOK_AGAIN_MS = 500;

/**
 * `personBusy` for what comes up by itself: `true` at once when the person goes into a field or opens
 * something. `asked` is whether anything waits for the answer; without it nothing is looked at.
 */
export function usePersonBusy(asked: boolean): boolean {
  const watch = useCallback(
    (changed: () => void) => {
      if (!asked) return () => {};
      const timer = setInterval(changed, LOOK_AGAIN_MS);
      const unwatch = watchOverlays(changed);
      document.addEventListener("focusin", changed);
      return () => {
        clearInterval(timer);
        unwatch();
        document.removeEventListener("focusin", changed);
      };
    },
    [asked],
  );
  return useSyncExternalStore(
    watch,
    () => asked && personBusy(),
    () => false,
  );
}
