import { MutationCache, type QueryClient } from "@tanstack/react-query";
import {
  pageOwner,
  retryDelay,
  shouldRetry,
  shouldRetryMutation,
  WriteClient,
} from "@tokuly/core/query";
import { noticeRefusal } from "#/stores/guest-prompt";
import { useSessionStore } from "#/stores/session";

/** Whose the page is: an account, nobody (`null`), or not known yet (`undefined`). */
function accountNow(): string | null | undefined {
  const { state } = useSessionStore.getState();
  if (state.status === "signedIn") return state.me.user?.id;
  return state.status === "signedOut" ? null : undefined;
}

/** The page's client. Its writes are sent at the press or fail, once, and only as that account. */
export function createQueryClient(): QueryClient {
  return new WriteClient(() => pageOwner(accountNow), {
    // Someone without an account pressed something that takes one: the one sign-up prompt.
    mutationCache: new MutationCache({ onError: noticeRefusal }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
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
