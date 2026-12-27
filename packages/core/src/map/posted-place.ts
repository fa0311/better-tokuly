import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import type { ClientSource } from "../query";
import { mapKeys } from "./keys";

/**
 * Whether what the viewer posts now goes on the map: the server's answer, from the check that
 * decides it when they post. A position grows old and a new one arrives while a composer is open,
 * so it asks again.
 */
export const postedPlaceQuery = (client: ClientSource<typeof geo.LocationService>) => ({
  queryKey: mapKeys.postedPlace,
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await client().getMyLocation({}, { signal })).postedPlace,
  staleTime: 0,
  refetchInterval: 30_000,
});

/**
 * Where the author is now, sent while a composer is open: the server puts what is posted where its
 * newest position of them is, which may be from the last time a map was open. `report` takes one fix
 * and sends it, by its own rules on whether this device shares at all; the answer above is asked
 * again once it is there.
 */
export const postingFixQuery = (report: () => Promise<unknown>) => ({
  queryKey: mapKeys.postingFix,
  queryFn: async ({ client }: { client: QueryClient }) => {
    // Without a fix the last position stands, as it does for a device that does not share.
    await report().catch(() => undefined);
    await client.invalidateQueries({ queryKey: mapKeys.postedPlace });
    return true;
  },
  staleTime: 0,
  gcTime: 0,
  // They may walk on while they write.
  refetchInterval: 60_000,
});

/**
 * Why it does not, as the key of the words; `undefined` when it does, and while that is not known
 * (no answer, a server that does not say): the server decides all the same. While the first fix is
 * `looking`ed for, what the server has may be from before.
 */
export function postedPlaceRefusal(place: geo.PostedPlace | undefined, looking = false) {
  const { NO_POSITION, MOCKED } = geo.PostedPlace;
  if (place !== NO_POSITION && place !== MOCKED) return undefined;
  if (looking) return "onTheMap.looking" as const;
  return place === MOCKED ? ("onTheMap.mocked" as const) : ("onTheMap.noPosition" as const);
}

/** Every line the choice may carry under its name (the words' keys): it keeps the room of the longest. */
export const ON_THE_MAP_HINTS = [
  "onTheMap.hint",
  "onTheMap.hidden",
  "onTheMap.looking",
  "onTheMap.noPosition",
  "onTheMap.mocked",
  "onTheMap.later",
] as const;

/**
 * Whether the choice starts off: they hide their position from everybody, and so say on each thing
 * that it is to be on the map. Otherwise it starts as the setting is.
 */
export const postedPlaceStartsOff = (place: geo.PostedPlace | undefined) =>
  place === geo.PostedPlace.STARTS_OFF;

/** Whether what is about to be posted carries where its author is, as a composer offers it. */
export interface OnTheMapChoice {
  /** What to send as `on_map`. */
  onMap: boolean;
  /** Whether it is theirs to choose; `undefined` until it is known where the choice starts. */
  offered: boolean | undefined;
  /** Why it would not be on the map now (the words' key): the choice is dimmed and says so. */
  refused: ReturnType<typeof postedPlaceRefusal>;
  /** It is off because they hide their position from everybody, and not by their choice. */
  startedOff: boolean;
}

/**
 * The choice every composer has: it starts where the setting "show on the map
 * what you post" is, but off while they hide their position from everybody:
 * then they turn it on for the thing. With the setting off there is nothing to choose.
 * What the server says would not be on the map now is not offered as if it were.
 */
export function onTheMapChoice({
  setting,
  place,
  looking,
  chosen,
}: {
  /** The setting (`PrivacySettings.share_posts_on_map`); `undefined` while it is read. */
  setting: boolean | undefined;
  /** What `postedPlaceQuery` holds; asked only while the setting is on. */
  place: { data?: geo.PostedPlace; isPending: boolean };
  /** Whether the first fix of `postingFixQuery` is still on its way; never where the app takes none. */
  looking?: boolean;
  /** What the person chose, if they did. */
  chosen: boolean | undefined;
}): OnTheMapChoice {
  const offered = setting && place.isPending ? undefined : setting;
  const refused = postedPlaceRefusal(place.data, looking);
  const startsOff = postedPlaceStartsOff(place.data);
  return {
    onMap: offered === true && (chosen ?? !startsOff) && !refused,
    offered,
    refused,
    startedOff: chosen === undefined && startsOff,
  };
}
