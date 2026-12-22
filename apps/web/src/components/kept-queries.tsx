import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";
import { keepAccountQueries } from "#/stores/kept";

/** What was kept is read from IndexedDB: longer than this, the screens start without it. */
const RESTORE_WAIT_MS = 1_500;

/**
 * Keeps the signed-in account's lists in this browser (`#/stores/kept`) and puts back what was
 * kept of them before the app's screens draw, so the first thing they show is what was last
 * seen, not a spinner, also without a network. Keyed by the session in `_app`: the page starts
 * over for another account, and this with it.
 */
export function KeptQueries({
  sessionId,
  handle,
  fallback,
  children,
}: {
  sessionId: string;
  handle: string;
  /** Shown while what was kept is being put back. */
  fallback: ReactNode;
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  // The handle when the session started: a renamed account must not have its copy put back again.
  const [startHandle] = useState(handle);
  useEffect(() => {
    const keeping = keepAccountQueries(queryClient, { sessionId, handle: startHandle });
    let live = true;
    const show = () => live && setReady(true);
    const late = setTimeout(show, RESTORE_WAIT_MS);
    void keeping.restored.then(show);
    return () => {
      live = false;
      clearTimeout(late);
      keeping.stop();
    };
  }, [queryClient, sessionId, startHandle]);
  return ready ? children : fallback;
}
