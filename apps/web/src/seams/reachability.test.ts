import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Generator, getConfig } from "@tanstack/router-generator";
import { leads } from "@tokuly/core/actions/samples";
import {
  HEADER_MENUS,
  HUB_ENTRIES,
  MAX_HUB_ENTRIES,
  MAX_PRIMARY_ITEMS,
  MAX_SETTINGS_GROUPS,
  NOTIFICATIONS,
  PRIMARY_ITEMS,
  SETTINGS_GROUPS,
  SUB_PAGES,
} from "@tokuly/core/navigation";
import { describe, expect, it } from "vitest";
import { parseDiscoverSearch } from "#/features/community/discover-search";
import { parseNotesSearch } from "#/features/notes/notes-search";
import { SETTINGS_SECTIONS } from "./settings";

/**
 * Every signed-in page of the web has a way in (`docs/develop/ui.md`, "Navigation"): a primary
 * item, a sub-page of one or of a hub entry, a hub entry, a page of a header menu, a settings
 * row — or it is opened from inside one of those (listed below with the page it is opened
 * from), or from content (a route with a parameter: a note, a person, a pack).
 */

/** The signed-in routes (`/_app/*`), from a route tree generated here by TanStack Router's own generator. */
const ROUTES = await (async () => {
  const root = fileURLToPath(new URL("../..", import.meta.url));
  const cache = join(root, "node_modules/.cache/reachability-test");
  mkdirSync(cache, { recursive: true });
  const tree = join(cache, "routeTree.gen.ts");
  const config = getConfig(
    { routesDirectory: join(root, "src/routes"), generatedRouteTree: tree, disableLogging: true },
    root,
  );
  await new Generator({ config, root }).run();
  const generated = readFileSync(tree, "utf8");
  const block = /export interface FileRoutesById \{([^}]*)\}/.exec(generated)?.[1] ?? "";
  return (
    [...block.matchAll(/^\s*'\/_app\/([^']*)':/gm)]
      // A segment ending in `_` leaves its layout (`friends_/follow-requests`); the address has no `_`.
      .map((match) => `/${match[1]}`.replace(/_(?=\/|$)/g, "").replace(/\/$/, "") || "/")
      .filter((path, index, all) => all.indexOf(path) === index)
  );
})();

/** Pages opened from inside another page, by the page that has the way in. */
const OPENED_FROM: Record<string, string> = {
  "/activity": "/notes",
  "/settings/privacy/blocked": "/settings/privacy",
  "/settings/chat-ai/memory": "/settings/chat-ai",
  // An old address: it moves on to the プロフ帳 part of the profile editor.
  "/settings/profile-book": "/settings/profile",
  "/recap": "/activity",
  "/stories/archive": "/activity",
  "/ask/inbox": "/ask",
  "/ask/sent": "/ask",
  "/ask/polls": "/ask",
  "/ask/flames": "/ask",
  "/ask/prompts": "/ask",
  "/chat/calls": "/chat",
  "/communities/new": "/communities",
  "/developers/apps": "/developers",
  "/developers/bots": "/developers",
  "/developers/tokens": "/developers",
  "/developers/webhooks": "/developers",
  "/emoji/my-deck": "/emoji",
  "/emoji/new-emoji": "/emoji/submissions",
  "/friends/follow-requests": "/settings/follows",
  "/live/clips/new": "/live/$streamId",
  "/live/gifts": "/studio/live",
  "/moments/calendar": "/moments",
  "/moments/camera": "/moments",
  "/moments/year": "/moments/calendar",
  "/vlog/new": "/vlog",
  "/news/interests": "/news",
  "/news/sources": "/news",
  // Where a notification's push lands before it opens what it is about.
  "/notifications/open": "/notifications",
  "/places/new": "/places",
  // Where the system's share sheet lands (the manifest's `share_target`).
  "/share-in": "/pwa",
  "/plans/calendar": "/plans",
  "/plans/free": "/plans",
  "/plans/new": "/plans",
  "/plans/polls/new": "/plans",
  "/quest/admin": "/admin",
  "/quest/showcase": "/quest",
  "/quest/xp": "/quest",
  "/school/assignments": "/school",
  "/school/friends": "/school",
  "/settings/appearance/theme": "/settings/appearance",
  "/settings/security/device": "/settings/security",
  "/settings/security/log": "/settings/security",
  "/shorts/new": "/watch",
  "/shorts/saved": "/shorts",
  "/shorts/studio/analytics": "/shorts/studio",
  "/shorts/tags": "/shorts",
  "/stamps/browse": "/stamps",
  "/stamps/library": "/stamps",
  "/studio/analytics": "/studio/videos",
  "/studio/channels/new": "/studio",
  "/studio/live/moderation": "/studio/live",
  "/studio/live/overlays": "/studio/live",
  "/studio/upload": "/watch",
  "/wallet/buy": "/wallet",
  "/wallet/earnings": "/wallet",
  "/wallet/history": "/wallet",
  "/wallet/limit": "/wallet",
  "/wallet/purchases": "/wallet",
};

/** Settings that open a document anyone can read, signed in or not: no route of the signed-in layout. */
const DOCUMENTS = new Set(["/terms", "/privacy", "/rules"]);

const DECLARED = new Set<string>([
  ...PRIMARY_ITEMS.map((item) => item.path),
  NOTIFICATIONS.path,
  ...HUB_ENTRIES.map((entry) => entry.path),
  ...Object.values(SUB_PAGES).flatMap((pages) => (pages ?? []).map((page) => page.path)),
  ...Object.values(HEADER_MENUS).flatMap((pages) => (pages ?? []).map((page) => page.path)),
  ...SETTINGS_SECTIONS.map((section) => String(section.to)).filter((path) => !DOCUMENTS.has(path)),
  "/settings",
  // The rail's own items on wide screens: the search page of the quick search, and the deck.
  "/search",
  "/deck",
]);

/** The staff console: one way in (a settings row, for staff), its own navigation inside. */
const isStaffConsole = (path: string) => path === "/admin" || path.startsWith("/admin/");

describe("every signed-in page has a way in", () => {
  it("finds the routes", () => {
    expect(ROUTES.length).toBeGreaterThan(100);
  });

  it("leads to every page from a primary item, a sub-page, the hub, the settings or the page it opens from", () => {
    const missing = ROUTES.filter((path) => {
      if (path.includes("$") || DECLARED.has(path) || isStaffConsole(path)) return false;
      const from = OPENED_FROM[path];
      return !(
        from &&
        (DECLARED.has(from) || OPENED_FROM[from] || from.includes("$") || isStaffConsole(from))
      );
    });
    expect(missing).toEqual([]);
  });

  it("declares only pages that exist", () => {
    const routes = new Set(ROUTES);
    const unknown = [...DECLARED, ...Object.keys(OPENED_FROM)].filter((path) => !routes.has(path));
    expect(unknown).toEqual([]);
  });

  it("keeps to the limits", () => {
    expect(PRIMARY_ITEMS.length).toBeLessThanOrEqual(MAX_PRIMARY_ITEMS);
    expect(HUB_ENTRIES.length).toBeLessThanOrEqual(MAX_HUB_ENTRIES);
    expect(SETTINGS_GROUPS.length).toBeLessThanOrEqual(MAX_SETTINGS_GROUPS);
  });

  it("puts every settings group to use", () => {
    for (const group of SETTINGS_GROUPS)
      expect(
        SETTINGS_SECTIONS.some((section) => section.group === group.id),
        group.id,
      ).toBe(true);
  });
});

describe("where the actions of @tokuly/core/actions lead", () => {
  /** The code of each route's file, by its path. */
  const FILES = new Map(
    readdirSync(fileURLToPath(new URL("../routes/_app", import.meta.url)))
      .filter((name) => name.endsWith(".tsx"))
      // An area's layout has the address of its index: the page is the index.
      .sort((a, b) => Number(a.endsWith(".index.tsx")) - Number(b.endsWith(".index.tsx")))
      .map((name) => [
        `/${name.replace(/\.tsx$/, "").replaceAll(".", "/")}`
          .replace(/_(?=\/|$)/g, "")
          .replace(/\/index$/, ""),
        readFileSync(new URL(`../routes/_app/${name}`, import.meta.url), "utf8"),
      ]),
  );
  const routeOf = (path: string) => {
    const matches = (route: string) => {
      const [asked, had] = [path.split("/"), route.split("/")];
      return (
        asked.length === had.length &&
        had.every((segment, index) => segment.startsWith("$") || segment === asked[index])
      );
    };
    return FILES.has(path) ? path : ROUTES.find(matches);
  };
  const PARSERS: Record<string, (search: Record<string, unknown>) => object> = {
    "/notes": parseNotesSearch,
    "/communities": parseDiscoverSearch,
  };
  /** Said for the app, or for a screen to come; the address works without them. */
  const HINTS = ["handle", "sos"];

  it.each(
    leads("web").flatMap(({ path, waits, subject, action }) =>
      path && !waits ? [{ name: `${subject}: ${action}`, path }] : [],
    ),
  )("$name has a page that reads what $path says", ({ path }) => {
    const [pathname = "", query] = path.split("?");
    const route = routeOf(pathname);
    expect(route).toBeDefined();
    const page = FILES.get(route ?? "") ?? "";
    // The map, the form of a new plan and that of a new place hand all they are given to
    // `mapSubject`, `planStart` and `placeDraft`, whose tests read the values.
    if (page.includes("mapSubject(search)")) return;
    const said = Object.fromEntries(new URLSearchParams(query));
    // A page that reads its whole address in one function: it knows the tab the address says.
    const parse = PARSERS[route ?? ""];
    if (parse) return expect(parse(said)).toMatchObject(said);
    const read = (key: string) =>
      /(planStart|placeDraft)\(search\)/.test(page) ? `"${key}"` : `search.${key}`;
    for (const key of new URLSearchParams(query).keys())
      if (!HINTS.includes(key)) expect(page).toContain(read(key));
  });
});
