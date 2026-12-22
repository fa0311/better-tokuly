/**
 * Which account began a connection. The provider sends the person back to whichever account is
 * in use by then, and the server drops a request that another one finishes: the callback asks
 * here first, so that the request waits until the right account is back. IDs only, and no longer
 * than the server keeps the request. Kept through a switch and a sign-out (`#/seams/sign-out`).
 */
const KEY = "tokuly.connections.pending";
/** As long as the server keeps the request (identity `connections.rs`). */
const KEPT_MS = 10 * 60_000;

interface Pending {
  state: string;
  userId: string;
  at: number;
}

function read(now: number): Pending[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(stored)
      ? (stored as Pending[]).filter(({ at }) => at <= now && now - at < KEPT_MS)
      : [];
  } catch {
    return [];
  }
}

export function rememberConnection(state: string, userId: string, now = Date.now()): void {
  try {
    const pending: Pending[] = [...read(now), { state, userId, at: now }];
    window.localStorage.setItem(KEY, JSON.stringify(pending));
  } catch {
    // Without storage the server's own check is what is left.
  }
}

/** The account that began the request `state` in this browser, if it was begun here. */
export function connectionOwner(state: string, now = Date.now()): string | undefined {
  return read(now).find((each) => each.state === state)?.userId;
}
