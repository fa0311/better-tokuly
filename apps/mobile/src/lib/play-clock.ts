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
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    // The next step is timed from when this one was drawn, not from when it began: a phone that takes
    // long over one shows fewer of them, and still hears a finger in between.
    const rest = () => {
      timer = setTimeout(() => {
        const now = performance.now();
        latest.current(now - before);
        before = now;
        frame = requestAnimationFrame(rest);
      }, stepMs);
    };
    rest();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [playing, stepMs]);
}
