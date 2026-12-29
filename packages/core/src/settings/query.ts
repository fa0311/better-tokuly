import { create, identity } from "@tokuly/api";
import type { ClientSource } from "../query";
import { birthdateKey } from "../session/birthdate";

export const settingsKey = ["identity", "settings"] as const;

/** The account's privacy and appearance settings. */
export const settingsQuery = (client: ClientSource<typeof identity.AccountService>) => ({
  queryKey: settingsKey,
  queryFn: async () => (await client().getSettings({})).settings ?? create(identity.SettingsSchema),
  staleTime: 5 * 60_000,
});

/** The birth date on record, what waits, and what may still be changed. */
export const birthdateQuery = (client: ClientSource<typeof identity.AccountService>) => ({
  queryKey: birthdateKey,
  queryFn: async () =>
    (await client().getBirthdate({})).state ?? create(identity.BirthdateStateSchema),
});
