import { errorReason, type social } from "@tokuly/api";
import { type ClaimProblem, claimProblem, type OwnPosition } from "../map";

/**
 * How a search for people nearby ended: its time ran out (or another device of the person searches
 * now), they are not findable by their own settings, the server could not confirm where they are,
 * or it broke.
 */
export type NearbyEnd =
  | { kind: "over" }
  | { kind: "turnedOff" }
  | { kind: "unverified"; problem: ClaimProblem }
  | { kind: "failed"; error: unknown };

type Nearby = {
  discoverNearby(
    request: { location: { lat: number; lng: number }; accuracyMeters: number },
    options: { signal: AbortSignal },
  ): AsyncIterable<Pick<social.DiscoverNearbyResponse, "users">>;
};

/**
 * Where a search counts as the same one: a new search starts only when this changes. Rounded, so
 * that the jitter of a phone lying still does not restart it.
 */
export function nearbySpot(own: OwnPosition | null): string | null {
  if (!own) return null;
  return [
    Math.round(own.lat * 2000),
    Math.round(own.lng * 2000),
    Math.round(own.accuracyMeters / 25),
  ].join(",");
}

/**
 * Sees, and is seen by, the people within about 50 m who search too, until `signal` stops it.
 * `onUsers` gets everyone there whenever that changes. `own` is a fix the server has. Answers how
 * it ended, `null` when it was `signal`.
 */
export async function searchNearby(
  client: Nearby,
  own: OwnPosition,
  signal: AbortSignal,
  onUsers: (users: social.NearbyUser[]) => void,
): Promise<NearbyEnd | null> {
  try {
    const stream = client.discoverNearby(
      { location: { lat: own.lat, lng: own.lng }, accuracyMeters: own.accuracyMeters },
      { signal },
    );
    for await (const { users } of stream) if (!signal.aborted) onUsers(users);
    return signal.aborted ? null : { kind: "over" };
  } catch (error) {
    if (signal.aborted) return null;
    const reason = errorReason(error);
    if (reason === "NEARBY_DISCOVERY_DISABLED") return { kind: "turnedOff" };
    const problem = claimProblem(reason);
    return problem ? { kind: "unverified", problem } : { kind: "failed", error };
  }
}
