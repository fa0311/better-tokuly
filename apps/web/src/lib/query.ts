import { MutationCache, type QueryClient } from "@tanstack/react-query";
import {
  type Ownership,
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

/**
 * Whose a write is that starts now. Another account in use loads the page anew, so what is left to
 * refuse is a page that was signed out and signed in to again, and what waited meanwhile.
 */
function ownerNow(): Ownership {
  const owner = accountNow();
  return {
    // Asked before the session was known: the request itself waits for it.
    maySend: () => owner === undefined || accountNow() === owner,
    // Signing in and out are writes too: their own answer finds another account, or none.
    mayHear: () => {
      const now = accountNow();
      return !owner || !now || now === owner;
    },
  };
}

/** The page's client. Its writes are sent at the press or fail, once, and only as that account. */
export function createQueryClient(): QueryClient {
  return new WriteClient(ownerNow, {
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
