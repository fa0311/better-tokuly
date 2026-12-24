import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { create } from "zustand";
import { loadKept, useSessionStore } from "./session";

/** Reading what was kept takes a few milliseconds; past this the pages start without it. */
const RESTORE_WAIT_MS = 1_000;

/** The session whose lists are in the query cache (or had none). */
const useRestored = create<{ sessionId?: string }>(() => ({}));

let keptFor: string | undefined;

/** Puts back what was kept of the session (`./kept`) and keeps its lists until it ends. */
function keep(queryClient: QueryClient, sessionId: string, handle: string): void {
  if (keptFor === sessionId) return;
  keptFor = sessionId;
  let stop = () => {};
  const ended = useSessionStore.subscribe(({ state }) => {
    if (state.status === "signedIn" && state.sessionId === sessionId) return;
    ended();
    stop();
    keptFor = undefined;
    useRestored.setState({ sessionId: undefined });
  });
  const show = () => {
    if (keptFor === sessionId) useRestored.setState({ sessionId });
  };
  setTimeout(show, RESTORE_WAIT_MS);
  void loadKept()
    .then((kept) => {
      if (keptFor !== sessionId) return;
      const keeping = kept.keepQueries(queryClient, { sessionId, handle });
      stop = keeping.stop;
      return keeping.restored;
    })
    .catch(() => {})
    .then(show);
}

/**
 * Whether the signed-in pages may draw: the query cache begins with what this browser kept of the
 * account, so the first thing they show is what was last seen and not a spinner. It is read while
 * the session is being restored, so there is as a rule nothing left to wait for.
 */
export function useKeptQueries(): boolean {
  const queryClient = useQueryClient();
  const sessionId = useSessionStore(({ state }) =>
    state.status === "signedIn" ? state.sessionId : undefined,
  );
  useEffect(() => {
    const { state } = useSessionStore.getState();
    if (sessionId !== undefined && state.status === "signedIn")
      keep(queryClient, sessionId, state.me.user?.handle ?? "");
  }, [queryClient, sessionId]);
  const restored = useRestored((state) => state.sessionId);
  return sessionId !== undefined && restored === sessionId;
}
