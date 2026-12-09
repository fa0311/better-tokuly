import {
  HUB_ENTRIES,
  type HubSectionId,
  hubSections as hubSectionsOf,
  type IconName,
  placesInApp,
  type Tint,
} from "@tokuly/core/navigation";
import { NAV_ICONS, TINT_CLASS } from "#/components/nav-icon";
import { namespacesOf } from "#/lib/i18n";

/**
 * The hub (`/me`) and the places of the app the quick search offers, drawn from the shared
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
  /** Other words people look for it by in the quick search. */
  keywords?: readonly string[];
}

function tileOf(place: {
  id: string;
  path: string;
  label: string;
  icon: IconName;
  tint: Tint;
  badge?: string;
  keywords?: readonly string[];
}): HubTile {
  return {
    id: place.id,
    to: place.path,
    label: place.label,
    iconName: place.icon,
    icon: NAV_ICONS[place.icon],
    tint: TINT_CLASS[place.tint],
    badge: place.badge,
    keywords: place.keywords,
  };
}

/** The hub's entries, by section, in order. */
export function hubSections(): { id: HubSectionId; tiles: HubTile[] }[] {
  return hubSectionsOf().map((section) => ({
    id: section.id,
    tiles: section.entries.map(tileOf),
  }));
}

/** Every place of the app, once each, for the quick search. */
export const PLACES: HubTile[] = placesInApp().map(tileOf);

/** What `useTranslation` loads before the names show. */
export const HUB_NAMESPACES = namespacesOf([
  ...PLACES.map((place) => place.label),
  ...HUB_ENTRIES.map((entry) => entry.label),
]);
