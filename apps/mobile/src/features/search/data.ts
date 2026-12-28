import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { search } from "@tokuly/api";
import { pointOf } from "@tokuly/core/map";
import { nextCursor } from "@tokuly/core/query";
import {
  type Kind,
  type Sort,
  SUGGESTED_HITS,
  searchKeys,
  searchQueries,
  sortValue,
  typedSuggestions,
} from "@tokuly/core/search";
import { SEARCH_ANSWERS } from "@tokuly/core/search/answers";
import { useDebounce } from "use-debounce";
import { toast } from "#/components/toast";
import { placeClient } from "#/features/places/data";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useInApp } from "./in-app";

export const searchClient = () => api().service(search.SearchService);

/** How long typing has to pause before the API is asked (the contract suggests ~150 ms). */
const TYPEAHEAD_DELAY_MS = 150;

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "search" }));

export const useTrending = () => useQuery(searchQueries.trending(searchClient));

export const useRecentSearches = () => useQuery(searchQueries.recent(searchClient));

/** Where the map looks, to about a kilometre: what is around it is found first. */
export interface Near {
  lat: number;
  lng: number;
}

/** A point as the search screen's address carries it (`/search?near=35.66,139.7`). */
export const nearParam = ({ lat, lng }: Near) => `${lat.toFixed(2)},${lng.toFixed(2)}`;

export const nearOf = (param: string | undefined): Near | undefined =>
  pointOf(param ?? "") ?? undefined;

/**
 * The list while typing, in sections: the areas and settings the text names, found here with each
 * letter, and what the server finds (on the map, also the places around where it looks). Each input
 * has its own cache entry and the request for superseded input is cancelled, so an old answer
 * never shows.
 */
export function useTypeahead(text: string, near: Near | undefined) {
  const [debounced] = useDebounce(text.trim(), TYPEAHEAD_DELAY_MS);
  const kind = search.SearchKind.UNSPECIFIED;
  const app = useInApp(text);
  const suggest = useQuery({
    queryKey: searchKeys.suggest(debounced, kind),
    queryFn: ({ signal }) =>
      searchClient().suggest({ query: debounced, kind, hitLimit: SUGGESTED_HITS }, { signal }),
    enabled: debounced.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const nearby = useQuery({
    queryKey: searchKeys.nearby(debounced, near?.lat ?? 0, near?.lng ?? 0),
    queryFn: ({ signal }) =>
      placeClient().searchPlaces({ query: debounced, near, limit: SUGGESTED_HITS }, { signal }),
    enabled: debounced.length > 0 && near !== undefined,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return typedSuggestions({
    text,
    app,
    response: suggest.data,
    nearby: near && (nearby.isPending ? "pending" : (nearby.data?.results ?? [])),
  });
}

/** A query to show the results of. */
export interface Asked {
  query: string;
  /** The order of the results; the best match first when absent. */
  sort?: Sort;
  /** Only what this account posted. */
  owner?: string;
  /**
   * The person asked for it themselves: it is remembered in their recent
   * searches and counts towards trending. One opened from a link is not.
   */
  remember: boolean;
  /**
   * When it was asked (0 for a link). Each asking is sent afresh, so it is
   * remembered even when the same results were shown a moment ago (opened
   * from a link, or asked before).
   */
  at: number;
}

/** Hits asked for in the "all" tab (the API's maximum): enough to show the best of every kind. */
const ALL_LIMIT = 50;
const PAGE_LIMIT = 20;

/** The results of an asked query in one tab (`undefined`: every kind), page by page. */
export function useResults(asked: Asked, kind: Kind | undefined, enabled = true) {
  const queryClient = useQueryClient();
  const { query, sort, owner, remember, at } = asked;
  const tab = kind ?? search.SearchKind.UNSPECIFIED;
  return useInfiniteQuery({
    queryKey: [...searchKeys.results(query, tab, sort, owner), at],
    queryFn: async ({ pageParam, signal }) => {
      const response = await searchClient().search(
        {
          query,
          kind: tab,
          sort: sortValue(sort),
          ownerId: owner ?? "",
          page: { cursor: pageParam, limit: kind === undefined ? ALL_LIMIT : PAGE_LIMIT },
          skipHistory: !remember || pageParam !== "",
        },
        { signal },
      );
      if (remember && pageParam === "")
        void queryClient.invalidateQueries({ queryKey: searchKeys.recent });
      return response;
    },
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: enabled && query.length > 0,
    // Another order of the same query: its tabs and rows stay until the new order is there.
    placeholderData: (shown, before) =>
      before?.queryKey[2] === query &&
      before.queryKey[3] === tab &&
      before.queryKey[5] === (owner ?? "")
        ? shown
        : undefined,
    staleTime: 60_000,
  });
}

type Client = ReturnType<typeof searchClient>;
type RecentData = Awaited<ReturnType<Client["listRecentSearches"]>>;

/**
 * Forget one search, forget all of them, pause or resume the history: each
 * shows at once and is taken back when the server says no. The client is the
 * account's that tapped, taken before anything is awaited — for clearing,
 * before the confirmation is even asked (`clear()` returns what confirms it).
 */
export function useHistoryActions() {
  const queryClient = useQueryClient();
  const patch = async (update: (data: RecentData) => RecentData) => {
    await queryClient.cancelQueries({ queryKey: searchKeys.recent });
    const before = queryClient.getQueryData<RecentData>(searchKeys.recent);
    if (before) queryClient.setQueryData<RecentData>(searchKeys.recent, update(before));
    return { before };
  };
  const rollback = (error: unknown, context: { before?: RecentData } | undefined) => {
    if (context?.before) queryClient.setQueryData(searchKeys.recent, context.before);
    fail(error);
  };
  const settle = () => {
    // Typeahead offers recent searches too.
    void queryClient.invalidateQueries({ queryKey: searchKeys.suggestions });
    return queryClient.invalidateQueries({ queryKey: searchKeys.recent });
  };
  type Input<T> = { client: Client; value: T };
  const forget = useMutation({
    mutationFn: ({ client, value }: Input<string>) => client.deleteRecentSearch({ id: value }),
    onMutate: ({ value }) =>
      patch((data) => ({ ...data, searches: data.searches.filter((item) => item.id !== value) })),
    onError: (error, _input, context) => rollback(error, context),
    onSettled: settle,
  });
  const clear = useMutation({
    mutationFn: ({ client }: Input<null>) => client.clearRecentSearches({}),
    onMutate: () => patch((data) => ({ ...data, searches: [] })),
    onSuccess: () => say(SEARCH_ANSWERS, "recent.cleared"),
    onError: (error, _input, context) => rollback(error, context),
    onSettled: settle,
  });
  const setPaused = useMutation({
    mutationFn: ({ client, value }: Input<boolean>) => client.setHistoryPaused({ paused: value }),
    onMutate: ({ value }) => patch((data) => ({ ...data, historyPaused: value })),
    onSuccess: (_answer, { value: paused }) =>
      say(SEARCH_ANSWERS, paused ? "recent.pausedToast" : "recent.resumed"),
    onError: (error, _input, context) => rollback(error, context),
    onSettled: settle,
  });
  return {
    forget: (id: string) => forget.mutate({ client: searchClient(), value: id }),
    clear: () => {
      const client = searchClient();
      return () => clear.mutate({ client, value: null });
    },
    setPaused: (paused: boolean) => setPaused.mutate({ client: searchClient(), value: paused }),
  };
}
