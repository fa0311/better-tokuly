import { MutationCache, QueryClient } from "@tanstack/react-query";
import { retryDelay, shouldRetry, shouldRetryMutation } from "@tokuly/core/query";
import { noticeRefusal } from "#/stores/guest-prompt";

export function createQueryClient(): QueryClient {
  return new QueryClient({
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
