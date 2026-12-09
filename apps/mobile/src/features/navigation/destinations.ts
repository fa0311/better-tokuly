import { webScreenHref } from "#/features/web/web-href";

/**
 * Where the app opens a destination of `@tokuly/core/navigation`, given by the web's path: its own
 * screen when it has one, otherwise that page of the web, signed in (`/web?path=…`).
 *
 * The tabs sit at their own paths ("/chats" for the web's "/chat"; みる opens on its tab, the
 * shorts feed). `__tests__/destinations.test.ts` checks every native path against the route files.
 */
const TABS: Readonly<Record<string, string>> = {
  "/map": "/map",
  "/chat": "/chats",
  "/notes": "/notes",
  "/shorts": "/shorts",
  "/me": "/me",
};

/** The web's paths the app has a screen for at the same path. */
export const NATIVE_PATHS: ReadonlySet<string> = new Set([
  "/notifications",
  "/footprints",
  "/history",
  "/places",
  "/notes/lists",
  "/notes/channels",
  "/notes/clips",
  "/notes/drafts",
  "/watch",
  "/watch/channels",
  "/watch/history",
  "/live",
  "/news",
  "/friends",
  "/plans",
  "/moments",
  "/communities",
  "/spaces",
  "/quest",
  "/quest/ranking",
  "/quest/badges",
  "/quest/streaks",
  "/ask",
  "/school",
  "/school/rooms",
  "/school/study",
  "/school/timetable",
  "/studio",
  "/stamps",
  "/emoji",
  "/wallet",
  "/settings",
  "/search",
]);

/** The tab a path stands for, if it is one. */
export function tabOf(path: string): string | undefined {
  return TABS[path];
}

/** What to push for the web's `path`. */
export function hrefOf(path: string): string {
  return TABS[path] ?? (NATIVE_PATHS.has(path) ? path : webScreenHref(path));
}

/** Whether the app shows `path` in a screen of its own. */
export function isNative(path: string): boolean {
  return path in TABS || NATIVE_PATHS.has(path);
}
