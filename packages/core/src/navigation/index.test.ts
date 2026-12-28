import { describe, expect, it } from "vitest";
import {
  currentSubPage,
  HEADER_MENUS,
  HUB_ENTRIES,
  HUB_SECTIONS,
  hubSections,
  MAX_HUB_ENTRIES,
  MAX_PRIMARY_ITEMS,
  MAX_SETTINGS_GROUPS,
  PRIMARY_ITEMS,
  placesInApp,
  primaryOf,
  SETTINGS_GROUPS,
  SUB_PAGES,
} from "./index";

describe("navigation", () => {
  it("keeps to the limits of docs/develop/ui.md", () => {
    expect(PRIMARY_ITEMS.length).toBeLessThanOrEqual(MAX_PRIMARY_ITEMS);
    expect(HUB_ENTRIES.length).toBeLessThanOrEqual(MAX_HUB_ENTRIES);
    expect(SETTINGS_GROUPS.length).toBeLessThanOrEqual(MAX_SETTINGS_GROUPS);
  });

  it("has the same five primary items in this order", () => {
    expect(PRIMARY_ITEMS.map((item) => item.id)).toEqual(["map", "chat", "notes", "watch", "me"]);
  });

  it("has one way in to every destination", () => {
    // A sub-page list starts with its parent's own page, which is not a second way in.
    const paths = [
      ...PRIMARY_ITEMS.map((item) => item.path),
      ...HUB_ENTRIES.map((entry) => entry.path),
      ...Object.values(SUB_PAGES)
        .map((pages) => pages ?? [])
        .flatMap((pages) => pages.slice(1).map((page) => page.path)),
      ...Object.values(HEADER_MENUS)
        .map((pages) => pages ?? [])
        .flatMap((pages) => pages.map((page) => page.path)),
    ];
    expect(paths.filter((path, index) => paths.indexOf(path) !== index)).toEqual([]);
  });

  it("gives every id once", () => {
    const ids = [
      ...HUB_ENTRIES.map((entry) => entry.id),
      ...Object.values(HEADER_MENUS)
        .map((pages) => pages ?? [])
        .flatMap((pages) => pages.map((page) => page.id)),
    ];
    expect(new Set(ids).size).toBe(ids.length);
    for (const pages of Object.values(SUB_PAGES).map((pages) => pages ?? [])) {
      const own = pages.map((page) => page.id);
      expect(new Set(own).size).toBe(own.length);
    }
  });

  it("puts every hub entry in a section, and leaves no section empty", () => {
    expect(hubSections().map((section) => section.id)).toEqual([...HUB_SECTIONS]);
    expect(hubSections().flatMap((section) => section.entries)).toHaveLength(HUB_ENTRIES.length);
  });

  it("starts each sub-page list with its parent's own page", () => {
    for (const [parent, pages] of Object.entries(SUB_PAGES).map(
      ([parent, pages]) => [parent, pages ?? []] as const,
    )) {
      const own =
        PRIMARY_ITEMS.find((item) => item.id === parent)?.path ??
        HUB_ENTRIES.find((entry) => entry.id === parent)?.path ??
        `/${parent}`;
      expect(pages[0]?.path, parent).toBe(own);
    }
  });

  it("finds the sub-page a path shows by its longest prefix", () => {
    expect(currentSubPage("notes", "/notes")?.id).toBe("timeline");
    expect(currentSubPage("notes", "/notes/lists/1")?.id).toBe("lists");
    expect(currentSubPage("watch", "/shorts/abc")?.id).toBe("shorts");
    expect(currentSubPage("watch", "/map")).toBeUndefined();
    expect(currentSubPage("create", "/studio/live")?.id).toBe("studio-live");
  });
});

describe("placesInApp", () => {
  it("lists every place once, also the primary items", () => {
    const places = placesInApp();
    const paths = places.map((place) => place.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of ["/map", "/footprints", "/watch/history", "/settings"])
      expect(paths).toContain(path);
  });

  it("knows an area by the name of its first sub-page too", () => {
    const notes = placesInApp().find((place) => place.path === "/notes");
    expect(notes?.label).toBe("common:nav.notes");
    expect(notes?.alsoNamed).toHaveLength(1);
  });
});

describe("the lit item", () => {
  it("is the one the page belongs to, whatever is below it", () => {
    expect(primaryOf("/notes")).toBe("notes");
    expect(primaryOf("/tag/散歩")).toBe("notes");
    expect(primaryOf("/bookmarks")).toBe("notes");
    expect(primaryOf("/c/tokuly/videos")).toBe("watch");
    expect(primaryOf("/party/abc")).toBe("watch");
    expect(primaryOf("/news/123")).toBe("watch");
    expect(primaryOf("/places/new")).toBe("map");
    expect(primaryOf("/chat/123")).toBe("chat");
    expect(primaryOf("/miniapps/123/about")).toBe("chat");
  });

  it("is the hub's for everything else, and for what is made", () => {
    expect(primaryOf("/wallet/buy")).toBe("me");
    expect(primaryOf("/lookback/2026-10-01")).toBe("me");
    expect(primaryOf("/recap")).toBe("me");
    expect(primaryOf("/tags")).toBe("me");
    expect(primaryOf("/chats")).toBe("me");
    expect(primaryOf("/shorts/studio/abc")).toBe("me");
    expect(primaryOf("/shorts/abc")).toBe("watch");
  });
});
