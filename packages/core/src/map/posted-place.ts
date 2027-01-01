import type { QueryClient } from "@tanstack/query-core";
import { type engagement, geo } from "@tokuly/api";
import { postSubject } from "../engagement/subjects";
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
 * Whether the viewer's own live `liveId` (either of its IDs) has a place. What they make from it, its
 * recording or a short from its clip, then goes there and not to where they are now.
 */
export const livePlaceQuery = (
  client: ClientSource<typeof engagement.EngagementService>,
  liveId: string,
) => ({
  queryKey: mapKeys.livePlace(liveId),
  queryFn: async ({ signal }: { signal: AbortSignal }) => {
    const subjects = [postSubject("stream", liveId)];
    const { engagements } = await client().batchGetEngagement({ subjects }, { signal });
    return Boolean(engagements[0]?.whereId);
  },
  staleTime: 0,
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
  "onTheMap.live",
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
  /** It goes where their live was that it is made from, whenever it is posted. */
  ofLive: boolean;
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
  live,
  chosen,
}: {
  /** The setting (`PrivacySettings.share_posts_on_map`); `undefined` while it is read. */
  setting: boolean | undefined;
  /** What `postedPlaceQuery` holds; asked only while the setting is on. */
  place: { data?: geo.PostedPlace; isPending: boolean };
  /** Whether the first fix of `postingFixQuery` is still on its way; never where the app takes none. */
  looking?: boolean;
  /** What `livePlaceQuery` holds, for what is made from a live of theirs. */
  live?: { data?: boolean; isLoading: boolean };
  /** What the person chose, if they did. */
  chosen: boolean | undefined;
}): OnTheMapChoice {
  const offered = setting && (place.isPending || live?.isLoading) ? undefined : setting;
  const ofLive = live?.data === true;
  // Where they are now has no part in where the live was.
  const refused = ofLive ? undefined : postedPlaceRefusal(place.data, looking);
  const startsOff = postedPlaceStartsOff(place.data);
  return {
    onMap: offered === true && (chosen ?? !startsOff) && !refused,
    offered,
    refused,
    ofLive,
    startedOff: chosen === undefined && startsOff,
  };
}

/** The line under the choice's name. `idle`: it is planned for later, when where they are now is not told. */
export const onTheMapHint = (
  { refused, startedOff, ofLive }: Pick<OnTheMapChoice, "refused" | "startedOff" | "ofLive">,
  idle: boolean,
) => {
  if (idle && !ofLive) return "onTheMap.later" as const;
  if (refused) return refused;
  if (startedOff) return "onTheMap.hidden" as const;
  return ofLive ? ("onTheMap.live" as const) : ("onTheMap.hint" as const);
};
