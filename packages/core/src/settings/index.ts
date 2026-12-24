import { equals } from "@bufbuild/protobuf";
import { Code, ConnectError, identity, type MessageInitShape } from "@tokuly/api";

export {
  autoplays,
  distanceUnitOf,
  MAP_STYLES,
  mapStyleOf,
  vibrates,
} from "./preferences";
export { settingsKey, settingsQuery } from "./query";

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

/**
 * What the server answered to the save of `change`, once it is sure that the
 * change is in it. A server older than this client takes a request it does
 * not understand for one that changes nothing and answers with success: that
 * is an error here, or a privacy setting would look saved and not be.
 */
export function savedSettings<G extends SettingsGroup>(
  response: identity.UpdateSettingsResponse,
  group: G,
  change: SettingsChange<G>,
): identity.Settings {
  const { settings } = response;
  if (settings && holds(settings, group, change)) return settings;
  throw new ConnectError("the server did not keep the settings it was sent", Code.Unimplemented, {
    "x-tokuly-error": "SETTINGS_INVALID",
  });
}

/** Making `change` to `settings` would change nothing. */
function holds<G extends SettingsGroup>(
  settings: identity.Settings,
  group: G,
  change: SettingsChange<G>,
): boolean {
  const { privacy, appearance } = withSettingsChange(settings, group, change);
  if (group === "privacy")
    return (
      !!settings.privacy &&
      !!privacy &&
      equals(identity.PrivacySettingsSchema, settings.privacy, privacy)
    );
  return (
    !!settings.appearance &&
    !!appearance &&
    equals(identity.AppearanceSettingsSchema, settings.appearance, appearance)
  );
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

  /** Lays `change` over the settings on screen, `shown`. */
  add<G extends SettingsGroup>(
    shown: identity.Settings,
    group: G,
    change: SettingsChange<G>,
  ): Layer {
    if (this.layers.length === 0) this.known = shown;
    const layer: Layer = (settings) => withSettingsChange(settings, group, change);
    this.layers.push(layer);
    return layer;
  }

  /** The server took the change and has `settings` now. */
  saved(layer: Layer, settings: identity.Settings): void {
    this.known = settings;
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
