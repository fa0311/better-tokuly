import {
  focusManager,
  onlineManager,
  QueryCache,
  type QueryClient,
  type QueryClientConfig,
} from "@tanstack/react-query";
import { Code, ConnectError, notThere } from "@tokuly/api";
import { retryDelay, shouldRetry, shouldRetryMutation, WriteClient } from "@tokuly/core/query";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from "expo-network";
import { AppState } from "react-native";
import { toast } from "#/components/toast";
import { ownerOf } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import i18n from "#/lib/i18n";

/**
 * The longest a read may take, all of it: a query may make several calls, each with a limit of its
 * own (`ANSWER_LIMIT_MS`).
 */
const READ_LIMIT_MS = 30_000;

/** The read had its time. It reads as a request that got no answer (`errorMessage`). */
class ReadTooLong extends TypeError {}

/**
 * The read, or a call it made, had its time: the person has waited that long and is told, not asked to wait
 * as long again. A read of one call has both limits end in the same moment, and either may be first.
 */
const hadItsTime = (error: unknown): boolean =>
  error instanceof ReadTooLong ||
  (error instanceof ConnectError && error.code === Code.DeadlineExceeded);

function within<Args extends unknown[], T>(
  ms: number,
  read: (...args: Args) => T | Promise<T>,
): (...args: Args) => Promise<T> {
  return async (...args) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tooLong = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new ReadTooLong("Network request failed")), ms);
    });
    try {
      return await Promise.race([read(...args), tooLong]);
    } finally {
      clearTimeout(timer);
    }
  };
}

/** `WriteClient`, whose every read ends: answered, refused, or given up after `READ_LIMIT_MS`. */
class AccountClient extends WriteClient {
  // biome-ignore lint/suspicious/noExplicitAny: the signature of the method it overrides.
  override defaultQueryOptions(options: any): any {
    if (options._defaulted) return options;
    const asked = super.defaultQueryOptions(options);
    return typeof asked.queryFn === "function"
      ? { ...asked, queryFn: within(READ_LIMIT_MS, asked.queryFn) }
      : asked;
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
    // A read that fails with nothing to show is the screen's to say (`LoadFailed`). One that
    // fails over what is already on screen leaves it there, and says so here, quietly and once
    // (one toast, however many lists were read again). A next page that failed is `LoadMore`'s.
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.state.data === undefined || query.getObserversCount() === 0) return;
        if (query.state.fetchMeta?.fetchMore) return;
        // What is gone since (an invite link that was ended) is no failure: its place says so (`NotRead`).
        if (notThere(error)) return;
        // Without a network every screen says so already (`OfflineLine`).
        if (!onlineManager.isOnline()) return;
        toast(i18n.t("common:state.rereadFailed"), { id: "reread-failed" });
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        // Without a network a read fails at once, and the screen says so (`LoadFailed`) or keeps
        // what it has. The library's own way is to pause it, which no screen can tell from a slow
        // answer: it showed its loading state for as long as the network was away.
        networkMode: "always",
        retry: (failures, error) =>
          onlineManager.isOnline() && !hadItsTime(error) && shouldRetry(failures, error),
        retryDelay,
        // What is on screen is read again by itself once the network is back.
        refetchOnReconnect: true,
      },
      // A change is sent once, unless the server refused it before doing anything.
      mutations: { retry: shouldRetryMutation, retryDelay },
    },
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
