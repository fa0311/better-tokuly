import type { LinkProps } from "@tanstack/react-router";
import {
  rowsShownTo,
  SETTINGS_GROUPS,
  type SettingId,
  type SettingsGroup,
  type SettingsGroupId,
  type SettingsPage,
  type Viewer,
  withSettings,
} from "@tokuly/core/navigation";
import { namespacesOf } from "#/lib/i18n";

/**
 * Settings rows: the pages of the settings, each in one of the groups of
 * `SETTINGS_GROUPS`. What a page is called, its group, its place in the order,
 * its icon and the words the search finds it by are shared with the app
 * (`SETTINGS_PAGES`, `@tokuly/core/navigation`), and so is who has it
 * (`needs`). `/settings` lists the groups; a group's page
 * (`/settings/group/<id>`) lists its rows, and a group of one row opens that
 * row's page directly.
 *
 * A feature with a settings page of its own lists it there and
 * default-exports how the web opens it from
 * `src/features/<area>/settings-section.ts`:
 *
 *   export default { id: "comments", to: "/settings/comments" } satisfies SettingsSection;
 *
 * Give the page itself a route under `/settings/…` when it should open next
 * to the list on wide screens.
 */
export interface SettingsSection {
  id: SettingId;
  to: NonNullable<LinkProps["to"]>;
  /** A hook returning a short note when the section wants attention (shown instead of the hint, with a dot). */
  useAttention?(): string | undefined;
}

export type SettingsRow = SettingsPage & SettingsSection;

const modules = import.meta.glob<{ default: SettingsSection | SettingsSection[] }>(
  "../features/*/settings-section.ts",
  { eager: true },
);

/** Every page of the settings the web has, in display order. */
export const SETTINGS_SECTIONS: SettingsRow[] = withSettings(
  Object.values(modules).flatMap((module) => module.default),
);

const LISTED = SETTINGS_SECTIONS.filter((section) => !section.inside);

/** What `useTranslation` loads before the rows' titles show. */
export const SETTINGS_NAMESPACES = namespacesOf(
  SETTINGS_SECTIONS.flatMap((section) => [section.label, section.hint]),
);

/** The rows of a group `viewer` has, in order. */
export function rowsOf(group: SettingsGroupId, viewer: Viewer): SettingsRow[] {
  return rowsShownTo(viewer, group, LISTED);
}

/** The group a row belongs to. */
export function groupOfRow(row: SettingsRow): SettingsGroup | undefined {
  return SETTINGS_GROUPS.find((group) => group.id === row.group);
}

/** The settings row whose page `pathname` shows (the longest path that holds it). */
export function rowAt(pathname: string): SettingsRow | undefined {
  let best: SettingsRow | undefined;
  for (const section of LISTED) {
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
  const rows = LISTED.filter((section) => section.group === group);
  return rows.length === 1 ? String(rows[0]!.to) : `/settings/group/${group}`;
}

const nothingWaits = () => undefined;

/** What waits in a page of the group for its reader, the first of its pages that says so. */
export function useGroupAttention(group: SettingsGroupId): string | undefined {
  // The rows are fixed when the app is built, so the hooks run in one order.
  return LISTED.filter((section) => section.group === group)
    .map((section) => (section.useAttention ?? nothingWaits)())
    .find(Boolean);
}
