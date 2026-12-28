import {
  rowsShownTo,
  type SettingId,
  type SettingsGroupId,
  type SettingsPage,
  withSettings,
} from "@tokuly/core/navigation";
import rows from "#/generated/seams/settings-rows";

/**
 * Settings: what a feature adds to the settings.
 *
 * A row opens something (a screen, the web). What it is called, its group, its place in the
 * order, its icon and the words the search finds it by are shared with the web
 * (`SETTINGS_PAGES`, `@tokuly/core/navigation`); a feature default-exports how the app opens
 * its rows from `src/features/<area>/settings-rows.ts`:
 *
 *   export default [
 *     { id: "accounts", onPress: () => router.push("/accounts") },
 *   ] satisfies SettingsRow[];
 */
export interface SettingsRow {
  /** The page of `SETTINGS_PAGES` it opens; the row's test ID is `settings-<id>`. */
  id: SettingId;
  /** Its page is the web's, opened inside the app, signed in. */
  onWeb?: boolean;
  /** A hook: what waits behind the row for an answer, said in place of the hint; `undefined` when nothing does. */
  useAttention?(): string | undefined;
  onPress(): void;
}

export type SettingsEntry = SettingsPage & SettingsRow;

/** Every page of the settings the app has, in display order. */
export const SETTINGS_ROWS: SettingsEntry[] = withSettings(rows.flat());

/** The rows of a group, in display order. */
export function rowsOf(group: SettingsGroupId): SettingsEntry[] {
  return rowsShownTo({}, group, SETTINGS_ROWS);
}

const nothingWaits = () => undefined;

/** What waits in a page of the group for its reader, the first of its pages that says so. */
export function useGroupAttention(group: SettingsGroupId): string | undefined {
  // The rows are fixed when the app is built, so the hooks run in one order.
  return rowsOf(group)
    .map((row) => (row.useAttention ?? nothingWaits)())
    .find(Boolean);
}
