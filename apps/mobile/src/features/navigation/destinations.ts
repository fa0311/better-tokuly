import { webScreenHref } from "#/features/web/web-href";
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
  return !hrefOf(path).startsWith("/web?");
}

/** The routes of the tab bar (`app/(app)/(tabs)`): they sit under every pushed screen. */
const TAB_ROUTES: ReadonlySet<string> = new Set(["/map", "/chats", "/notes", "/shorts", "/me"]);

/** The tab a path stands for, if it is one. */
export function tabOf(path: string): string | undefined {
  const href = hrefOf(path);
  return TAB_ROUTES.has(href) ? href : undefined;
}
