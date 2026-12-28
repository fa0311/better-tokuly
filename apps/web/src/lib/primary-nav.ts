import { type PrimaryId, primaryOf } from "@tokuly/core/navigation";

/**
 * What the rail lights: a primary item of `@tokuly/core/navigation`, or one of the pages only the
 * rail has an item for. On a phone those three are the hub's.
 */
export type PrimaryNav = PrimaryId | "search" | "notifications" | "deck";

const RAIL_ONLY = ["search", "notifications", "deck"] as const;

/** Whether a page is an item of the rail alone: on a phone, whose bar has none for it, it leads back. */
export const isRailOnly = (pathname: string): boolean =>
  RAIL_ONLY.some((id) => pathname === `/${id}` || pathname === `/${id}/`);

/** The item of the rail a pathname belongs to. */
export const primaryNavOf = (pathname: string): PrimaryNav =>
  RAIL_ONLY.find((id) => pathname === `/${id}` || pathname.startsWith(`/${id}/`)) ??
  primaryOf(pathname);
