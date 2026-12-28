import { fromDate, type social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { mapKeys } from "./keys";
import type { OwnPosition } from "./reporting";

/**
 * The server takes nearby discovery and bumps only from fixes this good
 * (`tokuly_geo::claims`): an approximate location is not enough.
 */
export const PRECISE_ENOUGH_METERS = 100;

/** Why the server would refuse a claim, as far as the client can tell before asking. */
const CLAIM_PROBLEMS = ["LOCATION_NOT_VERIFIED", "LOCATION_TOO_COARSE", "LOCATION_MOCKED"] as const;
export type ClaimProblem = (typeof CLAIM_PROBLEMS)[number];

/** The refusal reasons nearby discovery and bumps can answer with. */
export function claimProblem(reason: string | undefined): ClaimProblem | null {
  return CLAIM_PROBLEMS.find((problem) => problem === reason) ?? null;
}

const TRIES = 4;
const BETWEEN_TRIES_MS = 1100;

/**
 * Tells the server "I shook here, now" and waits a few seconds for someone nearby to do the same:
 * it is asked again until that window closes. `own` is a fix the server has. Answers the bump, or
 * `undefined` when nobody was there.
 */
export async function askForBump(
  client: { bump(request: object): Promise<Pick<social.BumpResponse, "bumps">> },
  own: OwnPosition,
  intensity: number,
): Promise<social.Bump | undefined> {
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const response = await client.bump({
      location: { lat: own.lat, lng: own.lng },
      accuracyMeters: own.accuracyMeters,
      shakenAt: fromDate(new Date()),
      intensity,
    });
    if (response.bumps[0]) return response.bumps[0];
    await new Promise((resolve) => setTimeout(resolve, BETWEEN_TRIES_MS));
  }
  return undefined;
}

/** The last times the two bumped, for a friend's sheet; `pairCount` of each says how often in all. */
export const bumpsQuery = (
  client: ClientSource<typeof social.InteractionService>,
  userId: string,
) => ({
  queryKey: mapKeys.bumps(userId),
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await client().listBumps({ withUserId: userId, page: { limit: 3 } }, { signal })).bumps,
  staleTime: 60_000,
});
