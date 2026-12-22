import { geo } from "@tokuly/api";

/** What `liftSharingDefault` needs of the location service. */
export interface GhostClient {
  getGhostSettings(request: object): Promise<geo.GetGhostSettingsResponse>;
  setGhostMode(request: { userIds: string[]; mode: geo.GhostMode }): Promise<unknown>;
}

/**
 * Turning location sharing on is the person's consent to friends seeing them. A minor's account
 * starts with friends seeing nothing (`everyoneByDefault`, a ghost rule the server stored by the
 * age, not one they chose): the consent turns it into precise for everyone. Anything they chose
 * themselves is left alone. True when the default was lifted.
 */
export async function liftSharingDefault(client: GhostClient): Promise<boolean> {
  const settings = await client.getGhostSettings({});
  if (!settings.everyoneByDefault) return false;
  await client.setGhostMode({ userIds: [], mode: geo.GhostMode.PRECISE });
  return true;
}
