import { watchAttention } from "@tokuly/core/attention";
import { useCallback, useSyncExternalStore } from "react";
import { personBusy } from "./page-held";

/** How often it is looked whether they are done: a field that goes, or is emptied, tells nobody. */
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
      const unwatch = watchAttention(changed);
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
