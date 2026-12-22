import type { SettingsGroupId } from "@tokuly/core/navigation";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentType } from "react";
import cards from "#/generated/seams/settings-card";
import rows from "#/generated/seams/settings-rows";

/**
 * Settings: what a feature adds to the settings screen.
 *
 * A row opens something (a screen, the web); a feature default-exports its
 * rows from `src/features/<area>/settings-rows.ts`:
 *
 *   export default [
 *     { id: "accounts", group: "account", order: 10, icon: Users, label: () => i18n.t("settings:sections.accounts.title"),
 *       onPress: () => router.push("/accounts") },
 *   ] satisfies SettingsRow[];
 *
 * A card is a control that lives on the screen itself:
 * `src/features/<area>/settings-card.tsx` default-exports
 *
 *   export default { id: "push", order: 10, Component: PushCard } satisfies SettingsCard;
 */
export interface SettingsRow {
  /** Unique among the rows; the row's test ID is `settings-<id>`. */
  id: string;
  /** The group of `@tokuly/core/navigation` the row is listed in, as on the web. */
  group: SettingsGroupId;
  /** Position in the list, ascending: the account's own settings below 10, accounts 10, the web's settings 20, licences 30. */
  order: number;
  icon: LucideIcon;
  label(): string;
  /** One line under the label: what is inside. */
  hint?(): string;
  /** A hook: what waits behind the row for an answer, said in place of the hint; `undefined` when nothing does. */
  useAttention?(): string | undefined;
  onPress(): void;
}

export interface SettingsCard {
  id: string;
  /** Position under the rows, ascending. */
  order: number;
  Component: ComponentType;
}

const byOrder = (a: { id: string; order: number }, b: { id: string; order: number }) =>
  a.order - b.order || a.id.localeCompare(b.id);

/** Every row, in display order. */
export const SETTINGS_ROWS: SettingsRow[] = rows.flat().sort(byOrder);

/** The rows of one group, in display order. */
export function rowsOf(group: SettingsGroupId): SettingsRow[] {
  return SETTINGS_ROWS.filter((row) => row.group === group);
}

/** Every card, in display order. */
export const SETTINGS_CARDS: SettingsCard[] = [...cards].sort(byOrder);
