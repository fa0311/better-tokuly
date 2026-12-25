import { Channel, invoke } from "@tauri-apps/api/core";
import { inDesktopApp } from "./desktop";

/**
 * Calls `run` every `ms`, also while the Studio's window is hidden or minimised. The system's webview
 * slows a hidden page's own timers (to one a minute on Windows), so the shell tells the time as well
 * (`src-tauri/src/clock.rs`); whichever is first runs it, once for each interval. The page's own timer
 * stays for macOS, which slows the timers of a hidden app instead and leaves this page's alone
 * (`backgroundThrottling` in `tauri.conf.json`). Returns what stops it.
 */
export function every(ms: number, run: () => void): () => void {
  let last = Date.now();
  const tick = () => {
    // The two clocks are never quite level: a little early is this interval's turn, not the last one's.
    if (Date.now() - last < ms * 0.9) return;
    last = Date.now();
    run();
  };
  const timer = setInterval(tick, ms);
  const stopShell = inDesktopApp ? shellClock(ms, tick) : undefined;
  return () => {
    clearInterval(timer);
    stopShell?.();
  };
}

function shellClock(ms: number, tick: () => void): () => void {
  let stopped = false;
  const ticks = new Channel<null>(() => {
    if (!stopped) tick();
  });
  const started = invoke("start_clock", { seconds: Math.max(1, Math.round(ms / 1000)), ticks });
  // Without it the page's own timer goes on.
  started.catch((error: unknown) => console.error("the shell's clock did not start", error));
  return () => {
    stopped = true;
    started.then(() => invoke("stop_clock", { id: ticks.id })).catch(() => {});
  };
}
