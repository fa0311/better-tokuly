import type { LinkProps } from "@tanstack/react-router";
import type { ComponentType } from "react";
import { namespacesOf } from "#/lib/i18n";

/**
 * Staff console sections: the entries of the console's navigation (`/admin`)
 * and of its dashboard.
 *
 * A feature with a review page inside the console (a route `admin.<area>.tsx`)
 * default-exports its entry from `src/features/<area>/admin-section.ts`:
 *
 *   export default {
 *     id: "emoji",
 *     order: 110,
 *     to: "/admin/emoji",
 *     icon: SmilePlus,
 *     needs: "moderator",
 *     label: "admin:nav.emoji",
 *   } satisfies AdminSection;
 */
export interface AdminSection {
  id: string;
  /** Position in the navigation, ascending. The console's own sections use 0–60; domains follow from 70. */
  order: number;
  to: NonNullable<LinkProps["to"]>;
  icon: ComponentType<{ className?: string }>;
  /** The access the section's API asks for: who sees the entry, and who the page opens for (`ConsoleLayout`). */
  needs: "staff" | "moderator" | "admin";
  /** The key of the entry's name, with its namespace: `"admin:nav.emoji"`. */
  label: string;
}

const modules = import.meta.glob<{ default: AdminSection | AdminSection[] }>(
  "../features/*/admin-section.ts",
  { eager: true },
);

/** Every console section, in display order. */
export const ADMIN_SECTIONS: AdminSection[] = Object.values(modules)
  .flatMap((module) => module.default)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

/** What `useTranslation` loads before the entries' names show. */
export const ADMIN_NAMESPACES = namespacesOf(ADMIN_SECTIONS.map((section) => section.label));

/** The section the page at `pathname` belongs to: its own page, or one below it. */
export function openSection(pathname: string): AdminSection | undefined {
  const path = pathname.replace(/\/$/, "");
  return ADMIN_SECTIONS.find((section) =>
    section.to === "/admin" ? path === "/admin" : `${path}/`.startsWith(`${section.to}/`),
  );
}
