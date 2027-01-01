import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { search } from "@tokuly/api";
import {
  idleSuggestions,
  PLACES_NEARBY,
  searchKeys,
  suggestedHits,
  typedSuggestions,
} from "@tokuly/core/search";
import { useDebounce } from "use-debounce";
import { useTranslation } from "#/lib/use-translation";
import { COMMAND_NAMESPACES, PALETTE_COMMANDS } from "#/seams/commands";
import { placeClient, searchClient, useRecentSearches, useTrending } from "./api";
import { useInApp } from "./in-app";
import type { Near } from "./palette";
import { commandSuggestions, type SuggestionSection } from "./suggestions";

/** How long typing has to pause before the API is asked (the contract suggests ~150 ms). */
const TYPEAHEAD_DELAY_MS = 150;

/**
 * Suggestions for a search field, in sections: areas and settings, found here as each letter is
 * typed, and what the server finds while there is text; recent searches and trends before. A
 * response to superseded input is never shown: each input has its own cache entry and the request
 * for the old one is cancelled.
 */
export function useSuggestions(
  text: string,
  options: {
    kind?: search.SearchKind;
    /** Offer recent searches and trends while the field is empty. */
    idle?: boolean;
    enabled?: boolean;
    /** On the map: where it looks, whose places are found too. */
    near?: Near;
    /** Offer the commands of the quick search as well. */
    commands?: boolean;
  } = {},
): { sections: SuggestionSection[]; loading: boolean } {
  const {
    kind = search.SearchKind.UNSPECIFIED,
    idle = true,
    enabled = true,
    near,
    commands = false,
  } = options;
  const typed = text.trim();
  const [debounced] = useDebounce(typed, TYPEAHEAD_DELAY_MS);
  const { t: commandText } = useTranslation(COMMAND_NAMESPACES, { useSuspense: false });
  const app = useInApp(enabled ? typed : "");
  const asking = enabled && debounced.length > 0;
  const suggest = useQuery({
    queryKey: searchKeys.suggest(debounced, kind),
    queryFn: ({ signal }) =>
      searchClient().suggest({ query: debounced, kind, hitLimit: suggestedHits(kind) }, { signal }),
    enabled: asking,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const nearby = useQuery({
    queryKey: searchKeys.nearby(debounced, near?.lat ?? 0, near?.lng ?? 0),
    queryFn: ({ signal }) =>
      placeClient().searchPlaces({ query: debounced, near, limit: PLACES_NEARBY }, { signal }),
    enabled: asking && near !== undefined,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const wantsIdle = enabled && idle && typed.length === 0;
  const recent = useRecentSearches(wantsIdle);
  const trending = useTrending();

  const sections = (): SuggestionSection[] => {
    if (typed) {
      const [first, ...rest] = typedSuggestions({
        text: typed,
        app,
        response: suggest.data,
        kind,
        nearby: near && (nearby.isPending ? "pending" : (nearby.data?.results ?? [])),
      });
      return [
        ...(first ? [first] : []),
        ...(commands ? commandSuggestions(typed, PALETTE_COMMANDS, (key) => commandText(key)) : []),
        ...rest,
      ];
    }
    if (!wantsIdle) return [];
    const before = idleSuggestions(recent.data?.searches ?? [], trending.data?.queries ?? []);
    return [before.recent, before.trending];
  };
  return {
    sections: sections(),
    /** The typeahead has not answered for the current text yet. */
    loading: typed.length > 0 && (typed !== debounced || suggest.isFetching || nearby.isFetching),
  };
}
