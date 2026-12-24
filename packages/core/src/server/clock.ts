/**
 * The server's clock, as far as this device can tell. What ends at a time the
 * server set (a message that disappears, a ghost rule, the wait for the next
 * round of questions) must not end early or late because the device's clock is
 * off: every time the server says what time it is (the realtime connection does
 * with its welcome and with every pong, `#/lib/realtime` of each app), the
 * difference is remembered and applied. Until then the device's clock is all
 * there is.
 */
let offsetMs = 0;

/** A smaller difference is the way of the answer, not the clock. */
const NOTICEABLE_MS = 2_000;

const listeners = new Set<() => void>();

/** Remembers how far the server's clock is from this device's; nothing for an answer without a time. */
export function noteServerTime(serverMs: number, deviceMs: number = Date.now()): void {
  if (!Number.isFinite(serverMs) || serverMs <= 0) return;
  const moved = Math.abs(serverMs - deviceMs - offsetMs) >= NOTICEABLE_MS;
  offsetMs = serverMs - deviceMs;
  if (moved) for (const listener of [...listeners]) listener();
}

/** Now, by the server's clock, in milliseconds. */
export function serverNow(deviceMs: number = Date.now()): number {
  return deviceMs + offsetMs;
}

/** Calls `listener` when the device's clock turns out to be off (again); returns what ends it. */
export function onClockCorrected(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
