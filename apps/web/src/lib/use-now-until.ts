import { useEffect, useState } from "react";

/** The longest a browser's timer waits; a longer one would fire at once. */
const LONGEST_MS = 2 ** 31 - 1;

/**
 * The clock, read again when `until` has come: for what ends by itself while it is on screen (a
 * silence, a wait). Nothing is drawn anew in between, unless with `everyMs`, for a countdown.
 */
export function useNowUntil(until: number | undefined, everyMs = LONGEST_MS): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (until === undefined || now >= until) return;
    const left = Math.min(Math.max(0, until - Date.now()), everyMs);
    const timer = setTimeout(() => setNow(Date.now()), left);
    return () => clearTimeout(timer);
  }, [until, now, everyMs]);
  return now;
}
