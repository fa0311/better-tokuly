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
