import type { Session } from "@tokuly/api";

/** A timer stands still while the device sleeps: the clock is looked at this often instead. */
const LOOK_MS = 20_000;

/**
 * Has the access token replaced before it runs out while the page is in front, and at once when the
 * page comes back with one that did. A browser finishes a small write whose page is gone
 * (`outliving` of `@tokuly/api`), but only one that was sent: a like that first had to wait for a
 * token was lost when the page was closed right after it. A page nobody looks at asks for none.
 *
 * An attempt that is not answered is left to the next call, to the page coming to the front again or
 * to the network coming back. Returns what ends it.
 */
export function keepTokenAhead(session: Session): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    clearTimeout(timer);
    if (document.visibilityState !== "visible") return;
    const inMs = session.renewalInMs();
    if (inMs === undefined) return;
    if (inMs > 0) timer = setTimeout(look, Math.min(inMs, LOOK_MS));
    // The renewal every call uses; the new token is told to whoever subscribed, and is looked at next.
    else void session.accessToken().catch(() => {});
  };
  const unsubscribe = session.subscribe(look);
  document.addEventListener("visibilitychange", look);
  window.addEventListener("online", look);
  look();
  return () => {
    clearTimeout(timer);
    unsubscribe();
    document.removeEventListener("visibilitychange", look);
    window.removeEventListener("online", look);
  };
}
