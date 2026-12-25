import { useEffect, useLayoutEffect, useRef } from "react";

/** Often enough to be seen as moving, and seldom enough for native views to follow. */
const GLIDE_MS = 66;

/**
 * The clock of something that is played along a time (a day on the map), as the web's: while
 * `playing`, `advance` is told how many milliseconds went by, many times a second, or every
 * `stepMs` where there is to be no motion.
 */
export function usePlayClock({
  playing,
  stepMs = GLIDE_MS,
  advance,
}: {
  playing: boolean;
  /** Set: a step at a time instead of a glide. */
  stepMs?: number;
  advance(elapsed: number): void;
}): void {
  const latest = useRef(advance);
  useLayoutEffect(() => {
    latest.current = advance;
  });
  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      latest.current(now - before);
      before = now;
    }, stepMs);
    return () => clearInterval(timer);
  }, [playing, stepMs]);
}
