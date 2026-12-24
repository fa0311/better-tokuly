import { create, identity } from "@tokuly/api";
import type { ClientSource } from "../query";

export const settingsKey = ["identity", "settings"] as const;

/** The account's privacy and appearance settings. */
export const settingsQuery = (client: ClientSource<typeof identity.AccountService>) => ({
  queryKey: settingsKey,
  queryFn: async () => (await client().getSettings({})).settings ?? create(identity.SettingsSchema),
  staleTime: 5 * 60_000,
});
