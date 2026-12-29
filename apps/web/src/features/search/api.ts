import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { geo, search } from "@tokuly/api";
import { recentSearches, searchKeys, searchQueries } from "@tokuly/core/search";
import { SEARCH_ANSWERS } from "@tokuly/core/search/answers";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

export const searchClient = () => api().service(search.SearchService);
/** The places around where the map looks (`SearchPlaces`). */
export const placeClient = () => api().service(geo.PlaceService);
export const searchAdminClient = () => api().service(search.SearchAdminService);

// ───────────────────────────── What was searched on purpose ─────────────────────────────

/**
 * Queries the person submitted themselves in this visit (typed, or picked
 * from suggestions, trends or their history). Only those are remembered in
 * their recent searches and count towards trending: a result page opened from
 * a shared link, a reload or the back button is replayed with `skip_history`.
 */
const submitted = new Set<string>();

const intentKey = (query: string) => query.trim().toLowerCase();

export function markSubmitted(query: string): void {
  submitted.add(intentKey(query));
}

export function wasSubmitted(query: string): boolean {
  return submitted.has(intentKey(query));
}

/**
 * Call when the person asks for a search (Enter, a suggestion, a trend, one
 * of their recent searches): it is remembered, and asked afresh even when the
 * same results were shown a moment ago.
 */
export function submitSearch(queryClient: QueryClient, query: string): void {
  markSubmitted(query);
  void queryClient.invalidateQueries({ queryKey: searchKeys.query(query.trim()) });
}

// ───────────────────────────── Trending ─────────────────────────────

/** What many people are searching for right now. */
export function useTrending(limit = 10) {
  return useQuery(searchQueries.trending(searchClient, limit));
}

// ───────────────────────────── Recent searches ─────────────────────────────

/** The person's own recent searches (newest first) and whether their history is paused. */
export function useRecentSearches(enabled = true) {
  return useQuery({ ...searchQueries.recent(searchClient), enabled });
}

/** A search that was just remembered shows up in the history without waiting for the cache to go stale. */
export function refreshRecentSearches(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: searchKeys.recent });
}

/** Forgets one search, forgets them all, pauses or resumes the history (`recentSearches`), and says it. */
export function useHistoryActions() {
  const queryClient = useQueryClient();
  const recent = () => recentSearches(queryClient, searchClient());
  const onError = (error: unknown) => void toast.error(errorMessage(error));
  return {
    forget: useMutation({ mutationFn: (id: string) => recent().forget(id), onError }),
    clear: useMutation({
      mutationFn: () => recent().clear(),
      onSuccess: () => say(SEARCH_ANSWERS, "recent.cleared"),
      onError,
    }),
    setPaused: useMutation({
      mutationFn: (paused: boolean) => recent().setPaused(paused),
      onSuccess: (_, paused) =>
        say(SEARCH_ANSWERS, paused ? "recent.pausedToast" : "recent.resumed"),
      onError,
    }),
  };
}
