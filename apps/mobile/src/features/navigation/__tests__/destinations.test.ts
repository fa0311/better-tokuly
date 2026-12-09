import {
  HEADER_MENUS,
  HUB_ENTRIES,
  NOTIFICATIONS,
  PRIMARY_ITEMS,
  SUB_PAGES,
} from "@tokuly/core/navigation";
import { hrefOf, isNative, NATIVE_PATHS } from "../destinations";

// Node's modules, without Node's types in this project (as `registry.test.ts` reads the seams).
const fs = require("node:fs") as {
  readdirSync(
    folder: string,
    options: { withFileTypes: true },
  ): { name: string; isDirectory(): boolean }[];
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
          .replace(/\(tabs\)\//, "")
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
  it("names only screens that exist", () => {
    const missing = [...NATIVE_PATHS].filter((native) => !routes().has(native));
    expect(missing).toEqual([]);
  });

  it("opens every destination it has a screen for there, not on the web", () => {
    const onWebThoughNative = DESTINATIONS.filter(
      (destination) => routes().has(destination) && !isNative(destination),
    );
    expect(onWebThoughNative).toEqual([]);
  });

  it("goes to the tabs at their own paths, and to the web for the rest", () => {
    expect(hrefOf("/chat")).toBe("/chats");
    expect(hrefOf("/shorts")).toBe("/shorts");
    expect(hrefOf("/footprints")).toBe("/footprints");
    expect(hrefOf("/bookmarks")).toBe(`/web?path=${encodeURIComponent("/bookmarks")}`);
  });
});
