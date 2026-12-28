import {
  type Destination,
  HEADER_MENUS,
  HUB_ENTRIES,
  NOTIFICATIONS,
  parentLabel,
  type SectionParent,
  SUB_PAGES,
} from "@tokuly/core/navigation";
import { isWebScreen, webScreenHref } from "#/features/web/web-href";
import { screenFor } from "#/seams/links";

/**
 * Where the app opens a destination of `@tokuly/core/navigation`, given by the web's path: what
 * the links seam says (`screenFor`, the same answer a notification or a shared link gets), so a
 * screen that became native is native from the hub and the section switcher too. A path no
 * feature claims opens on the web, signed in.
 */
export function hrefOf(path: string): string {
  return screenFor(path) ?? webScreenHref(path);
}

/** Whether the app shows `path` in a screen of its own. */
export function isNative(path: string): boolean {
  return !isWebScreen(hrefOf(path));
}

/** The routes of the tab bar (`app/(app)/(pages)/(tabs)`): `openTab` leads to one. */
const TAB_ROUTES: ReadonlySet<string> = new Set(["/map", "/chats", "/notes", "/shorts", "/me"]);

/** Whether an address of the app is a tab's. */
export const isTabRoute = (path: string) => TAB_ROUTES.has(path);

/** The tab a path stands for, if it is one. */
export function tabOf(path: string): string | undefined {
  const href = hrefOf(path).replace(/[?#].*$/, "");
  return TAB_ROUTES.has(href) ? href : undefined;
}

/** Every place the navigation names, a hub entry before the sub-page that shares its path. */
const NAMED: readonly Destination[] = [
  ...HUB_ENTRIES,
  NOTIFICATIONS,
  ...Object.values(SUB_PAGES).flatMap((pages) => pages ?? []),
  ...Object.values(HEADER_MENUS).flatMap((pages) => pages ?? []),
];

/**
 * The name the navigation gives the page a route shows (an i18next key), the web's: a page with a
 * switcher is titled with its section, which stands still while the switcher says which of its
 * pages is open; any other with its own name, the word its hub entry shows. `route` is the route's name
 * (`plans/index`), which is the web's path for every such page; `undefined` for a page that is no
 * destination of the navigation.
 */
export function navLabelOf(route: string): string | undefined {
  const path = pageOf(route);
  const section = sectionOfPage(path);
  if (section) return parentLabel(section);
  return NAMED.find((place) => place.path === path)?.label;
}

/** The web's path of the page a route shows, for every destination of the navigation. */
export const pageOf = (route: string) =>
  `/${route.replace(/(^|\/)index$/, "")}`.replace(/\/$/, "") || "/";

/** The section whose sub-page is exactly `path`. */
export function sectionOfPage(path: string): SectionParent | undefined {
  return (Object.keys(SUB_PAGES) as SectionParent[]).find((parent) =>
    (SUB_PAGES[parent] ?? []).some((page) => page.path === path),
  );
}
