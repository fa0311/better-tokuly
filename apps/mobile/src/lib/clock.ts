import { useEffect, useState } from "react";
import { useOnAppActive } from "./app-state";

/**
 * The phone's clock, again every `everyMs` and whenever the app comes back to the front (timers
 * do not run in the background: a label would otherwise show the old time until the next tick).
 * For a label that ages while the screen is open: "3分前", "あと5時間", a countdown.
 */
export function useNow(everyMs = 30_000): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  useOnAppActive(() => setNow(Date.now()));
  return now;
}

/** The longest a timer waits; a longer one would fire at once. */
const LONGEST_MS = 2 ** 31 - 1;

/**
 * The phone's clock, read again when `until` has come: for what ends by itself while it is on
 * screen (a silence, a wait). With `everyMs` it also ticks on the way there, for a countdown.
 */
export function useNowUntil(until: number | undefined, everyMs = LONGEST_MS): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (until === undefined || now >= until) return;
    const left = Math.min(Math.max(0, until - Date.now()), everyMs);
    const timer = setTimeout(() => setNow(Date.now()), left);
    return () => clearTimeout(timer);
  }, [until, now, everyMs]);
  useOnAppActive(() => setNow(Date.now()), until !== undefined);
  return now;
}
