/** A timer this late did not run on time: the device slept, or the app was in the background. */
const SLEPT_MS = 2_000;

/**
 * Runs `giveUp` after `ms`; returns what cancels it. After a sleep an answer may have
 * arrived and not been read yet, so the time is given once more then.
 */
export function after(ms: number, giveUp: () => void): () => void {
  const armedAtMs = Date.now();
  let timer = setTimeout(() => {
    if (Date.now() - armedAtMs > ms + SLEPT_MS) timer = setTimeout(giveUp, ms);
    else giveUp();
  }, ms);
  return () => clearTimeout(timer);
}
