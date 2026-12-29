import {
  HUB_ENTRIES,
  type HubEntry,
  type HubSectionId,
  hubSections as hubSectionsOf,
  type IconName,
} from "@tokuly/core/navigation";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { NAV_ICONS } from "#/components/nav-icon";
import { namespacesOf } from "#/lib/i18n";

/**
 * The hub (`/me`), drawn from the shared
 * navigation (`@tokuly/core/navigation`): its entries, sections, names, icons and tints are the
 * same in both apps, and a new area joins an entry as a sub-page there rather than adding a tile
 * here. What a feature still adds to the hub page is a card in place of its entry's tile
 * (`hub-card.tsx`, `#/seams/hub-cards`); its count is its `badges.ts`.
 */
export interface HubTile {
  id: string;
  to: string;
  /** The key of the name, with its namespace: `"common:nav.wallet"`. */
  label: string;
  iconName: IconName;
  icon: (typeof NAV_ICONS)[IconName];
  /** Background of the icon bubble. */
  tint: string;
  /** Key of the unread counter to show (`#/stores/badges`). */
  badge?: string;
}

function tileOf(entry: HubEntry): HubTile {
  return {
    id: entry.id,
    to: entry.path,
    label: entry.label,
    iconName: entry.icon,
    icon: NAV_ICONS[entry.icon],
    tint: TINT_CLASS[entry.tint],
    badge: entry.badge,
  };
}

/** The hub's entries, by section, in order. */
export function hubSections(): { id: HubSectionId; tiles: HubTile[] }[] {
  return hubSectionsOf().map((section) => ({
    id: section.id,
    tiles: section.entries.map(tileOf),
  }));
}

/** What `useTranslation` loads before the names show. */
export const HUB_NAMESPACES = namespacesOf(HUB_ENTRIES.map((entry) => entry.label));
