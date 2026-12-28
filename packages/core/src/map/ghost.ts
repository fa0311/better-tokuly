import { geo, type social, toMillis } from "@tokuly/api";
import { ghostRuleFor } from "./model";

/** Ghost mode's switch, the same in both apps: what there is to choose, for everyone or for one friend. */

/** How one may be seen; `key` is the word's, under `map:ghost.mode`. */
export const GHOST_MODES = [
  { mode: geo.GhostMode.PRECISE, key: "precise", emoji: "📍" },
  { mode: geo.GhostMode.BLURRED, key: "blurred", emoji: "🌫️" },
  { mode: geo.GhostMode.FROZEN, key: "frozen", emoji: "🧊" },
] as const;

export const ghostModeKey = (mode: geo.GhostMode) =>
  GHOST_MODES.find((entry) => entry.mode === mode)?.key ?? "precise";

/** What is said once it is chosen. */
export const GHOST_SAID = {
  precise: "ghost.set.precise",
  blurred: "ghost.set.blurred",
  frozen: "ghost.set.frozen",
} as const;

/** For how long the next change holds, 0 until it is changed again; `key` under `map:ghost.timers`. */
export const GHOST_TIMERS = [
  { seconds: 0, key: "forever" },
  { seconds: 60 * 60, key: "h1" },
  { seconds: 4 * 60 * 60, key: "h4" },
  { seconds: 8 * 60 * 60, key: "h8" },
  { seconds: 24 * 60 * 60, key: "h24" },
] as const;

/** From this many friends on, the list of them has a search field. */
export const GHOST_SEARCH_FROM = 7;

/** The rule for everyone who has none of their own, and until when it holds (0: until changed). */
export function ghostForEveryone(
  settings: geo.GetGhostSettingsResponse | undefined,
  now: number,
): { mode: geo.GhostMode; until: number } {
  const mode = ghostRuleFor(
    settings && ({ ...settings, overrides: {} } as geo.GetGhostSettingsResponse),
    "",
    now,
  );
  return { mode, until: toMillis(settings?.everyone?.until) };
}

export interface GhostRow {
  friend: social.Friend;
  userId: string;
  name: string;
  mode: geo.GhostMode;
  /** Another rule than everyone's. */
  exception: boolean;
  /** Until when their own rule holds; 0 until it is changed. */
  until: number;
}

/** Every friend `search` finds, by name, each with how they see the viewer. */
export function ghostRows(
  friends: readonly social.Friend[],
  settings: geo.GetGhostSettingsResponse | undefined,
  now: number,
  search: string,
  nameOf: (friend: social.Friend) => string,
): GhostRow[] {
  const needle = search.trim().toLowerCase();
  const everyone = ghostForEveryone(settings, now).mode;
  return friends
    .flatMap((friend) => {
      const { user } = friend;
      const name = nameOf(friend);
      if (!user) return [];
      if (![name, user.handle].some((word) => word.toLowerCase().includes(needle))) return [];
      const mode = ghostRuleFor(settings, user.id, now);
      return {
        friend,
        userId: user.id,
        name,
        mode,
        exception: mode !== everyone,
        until: toMillis(settings?.overrides[user.id]?.until),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** When the next timed rule ends, so that the settings are read again then; 0 when none does. */
export function nextGhostEnd(
  settings: geo.GetGhostSettingsResponse | undefined,
  now: number,
): number {
  const ends = [settings?.everyone, ...Object.values(settings?.overrides ?? {})]
    .map((setting) => toMillis(setting?.until))
    .filter((until) => until > now);
  return ends.length ? Math.min(...ends) : 0;
}
