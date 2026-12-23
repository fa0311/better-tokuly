import {
  type SettingId,
  type SettingsGroupId,
  type SettingsPage,
  withSettings,
} from "@tokuly/core/navigation";
import type { ComponentType } from "react";
import cards from "#/generated/seams/settings-card";
import rows from "#/generated/seams/settings-rows";

/**
 * Settings: what a feature adds to the settings screen.
 *
 * A row opens something (a screen, the web). What it is called, its group, its place in the
 * order, its icon and the words the search finds it by are shared with the web
 * (`SETTINGS_PAGES`, `@tokuly/core/navigation`); a feature default-exports how the app opens
 * its rows from `src/features/<area>/settings-rows.ts`:
 *
 *   export default [
 *     { id: "accounts", onPress: () => router.push("/accounts") },
 *   ] satisfies SettingsRow[];
 *
 * A card is a control that lives on the screen itself:
 * `src/features/<area>/settings-card.tsx` default-exports
 *
 *   export default { id: "push", order: 10, Component: PushCard } satisfies SettingsCard;
 */
export interface SettingsRow {
  /** The page of `SETTINGS_PAGES` it opens; the row's test ID is `settings-<id>`. */
  id: SettingId;
  /** Opened from inside another page: found by the search, but no row of the settings screen. */
  unlisted?: boolean;
  /** A hook: what waits behind the row for an answer, said in place of the hint; `undefined` when nothing does. */
  useAttention?(): string | undefined;
  onPress(): void;
}

export type SettingsEntry = SettingsPage & SettingsRow;

export interface SettingsCard {
  id: string;
  /** Position under the rows, ascending. */
  order: number;
  Component: ComponentType;
}

const byOrder = (a: { id: string; order: number }, b: { id: string; order: number }) =>
  a.order - b.order || a.id.localeCompare(b.id);

/** Every page of the settings the app has, in display order. */
export const SETTINGS_ROWS: SettingsEntry[] = withSettings(rows.flat());

/** The rows the settings screen lists of one group, in display order. */
export function rowsOf(group: SettingsGroupId): SettingsEntry[] {
  return SETTINGS_ROWS.filter((row) => row.group === group && !row.unlisted);
}

/** Every card, in display order. */
export const SETTINGS_CARDS: SettingsCard[] = [...cards].sort(byOrder);
