import {
  focusManager,
  onlineManager,
  QueryCache,
  type QueryClient,
  type QueryClientConfig,
} from "@tanstack/react-query";
import { ANSWER_LIMIT_MS, within } from "@tokuly/api";
import { failedOverRows, queryDefaults, WriteClient } from "@tokuly/core/query";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from "expo-network";
import { AppState } from "react-native";
import { toast } from "#/components/toast";
import { ownerOf } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import i18n from "#/lib/i18n";

/**
 * `WriteClient`, whose every read ends, whatever it waits for: answered, refused, or given up after
 * the time one call has (`ANSWER_LIMIT_MS`), or the slow call it makes (`limitMs` of its `meta`).
 */
class AccountClient extends WriteClient {
  // biome-ignore lint/suspicious/noExplicitAny: the signature of the method it overrides.
  override defaultQueryOptions(options: any): any {
    if (options._defaulted) return options;
    const asked = super.defaultQueryOptions(options);
    const { queryFn: read, meta } = asked;
    if (typeof read !== "function") return asked;
    const queryFn: typeof read = (context) =>
      within(meta?.limitMs ?? ANSWER_LIMIT_MS, () => read(context));
    return { ...asked, queryFn };
  }
}

/**
 * A client for whoever is signed in now, and nobody after: its writes are sent at the tap or
 * fail, once, and only as that account (`WriteClient`), and its reads end.
 */
export function accountQueryClient(config?: QueryClientConfig): QueryClient {
  const { generation } = useSessionStore.getState();
  return new AccountClient(() => ownerOf(generation), config);
}

/** One per signed-in account: switching accounts starts with an empty cache. */
export function createQueryClient(): QueryClient {
  return accountQueryClient({
    // Said quietly and once: one toast, however many lists were read again.
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (!failedOverRows(error, query)) return;
        // Without a network every screen says so already (`OfflineLine`).
        if (!onlineManager.isOnline()) return;
        toast(i18n.t("common:state.rereadFailed"), { id: "reread-failed" });
      },
    }),
    defaultOptions: queryDefaults(() => onlineManager.isOnline()),
  });
}

// What a browser tells TanStack Query by itself, the phone tells it here: back in front, what is
// on screen and stale is read again; without a network, queries fail at once, and are read again
// when it is back. A network of unknown state counts as online.
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) =>
    setFocused(state === "active"),
  );
  return () => subscription.remove();
});
onlineManager.setEventListener((setOnline) => {
  let told = false;
  const tell = (state: NetworkState) => {
    told = true;
    setOnline(state.isConnected !== false);
  };
  const subscription = addNetworkStateListener(tell);
  // The listener hears of changes only: an app opened without a network is told nothing until there
  // is one. So the first state is asked for; a change that came meanwhile is newer than the answer.
  getNetworkStateAsync().then(
    (state) => told || tell(state),
    () => {},
  );
  return () => {
    told = true;
    subscription.remove();
  };
});
