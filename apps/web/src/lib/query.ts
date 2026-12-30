import { MutationCache, type QueryClient, type QueryKey } from "@tanstack/react-query";
import {
  pageOwner,
  retryDelay,
  shouldRetry,
  shouldRetryMutation,
  WriteClient,
} from "@tokuly/core/query";
import { isOnline } from "#/lib/online";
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
        // Without a network a read fails at once, and the screen says so (`LoadFailed`) or keeps what it
        // has, as in a page opened offline and in the app. The library's own way is to pause it, which no
        // screen can tell from a slow answer: its loading state stood for as long as the network was away.
        networkMode: "always",
        retry: (failures, error) => isOnline() && shouldRetry(failures, error),
        retryDelay,
        // What is on screen is read again by itself once the network is back.
        refetchOnReconnect: true,
      },
      // A change is sent once, unless the server refused it before doing anything.
      mutations: { retry: shouldRetryMutation, retryDelay },
    },
  });
}

/**
 * What the server's queries answered, and when. TanStack Query's own `dehydrate` also carries errors
 * and reads under way, which no page here has, and would be 4 kB more in every page.
 */
export type Answers = [key: QueryKey, data: unknown, updatedAt: number][];

export const answersOf = (client: QueryClient): Answers =>
  client
    .getQueryCache()
    .getAll()
    .filter(({ state }) => state.status === "success")
    .map(({ queryKey, state }) => [queryKey, state.data, state.dataUpdatedAt]);

export function takeAnswers(client: QueryClient, answers: Answers): void {
  for (const [key, data, updatedAt] of answers) client.setQueryData(key, data, { updatedAt });
}
