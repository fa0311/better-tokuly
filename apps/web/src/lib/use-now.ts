import { useEffect, useState } from "react";

type Listener = (now: number) => void;

/** What reads the time equally often shares one timer, and is drawn again at once: the pins of a map, the rows of a list. */
const clocks = new Map<number, { listeners: Set<Listener>; stop(): void }>();

function start(everyMs: number) {
  const listeners = new Set<Listener>();
  const tell = () => {
    const now = Date.now();
    for (const listener of listeners) listener(now);
  };
  const timer = setInterval(tell, everyMs);
  // The timers of a tab in the background are slowed down: the time is right again once it is looked at.
  document.addEventListener("visibilitychange", tell);
  const stop = () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tell);
    clocks.delete(everyMs);
  };
  const clock = { listeners, stop };
  clocks.set(everyMs, clock);
  return clock;
}

function listen(everyMs: number, listener: Listener): () => void {
  const clock = clocks.get(everyMs) ?? start(everyMs);
  clock.listeners.add(listener);
  return () => {
    clock.listeners.delete(listener);
    if (clock.listeners.size === 0) clock.stop();
  };
}

/**
 * The device's clock, read again every `everyMs` while `active`, for what ages or counts down on a page ("3分前",
 * "あと5時間"). What ends at a time the server set takes it through `serverNow` (`@tokuly/core/server/clock`).
 */
export function useNow(everyMs = 30_000, active = true): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    // It may have waited, not active, since it was last read.
    setNow((then) => (Date.now() - then < everyMs ? then : Date.now()));
    return listen(everyMs, setNow);
  }, [everyMs, active]);
  return now;
}
