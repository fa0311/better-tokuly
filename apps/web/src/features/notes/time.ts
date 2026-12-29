import { noteAge as ageOf } from "@tokuly/core/notes";
import { useSyncExternalStore } from "react";
import i18n from "#/lib/i18n";

/** "3分前" for a week, then the date (with the year once it is not this one). */
export const noteAge = (postedMs: number, nowMs?: number): string => ageOf(i18n, postedMs, nowMs);

/** The full date and time, for tooltips and the note page. */
export function noteDateTime(postedMs: number, language: string): string {
  return new Date(postedMs).toLocaleString(language, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const TICK_MS = 30_000;
const listeners = new Set<() => void>();
let tick = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  timer ??= setInterval(() => {
    tick++;
    for (const notify of listeners) notify();
  }, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Re-renders the caller every half minute, so relative times ("3分前") stay true. One clock for every card. */
export function useClock(): number {
  return useSyncExternalStore(
    subscribe,
    () => tick,
    () => 0,
  );
}
