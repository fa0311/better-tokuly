import { QueryClientProvider } from "@tanstack/react-query";
import { keepAnswered } from "@tokuly/core/chat";
import { holdNamed } from "@tokuly/core/identity/held";
import { rereadWhenBack } from "@tokuly/core/query";
import { type ReactNode, useEffect, useState } from "react";
import { api } from "#/lib/api";
import { createQueryClient } from "#/lib/query";
import { keepQueries } from "./kept";
import { useSessionStore } from "./store";

/** What was kept is read from a file: longer than this, the screens start without it. */
const RESTORE_WAIT_MS = 1_500;

/**
 * Everything cached for one account. Keyed by the session's generation in
 * the root layout: another account starts with a cache of its own, which
 * begins with what the device kept of that account (`./kept`) and nothing
 * of anybody else. The screens wait for it, so the first thing they draw is
 * what was last seen, not a spinner.
 */
export function AccountScope({ children }: { children: ReactNode }) {
  const [scope] = useState(() => {
    const queryClient = createQueryClient();
    // Whom an answer or an event names is held before what asked for it draws its rows.
    const stopListening = api().onAnswer((answer, schema) => {
      holdNamed(queryClient, schema, answer);
      keepAnswered(queryClient, answer);
    });
    const stopRereading = rereadWhenBack(queryClient, api().reach);
    const { state } = useSessionStore.getState();
    const keeping =
      state.status === "signedIn"
        ? keepQueries(queryClient, {
            sessionId: state.sessionId,
            handle: state.me.user?.handle ?? "",
          })
        : null;
    return { queryClient, keeping, stopListening, stopRereading };
  });
  const [ready, setReady] = useState(!scope.keeping);
  useEffect(() => {
    const { queryClient, keeping, stopListening, stopRereading } = scope;
    let live = true;
    const show = () => live && setReady(true);
    const late = setTimeout(show, RESTORE_WAIT_MS);
    void keeping?.restored.then(show);
    return () => {
      live = false;
      clearTimeout(late);
      stopListening();
      stopRereading();
      // Before the cache is emptied: an emptied cache is not what is kept.
      keeping?.stop();
      queryClient.clear();
    };
  }, [scope]);
  return (
    <QueryClientProvider client={scope.queryClient}>{ready ? children : null}</QueryClientProvider>
  );
}
