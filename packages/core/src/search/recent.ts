import type { QueryClient } from "@tanstack/query-core";
import type { search } from "@tokuly/api";
import type { ClientSource } from "../query";
import { searchKeys } from "./keys";

type Recent = search.ListRecentSearchesResponse;

/**
 * What a person does with their recent searches: forget one, forget them all, pause the history or go on with it.
 * Each shows at once; a refusal puts the list back and is thrown on. `client` is of whoever does it.
 */
export function recentSearches(
  queryClient: QueryClient,
  client: ReturnType<ClientSource<typeof search.SearchService>>,
) {
  const key = searchKeys.recent;
  const change = async (update: (data: Recent) => Recent, send: () => Promise<unknown>) => {
    await queryClient.cancelQueries({ queryKey: key });
    const before = queryClient.getQueryData<Recent>(key);
    if (before) queryClient.setQueryData<Recent>(key, update(before));
    try {
      await send();
    } catch (error) {
      if (before) queryClient.setQueryData(key, before);
      throw error;
    } finally {
      // What is offered while one types has recent searches too.
      void queryClient.invalidateQueries({ queryKey: searchKeys.suggestions });
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };
  return {
    forget: (id: string) =>
      change(
        (data) => ({ ...data, searches: data.searches.filter((item) => item.id !== id) }),
        () => client.deleteRecentSearch({ id }),
      ),
    clear: () =>
      change(
        (data) => ({ ...data, searches: [] }),
        () => client.clearRecentSearches({}),
      ),
    setPaused: (paused: boolean) =>
      change(
        (data) => ({ ...data, historyPaused: paused }),
        () => client.setHistoryPaused({ paused }),
      ),
  };
}
