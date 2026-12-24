import { PRIMARY_ITEMS, type PrimaryId, type PrimaryItem } from "@tokuly/core/navigation";
import tabs from "#/generated/seams/tabs";
import type { PageWidth } from "#/lib/layout";

/**
 * Tabs: the primary items of `@tokuly/core/navigation`, one tap away at the bottom of every
 * signed-in screen. Their names, icons, order and counters are the navigation's, the same as on
 * the web; a feature only says which route shows one.
 *
 * The feature default-exports it from `src/features/<area>/tabs.tsx` and adds the route file
 * `app/(app)/(pages)/(tabs)/<name>.tsx`:
 *
 *   export default [{ name: "chats", primary: "chat" }] satisfies TabEntry[];
 *
 * An area that is no primary item is a sub-page of one or an entry of the hub (`#/seams/hub`),
 * where its count still reaches the bar through the hub's tab.
 */
export interface TabEntry {
  /** The route's file name under `app/(app)/(pages)/(tabs)/`; the button's test ID is `tab-<name>`. */
  name: string;
  /** The primary item the route shows. */
  primary: PrimaryId;
  /** The screen fills the whole height itself (the map, a feed): no header above it. */
  noHeader?: boolean;
  /** How wide its column gets, as a screen's (`ScreenEntry.width`): `narrow` without one. */
  width?: PageWidth;
  /** A counter of the app's own instead of the item's (`#/seams/badges`). */
  badge?: string;
}

export interface Tab extends TabEntry {
  item: PrimaryItem;
  /** Key of the unread counter to show (`#/seams/badges`). */
  badge?: string;
}

const entries: TabEntry[] = tabs.flat();

/** Every tab, in the order of the primary items. */
export const TABS: Tab[] = PRIMARY_ITEMS.flatMap((item) =>
  entries
    .filter((entry) => entry.primary === item.id)
    .map((entry) => ({ ...entry, item, badge: entry.badge ?? item.badge })),
);
