import type { identity, MessageInitShape } from "@tokuly/api";

/**
 * Changing the account's settings: a save names the settings the person
 * changed and no other, and the server leaves the rest as it is stored.
 */

export type SettingsGroup = "privacy" | "appearance";

type Fields<Message> = Partial<Omit<Message, "$typeName" | "$unknown">>;

/** The settings of one group to change; what is left out stays. */
export type SettingsChange<G extends SettingsGroup> = G extends "privacy"
  ? Fields<identity.PrivacyChange>
  : Fields<identity.AppearanceChange>;

/** The request that saves `change`. */
export function settingsRequest<G extends SettingsGroup>(
  group: G,
  change: SettingsChange<G>,
): MessageInitShape<typeof identity.UpdateSettingsRequestSchema> {
  return group === "privacy"
    ? { privacyChange: change as SettingsChange<"privacy"> }
    : { appearanceChange: change as SettingsChange<"appearance"> };
}

function without(colors: Record<string, string>, names: string[]): Record<string, string> {
  return Object.fromEntries(Object.entries(colors).filter(([name]) => !names.includes(name)));
}

/**
 * `settings` as the server will have them once `change` is saved, for the
 * screen meanwhile. A group that is not loaded stays that way.
 */
export function withSettingsChange<G extends SettingsGroup>(
  settings: identity.Settings,
  group: G,
  change: SettingsChange<G>,
): identity.Settings {
  const stored = settings[group];
  if (!stored) return settings;
  const { dropCustomColors = [], ...fields } = change as SettingsChange<"appearance">;
  const named = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
  const next = { ...stored, ...named };
  if ("customColors" in next && next.customColors && dropCustomColors.length > 0)
    next.customColors = {
      ...next.customColors,
      light: without(next.customColors.light, dropCustomColors),
      dark: without(next.customColors.dark, dropCustomColors),
    };
  return { ...settings, [group]: next };
}
