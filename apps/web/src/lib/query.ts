import { MutationCache, QueryCache, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { ranOutOfTime } from "@tokuly/api";
import { failedOverRows, pageOwner, queryDefaults, WriteClient } from "@tokuly/core/query";
import { toast } from "sonner";
import i18n from "#/lib/i18n";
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
  const defaults = queryDefaults(isOnline);
  return new WriteClient(() => pageOwner(accountNow), {
    // Whoever waited for the newest is told that what they see is from before: one toast, however many lists.
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (ranOutOfTime(error) && failedOverRows(error, query))
          toast.message(i18n.t("common:state.rereadFailed"), { id: "reread-failed" });
      },
    }),
    // Someone without an account pressed something that takes one: the one sign-up prompt.
    mutationCache: new MutationCache({ onError: noticeRefusal }),
    defaultOptions: {
      ...defaults,
      queries: { ...defaults.queries, refetchOnWindowFocus: false },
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
