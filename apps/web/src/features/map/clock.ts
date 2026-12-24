import { serverNow } from "@tokuly/core/server/clock";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // One timer for every pin, list row and countdown on the screen.
  timer ??= setInterval(() => {
    for (const notify of listeners) notify();
  }, 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/**
 * The current time (server clock), re-rendering the caller every
 * `intervalMs` so "NOW" / "12分" / "あと52分" stay current. All callers share
 * one timer; each only re-renders at its own pace.
 */
export function useNow(intervalMs: number): number {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(serverNow() / intervalMs) * intervalMs,
    () => 0,
  );
}
