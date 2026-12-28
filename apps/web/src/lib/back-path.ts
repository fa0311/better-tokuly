import { PRIMARY_ITEMS, SUB_PAGES } from "@tokuly/core/navigation";
import { isRailOnly, type PrimaryNav, primaryNavOf } from "#/lib/primary-nav";

/** The path each primary destination opens at: the root a page below it leads back to. */
const PRIMARY_ROOTS: Record<PrimaryNav, string> = {
  map: "/map",
  chat: "/chat",
  notes: "/notes",
  watch: "/watch",
  search: "/search",
  notifications: "/notifications",
  deck: "/deck",
  me: "/me",
};

/**
 * Pages people reach from the tab bar, and the sub-pages each of those switches between (`/shorts`
 * beside `/watch`): the only ones without a way back.
 */
const TOP_LEVEL = new Set([
  ...PRIMARY_ITEMS.map((item) => PRIMARY_ROOTS[item.id]),
  ...PRIMARY_ITEMS.flatMap((item) => (SUB_PAGES[item.id] ?? []).map((page) => page.path)),
]);

/** Whether a route (its pattern, `/stamps/$packId`) is a top-level destination. */
export function isTopLevel(fullPath: string): boolean {
  return TOP_LEVEL.has(withoutTrailingSlash(fullPath));
}

/**
 * Where "back" goes when a page was opened directly and there is no history
 * to return to: the closest route above this one (`/stamps/$packId` →
 * `/stamps`), else the primary destination the page belongs to (`/shorts` →
 * `/watch`, an unclaimed page → the hub). What only the rail has an item for (`/search`) is the
 * hub's on a phone. `undefined` for a top-level page.
 *
 * `fullPath` is the route's pattern, `params` its values; `isRoute` says
 * whether a pattern is a page of its own.
 */
export function backFallback(
  fullPath: string,
  params: Record<string, string>,
  isRoute: (pattern: string) => boolean,
): string | undefined {
  const pattern = withoutTrailingSlash(fullPath);
  if (TOP_LEVEL.has(pattern)) return undefined;
  if (isRailOnly(pattern)) return PRIMARY_ROOTS.me;
  const segments = pattern.split("/").slice(1);
  while (segments.pop() !== undefined && segments.length > 0) {
    const parent = `/${segments.join("/")}`;
    if (isRoute(parent)) return fill(parent, params);
  }
  return PRIMARY_ROOTS[primaryNavOf(pattern)];
}

function withoutTrailingSlash(path: string): string {
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

/** `/g/$handle` with `{ handle: "a b" }` → `/g/a%20b`. */
function fill(pattern: string, params: Record<string, string>): string {
  return pattern.replace(/\$(\w+)/g, (_, name: string) => encodeURIComponent(params[name] ?? ""));
}
