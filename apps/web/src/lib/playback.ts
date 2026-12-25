import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * The clock of something that is played along a time (a day on a map): while `playing`, `advance`
 * is told how many milliseconds went by, with every frame, or every `stepMs` where there is to be
 * no motion. What nobody looks at does not play on: `pause` is asked for when the page is hidden.
 */
export function usePlayback({
  playing,
  stepMs,
  advance,
  pause,
}: {
  playing: boolean;
  /** Set: a step at a time instead of a glide. */
  stepMs?: number;
  advance(elapsed: number): void;
  pause(): void;
}): void {
  const latest = useRef({ advance, pause });
  useLayoutEffect(() => {
    latest.current = { advance, pause };
  });
  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    const tick = () => {
      const now = performance.now();
      latest.current.advance(now - before);
      before = now;
    };
    let frame = 0;
    const glide = () => {
      tick();
      frame = requestAnimationFrame(glide);
    };
    const timer = stepMs === undefined ? undefined : setInterval(tick, stepMs);
    if (stepMs === undefined) frame = requestAnimationFrame(glide);
    const onHidden = () => {
      if (document.visibilityState === "hidden") latest.current.pause();
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [playing, stepMs]);
}
