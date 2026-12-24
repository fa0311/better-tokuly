import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import { mapKeys } from "./keys";

/** What `liftSharingDefault` needs of the location service. */
export interface GhostClient {
  getGhostSettings(request: object): Promise<geo.GetGhostSettingsResponse>;
  setGhostMode(request: {
    userIds: string[];
    mode: geo.GhostMode;
  }): Promise<geo.SetGhostModeResponse>;
}

/**
 * Turning location sharing on is the person's consent to friends seeing them. A minor's account
 * starts with friends seeing nothing (`everyoneByDefault`, a ghost rule the server stored by the
 * age, not one they chose): the consent turns it into precise for everyone. Anything they chose
 * themselves is left alone. What the screens show of it follows at once: nobody is told that friends
 * see nothing while they do. True when the default was lifted.
 */
export async function liftSharingDefault(
  client: GhostClient,
  queryClient: QueryClient,
): Promise<boolean> {
  const settings = await client.getGhostSettings({});
  if (!settings.everyoneByDefault) return false;
  const lifted = await client.setGhostMode({ userIds: [], mode: geo.GhostMode.PRECISE });
  if (lifted.settings) queryClient.setQueryData(mapKeys.ghost, lifted.settings);
  return true;
}
