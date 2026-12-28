import type { geo } from "@tokuly/api";
import { alertsAskingMe } from "./alerts";
import { runningShares } from "./shares";

/**
 * The parts of one's own sheet on the map, the one place for how one is seen: whether the position
 * is shared and who looked, ghost mode, arrival alerts (one of which may wait for an answer: its tab
 * is in view on a phone), trips and links. The label of each is `map:me.parts.<part>`.
 */
export const ME_PARTS = ["sharing", "ghost", "safety", "trips", "shares"] as const;
export type MePart = (typeof ME_PARTS)[number];

export const isMePart = (id: string): id is MePart => (ME_PARTS as readonly string[]).includes(id);

/** The line under the sheet's title at each part: a key of `map:`. */
export const ME_SUBTITLES = {
  sharing: "me.subtitle",
  ghost: "ghost.subtitle",
  safety: "safety.subtitle",
  trips: "trips.subtitle",
  shares: "shares.subtitle",
} as const satisfies Record<MePart, string>;

/** How many run, or wait for the viewer, in the parts that have such things. */
export function meCounts(
  now: number,
  read: {
    trips?: readonly geo.Trip[];
    shares?: readonly geo.LiveShare[];
    alerts?: geo.ListPlaceAlertsResponse;
  },
): Partial<Record<MePart, number>> {
  return {
    trips: read.trips?.length ?? 0,
    shares: runningShares(read.shares, now).length,
    safety: alertsAskingMe(read.alerts),
  };
}
