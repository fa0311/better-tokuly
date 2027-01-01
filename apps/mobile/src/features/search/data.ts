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
  PLACES_NEARBY,
  recentSearches,
  type Sort,
  searchKeys,
  searchQueries,
  sortValue,
  suggestedHits,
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
 * never shows. `openKind`: the tab that is open, whose kind alone is found.
 */
export function useTypeahead(text: string, near: Near | undefined, openKind: Kind | undefined) {
  const [debounced] = useDebounce(text.trim(), TYPEAHEAD_DELAY_MS);
  const kind = openKind ?? search.SearchKind.UNSPECIFIED;
  const app = useInApp(text);
  const suggest = useQuery({
    queryKey: searchKeys.suggest(debounced, kind),
    queryFn: ({ signal }) =>
      searchClient().suggest({ query: debounced, kind, hitLimit: suggestedHits(kind) }, { signal }),
    enabled: debounced.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const nearby = useQuery({
    queryKey: searchKeys.nearby(debounced, near?.lat ?? 0, near?.lng ?? 0),
    queryFn: ({ signal }) =>
      placeClient().searchPlaces({ query: debounced, near, limit: PLACES_NEARBY }, { signal }),
    enabled: debounced.length > 0 && near !== undefined,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return typedSuggestions({
    text,
    app,
    response: suggest.data,
    kind,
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

/**
 * The results of an asked query in one tab (`undefined`: every kind), page by page. `open`: it is the tab on
 * the screen, which is the one that is remembered.
 */
export function useResults(
  asked: Asked,
  kind: Kind | undefined,
  { open, enabled = true }: { open: boolean; enabled?: boolean },
) {
  const queryClient = useQueryClient();
  const { query, sort, owner, at } = asked;
  const remember = asked.remember && open;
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

/**
 * Forgets one search, forgets them all, pauses or resumes the history (`recentSearches`), and says it. Each is of
 * the account that tapped, taken before anything is awaited: for clearing, before the confirmation is even asked
 * (`clear()` returns what confirms it).
 */
export function useHistoryActions() {
  const queryClient = useQueryClient();
  const recent = () => recentSearches(queryClient, searchClient());
  const { mutate, mutateAsync } = useMutation({
    mutationFn: ({ change }: { change: () => Promise<void>; said?: () => void }) => change(),
    onSuccess: (_, { said }) => said?.(),
    onError: fail,
  });
  return {
    forget: (id: string) => {
      const { forget } = recent();
      mutate({ change: () => forget(id) });
    },
    clear: () => {
      const { clear } = recent();
      return () =>
        mutateAsync({ change: clear, said: () => say(SEARCH_ANSWERS, "recent.cleared") });
    },
    setPaused: (paused: boolean) => {
      const { setPaused } = recent();
      mutate({
        change: () => setPaused(paused),
        said: () => say(SEARCH_ANSWERS, paused ? "recent.pausedToast" : "recent.resumed"),
      });
    },
  };
}
