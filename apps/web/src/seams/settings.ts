import type { LinkProps } from "@tanstack/react-router";
import { SETTINGS_GROUPS, type SettingsGroup, type SettingsGroupId } from "@tokuly/core/navigation";
import type { ComponentType } from "react";
import { namespacesOf } from "#/lib/i18n";

/**
 * Settings rows: the pages of the settings, each in one of the groups of
 * `SETTINGS_GROUPS` (`@tokuly/core/navigation`). `/settings` lists the groups;
 * a group's page (`/settings/group/<id>`) lists its rows, and a group of one
 * row opens that row's page directly.
 *
 * A feature with a settings page of its own default-exports a row from
 * `src/features/<area>/settings-section.ts`:
 *
 *   export default {
 *     id: "comments",
 *     group: "privacy",
 *     order: 45,
 *     to: "/settings/comments",
 *     icon: MessageSquareText,
 *     tint: "bg-sky text-[#17122b]",
 *     title: "comments:settingsRow.title",
 *     hint: "comments:settingsRow.hint",
 *   } satisfies SettingsSection;
 *
 * Give the page itself a route under `/settings/…` when it should open next
 * to the list on wide screens.
 */
export interface SettingsSection {
  id: string;
  /** The group the row is listed in. */
  group: SettingsGroupId;
  /** Position in its group, ascending: profile 10, account 20, security 30, privacy 40, appearance 60, deck 65, connections 80, data 90. */
  order: number;
  to: NonNullable<LinkProps["to"]>;
  icon: ComponentType<{ className?: string }>;
  /** Background and text colour of the icon bubble. */
  tint: string;
  title: string;
  /** One line under the title: what is inside. */
  hint: string;
  /** A hook returning a short note when the section wants attention (shown instead of the hint, with a dot). */
  useAttention?(): string | undefined;
  /** A hook returning whether the row is left out right now (a setting for wide screens, on a phone). */
  useHidden?(): boolean;
}

const modules = import.meta.glob<{ default: SettingsSection | SettingsSection[] }>(
  "../features/*/settings-section.ts",
  { eager: true },
);

/** Every settings row, in display order. */
export const SETTINGS_SECTIONS: SettingsSection[] = Object.values(modules)
  .flatMap((module) => module.default)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

/** What `useTranslation` loads before the rows' titles show. */
export const SETTINGS_NAMESPACES = namespacesOf(
  SETTINGS_SECTIONS.flatMap((section) => [section.title, section.hint]),
);

/** The rows of a group, in order. */
export function rowsOf(group: SettingsGroupId): SettingsSection[] {
  return SETTINGS_SECTIONS.filter((section) => section.group === group);
}

/** The group a row belongs to. */
export function groupOfRow(row: SettingsSection): SettingsGroup | undefined {
  return SETTINGS_GROUPS.find((group) => group.id === row.group);
}

/** The settings row whose page `pathname` shows (the longest path that holds it). */
export function rowAt(pathname: string): SettingsSection | undefined {
  let best: SettingsSection | undefined;
  for (const section of SETTINGS_SECTIONS) {
    const to = String(section.to);
    if (
      (pathname === to || pathname.startsWith(`${to}/`)) &&
      to.length > String(best?.to ?? "").length
    )
      best = section;
  }
  return best;
}

/** Where a group's row on the first screen leads: its page, or the one page of a group of one. */
export function groupPath(group: SettingsGroupId): string {
  const rows = rowsOf(group);
  return rows.length === 1 ? String(rows[0]!.to) : `/settings/group/${group}`;
}
