import { leads } from "@tokuly/core/actions/samples";
import {
  HEADER_MENUS,
  HUB_ENTRIES,
  NOTIFICATIONS,
  PRIMARY_ITEMS,
  SUB_PAGES,
} from "@tokuly/core/navigation";
import { hrefOf, isNative, tabOf } from "../destinations";

// Node's modules, without Node's types in this project (as `registry.test.ts` reads the seams).
const fs = require("node:fs") as {
  readdirSync(
    folder: string,
    options: { withFileTypes: true },
  ): { name: string; isDirectory(): boolean }[];
};
const { readFileSync } = require("node:fs") as {
  readFileSync(file: string, encoding: "utf8"): string;
};
const path = require("node:path") as {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
};

/** Every route of the signed-in app, as a path ("/notes/lists" for `notes/lists/index.tsx`). */
function routes(): Set<string> {
  // Jest runs in the app's folder.
  const root = path.join("app", "(app)");
  const found = new Set<string>();
  const walk = (folder: string) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".tsx") && !entry.name.startsWith("_")) {
        const route = path
          .relative(root, full)
          .replace(/\.tsx$/, "")
          .replace(/\(\w+\)\//g, "")
          .replace(/(^|\/)index$/, "");
        found.add(`/${route}`.replace(/\/$/, "") || "/");
      }
    }
  };
  walk(root);
  return found;
}

const DESTINATIONS = [
  ...PRIMARY_ITEMS,
  NOTIFICATIONS,
  ...HUB_ENTRIES,
  ...Object.values(SUB_PAGES).flat(),
  ...Object.values(HEADER_MENUS).flat(),
].flatMap((destination) => (destination ? [destination.path] : []));

describe("where the app opens a destination", () => {
  it("opens every destination it has a screen for there, not on the web", () => {
    const onWebThoughNative = DESTINATIONS.filter(
      (destination) => routes().has(destination) && !isNative(destination),
    );
    expect(onWebThoughNative).toEqual([]);
  });

  it("opens a native destination on a route that exists", () => {
    const missing = DESTINATIONS.filter(isNative)
      .map((destination) => hrefOf(destination).replace(/[?#].*$/, ""))
      .filter((route) => !routes().has(route));
    expect(missing).toEqual([]);
  });

  it("goes to the tabs at their own paths, and to the web for the rest", () => {
    expect(hrefOf("/chat")).toBe("/chats");
    expect(tabOf("/chat")).toBe("/chats");
    expect(tabOf("/footprints")).toBe("/map");
    expect(hrefOf("/footprints")).toBe("/map?footprints=me");
    expect(hrefOf("/circles")).toBe("/circles");
    expect(hrefOf("/deck")).toBe(`/web?path=${encodeURIComponent("/deck")}`);
  });
});

describe("where the actions of @tokuly/core/actions lead", () => {
  const LEADS = leads("app").flatMap(({ path: to, waits, subject, action }) =>
    to && !waits ? [{ name: `${subject}: ${action}`, to }] : [],
  );
  const routeOf = (href: string) => {
    const asked = href.split("/");
    const matches = (route: string) => {
      const had = route.split("/");
      return (
        asked.length === had.length &&
        had.every((segment, index) => segment.startsWith("[") || segment === asked[index])
      );
    };
    return routes().has(href) ? href : [...routes()].find(matches);
  };

  it.each(LEADS)("$name has a screen of its own ($to)", ({ to }) => {
    expect(isNative(to)).toBe(true);
    expect(routeOf(hrefOf(to).replace(/[?#].*$/, ""))).toBeDefined();
  });

  /** The screens whose tab an address names. */
  const TABBED: Record<string, string[]> = {
    "start: findCommunities": ["community", "communities-screen.tsx"],
    "start: findPlaces": ["places", "places-screen.tsx"],
    "start: readNotes": ["notes", "notes-screen.tsx"],
  };

  it("hands a new plan what it starts from, a new place its spot and the map its subject", () => {
    // The addresses that carry something: kept on the way, and read by the screen.
    const carried = LEADS.filter(({ to }) => to.includes("?"));
    expect([...new Set(carried.map(({ name }) => name))]).toEqual([
      "friend: plan",
      "friend: meet",
      "friend: showOnMap",
      "place: happened",
      "place: plan",
      "place: showOnMap",
      "point: plan",
      "point: addPlace",
      "point: showOnMap",
      "start: findFriends",
      "start: findCommunities",
      "start: findPlaces",
      "start: readNotes",
      "post: showOnMap",
      "plan: showOnMap",
      "community: communityPlan",
      "community: plan",
      "group: plan",
      "group: showOnMap",
      "gathering: plan",
      "gathering: showOnMap",
      "room: showOnMap",
    ]);
    // The map hands its address to `mapSubject`, whose test reads the values.
    expect(readFileSync(path.join("src", "features", "map", "subject.ts"), "utf8")).toContain(
      "mapSubject(useLocalSearchParams())",
    );
    const read = (name: string) =>
      readFileSync(
        /: (plan|communityPlan)$/.test(name)
          ? path.join("app", "(app)", "plans", "new.tsx")
          : path.join("src", "features", "places", "place-editor-screen.tsx"),
        "utf8",
      );
    for (const { name, to } of carried) {
      // Adding a friend has a screen of its own; the other pages turn to the tab asked for.
      if (name.startsWith("start: ")) {
        const screen = TABBED[name];
        if (screen)
          expect(readFileSync(path.join("src", "features", ...screen), "utf8")).toMatch(
            /useTabParam\(\w+, "\w+"\)/,
          );
        else expect(hrefOf(to)).toBe("/add-friend?tab=find");
        continue;
      }
      const query = to.slice(to.indexOf("?"));
      expect(hrefOf(to)).toContain(query);
      if (/: (showOnMap|happened|meet)$/.test(name)) continue;
      // The form of a new plan and that of a new place hand all they are given to `planStart` and
      // `placeDraft`, whose tests read the values.
      expect(read(name)).toContain(
        /: (plan|communityPlan)$/.test(name)
          ? "planStart(params)"
          : "placeDraft(useLocalSearchParams())",
      );
    }
  });
});
