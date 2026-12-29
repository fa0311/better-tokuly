import type { geo } from "@tokuly/api";
import { type ClientSource, nextCursor } from "../query";
import { placeKeys as keys } from "./keys";

type Position = { lat: number; lng: number };
type Places = ClientSource<typeof geo.PlaceService>;

/**
 * Query options of what the place screens read on every app. Everything is
 * the caller's view: their own places, and what of others' the server lets
 * them see. Each app adds `enabled` and its hooks around them.
 */
export const placeQueries = {
  mine: (client: Places) => ({
    queryKey: keys.mine,
    queryFn: () => client().listMyPlaces({}),
  }),
  /** Frequent stays that are not a place yet. */
  suggestions: (client: Places) => ({
    queryKey: keys.suggestions,
    queryFn: () => client().listPlaceSuggestions({}),
  }),
  /** お気に入り. */
  favorites: (client: Places) => ({
    queryKey: keys.favorites,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listFavoritePlaces({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),
  /** What a spot is called, in the reader's language; nothing is asked while there is no spot. */
  spotName: (client: Places, position: Position | undefined, language: string) => ({
    queryKey: position ? keys.reverse(position, language) : (["geo", "reverse", "none"] as const),
    queryFn: () => client().reverseGeocode({ position, language }),
    enabled: position !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  }),
  /** The places around a spot, nearest first; nothing is asked while there is no spot. */
  around: (client: Places, position: Position | undefined) => ({
    queryKey: keys.search("", position ?? null),
    queryFn: () => client().searchPlaces({ query: "", near: position, limit: 10 }),
    enabled: position !== undefined,
    staleTime: 60_000,
    retry: false,
  }),
  /** A place card; a place the caller may not see is PLACE_NOT_FOUND, so it is not asked twice. */
  place: (client: Places, placeId: string) => ({
    queryKey: keys.place(placeId),
    queryFn: () => client().getPlace({ placeId }),
    retry: false,
  }),
};
