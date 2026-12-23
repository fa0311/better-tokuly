import { en, ja } from "@tokuly/i18n";
import { describe, expect, it } from "vitest";
import {
  everythingInApp,
  findInApp,
  HEADER_MENUS,
  HUB_ENTRIES,
  isShownTo,
  MAP_PANELS,
  PRIMARY_ITEMS,
  SETTINGS_PAGES,
  SUB_PAGES,
  type Viewer,
} from "./index";

const LANGUAGES = { ja, en } as const;

/** The string a key names in one language, as i18next finds it. */
const translateIn = (language: keyof typeof LANGUAGES) => (key: string) => {
  const [namespace = "", path = ""] = key.split(":");
  const value = path
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      (LANGUAGES[language] as Record<string, unknown>)[namespace],
    );
  if (typeof value !== "string") throw new Error(`${language} has no text for ${key}`);
  return value;
};

const ALL = everythingInApp(SETTINGS_PAGES, {
  place: (path) => path,
  setting: (page) => page.id as string,
});
const STAFF: Viewer = { staff: true, wide: true };
/** As many as the search has room for (`typedSuggestions`). */
const ROOM = 3;

const found = (text: string, language: keyof typeof LANGUAGES = "ja", viewer = STAFF) =>
  findInApp(
    text,
    ALL.filter((entry) => isShownTo(viewer, entry)),
    translateIn(language),
  ).map((entry) => entry.id);

describe("everything of the app is found", () => {
  it("covers every list of the navigation and every page of the settings", () => {
    const paths = [
      ...PRIMARY_ITEMS,
      ...HUB_ENTRIES,
      ...MAP_PANELS,
      ...Object.values(SUB_PAGES).flatMap((pages) => pages ?? []),
      ...Object.values(HEADER_MENUS).flatMap((pages) => pages ?? []),
    ].map((place) => place.path);
    const ids = ALL.map((entry) => entry.id);
    expect(ids).toEqual(expect.arrayContaining(paths));
    expect(ids).toEqual(
      expect.arrayContaining(SETTINGS_PAGES.map((page) => `settings-${page.id}`)),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const language of ["ja", "en"] as const) {
    it(`by its name in ${language}, among the first the search has room for`, () => {
      const missed = ALL.flatMap((entry) =>
        [entry.label, ...(entry.alsoNamed ?? [])]
          .map(translateIn(language))
          .filter((name) => !found(name, language).slice(0, ROOM).includes(entry.id))
          .map((name) => `${entry.id}: ${name}`),
      );
      expect(missed).toEqual([]);
    });

    it(`by every word given for it, whatever language the app is in (${language})`, () => {
      const missed = ALL.flatMap((entry) =>
        Object.values(entry.keywords)
          .flat()
          .filter((word) => !found(word, language).includes(entry.id))
          .map((word) => `${entry.id}: ${word}`),
      );
      expect(missed).toEqual([]);
    });
  }

  it("gives everything words in each language", () => {
    for (const entry of ALL)
      for (const words of Object.values(entry.keywords)) expect(words, entry.id).not.toEqual([]);
  });
});

describe("findInApp", () => {
  it("answers the words people use for a setting", () => {
    expect(found("ゴースト")[0]).toBe("/map?panel=ghost");
    expect(found("見えなくする")[0]).toBe("/map?panel=ghost");
    expect(found("通知を止める")[0]).toBe("settings-notifications");
    expect(found("ダークモード")[0]).toBe("settings-appearance");
    expect(found("ブロック")[0]).toBe("settings-blocked");
    expect(found("鍵アカ").slice(0, ROOM)).toContain("settings-follows");
  });

  it("takes hiragana for katakana, and capitals and wide letters for small ones", () => {
    expect(found("ごーすと")[0]).toBe("/map?panel=ghost");
    expect(found("ＤＡＲＫ mode")[0]).toBe("settings-appearance");
  });

  it("finds a Latin word from its start only", () => {
    expect(found("ark", "en")).not.toContain("settings-appearance");
  });

  it("finds nothing for blank text", () => {
    expect(found("  ")).toEqual([]);
  });

  it("leaves out what the viewer does not have", () => {
    expect(found("スタッフ", "ja", {})).not.toContain("settings-admin");
    expect(found("スタッフ", "ja", { staff: true })).toContain("settings-admin");
    expect(found("デッキ", "ja", {})).not.toContain("settings-deck");
    expect(found("デッキ", "ja", { wide: true })).toContain("settings-deck");
  });
});
