import type { identity, MessageInitShape } from "@tokuly/api";

export {
  DELETION_POINTS,
  DELETION_SAID,
  type Deletion,
  type DeletionWord,
  deletionDaysLeft,
  namesAccount,
} from "./deletion";
export {
  autoplays,
  distanceUnitOf,
  LIVELINESS_MOST,
  livelinessFactor,
  livelinessOf,
  MAP_STYLES,
  mapStyleOf,
  vibrates,
} from "./preferences";
export { type ProfileValues, profileChanges } from "./profile";
export { birthdateQuery, settingsKey, settingsQuery } from "./query";
export { SIGN_OUT } from "./sign-out";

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

type Layer = (settings: identity.Settings) => identity.Settings;

/**
 * One account's changes on their way to the server, laid over what the server
 * is known to have. A change that is refused is taken out again, and what the
 * screen shows is right at once, also without a connection to read it anew.
 */
export class UnsavedSettings {
  private known: identity.Settings | undefined;
  private layers: Layer[] = [];

  /** Lays `change` over the settings on screen, `shown`: none while they have not been read. */
  add<G extends SettingsGroup>(
    shown: identity.Settings | undefined,
    group: G,
    change: SettingsChange<G>,
  ): Layer {
    if (this.layers.length === 0 || !this.known) this.known = shown;
    const layer: Layer = (settings) => withSettingsChange(settings, group, change);
    this.layers.push(layer);
    return layer;
  }

  /** The server took the change and has `settings` now. */
  saved(layer: Layer, settings: identity.Settings | undefined): void {
    this.known = settings ?? this.known;
    this.refused(layer);
  }

  refused(layer: Layer): void {
    this.layers = this.layers.filter((other) => other !== layer);
  }

  /** What the screen shows: what the server has, with the changes still on their way. */
  get shown(): identity.Settings | undefined {
    return this.known && this.layers.reduce((settings, layer) => layer(settings), this.known);
  }

  /** No change is on its way. */
  get settled(): boolean {
    return this.layers.length === 0;
  }
}

/** What is said of a picture of one's profile. */
export const PICTURE_SAID = {
  avatar: { changed: "profile.avatar.changed", removed: "profile.avatar.removed" },
  banner: { changed: "profile.banner.changed", removed: "profile.banner.removed" },
} as const;
