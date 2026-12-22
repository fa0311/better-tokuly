import {
  focusManager,
  onlineManager,
  QueryCache,
  type QueryClient,
  type QueryClientConfig,
} from "@tanstack/react-query";
import { retryDelay, shouldRetry, shouldRetryMutation, WriteClient } from "@tokuly/core/query";
import { addNetworkStateListener } from "expo-network";
import { AppState } from "react-native";
import { toast } from "#/components/toast";
import { ownerOf } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import i18n from "#/lib/i18n";

/**
 * A client for whoever is signed in now, and nobody after: its writes are sent at the tap or
 * fail, once, and only as that account (`WriteClient`).
 */
export function accountQueryClient(config?: QueryClientConfig): QueryClient {
  const { generation } = useSessionStore.getState();
  return new WriteClient(() => ownerOf(generation), config);
}

/** One per signed-in account: switching accounts starts with an empty cache. */
export function createQueryClient(): QueryClient {
  return accountQueryClient({
    // A read that fails with nothing to show is the screen's to say (`LoadFailed`). One that
    // fails over what is already on screen leaves it there, and says so here, quietly and once
    // (one toast, however many lists were read again). A next page that failed is `LoadMore`'s.
    queryCache: new QueryCache({
      onError: (_error, query) => {
        if (query.state.data === undefined || query.getObserversCount() === 0) return;
        if (query.state.fetchMeta?.fetchMore) return;
        toast(i18n.t("common:state.rereadFailed"), { id: "reread-failed" });
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        retryDelay,
        // Said out loud: TanStack Query makes a query with a `persister` (the realtime journal)
        // "offlineFirst" otherwise, and it would fail offline instead of waiting like the rest.
        networkMode: "online",
      },
      // A change is sent once, unless the server refused it before doing anything.
      mutations: { retry: shouldRetryMutation, retryDelay },
    },
  });
}

// What a browser tells TanStack Query by itself, the phone tells it here: back in front, what is
// on screen and stale is read again; offline, queries wait instead of failing, and go on when
// the network is back. A network of unknown state counts as online.
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) =>
    setFocused(state === "active"),
  );
  return () => subscription.remove();
});
onlineManager.setEventListener((setOnline) => {
  const subscription = addNetworkStateListener((state) => setOnline(state.isConnected !== false));
  return () => subscription.remove();
});
