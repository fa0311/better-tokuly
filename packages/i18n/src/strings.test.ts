import { describe, expect, it } from "vitest";
import { catalogProblems, pairProblems } from "./catalog-check";
import { countsWithoutSingular } from "./counts";
import { en, ja, NAMESPACES, normalizeLanguage, SUPPORTED_LANGUAGES } from "./index";
import { loadNamespace } from "./load";
import { resources } from "./native";

it("lists every namespace for loading one at a time", () => {
  expect([...NAMESPACES].sort()).toEqual(Object.keys(ja).sort());
  expect(Object.keys(en).sort()).toEqual(Object.keys(ja).sort());
});

describe.each(NAMESPACES)("%s strings", (namespace) => {
  it("has the same keys and placeholders in Japanese and English", () => {
    expect(pairProblems(ja[namespace], en[namespace])).toEqual([]);
  });

  it("has a singular for every count in English", () => {
    expect(countsWithoutSingular(en[namespace])).toEqual([]);
  });
});

describe("normalizeLanguage", () => {
  it("prefers Japanese and falls back to English", () => {
    expect(normalizeLanguage(undefined)).toBe("ja");
    expect(normalizeLanguage("ja-JP")).toBe("ja");
    expect(normalizeLanguage("en-US")).toBe("en");
    expect(normalizeLanguage("x-private")).toBe("en");
  });
});

for (const language of SUPPORTED_LANGUAGES.filter((code) => code !== "ja" && code !== "en")) {
  describe(`${language} shared catalog`, () => {
    it("has all namespaces in both loaders, with the required plural forms and placeholders", async () => {
      const native = resources[language];
      expect(Object.keys(native ?? {}).sort()).toEqual([...NAMESPACES].sort());
      for (const namespace of NAMESPACES) {
        const translated = await loadNamespace(language, namespace);
        expect(translated, namespace).toEqual(native?.[namespace]);
        expect(catalogProblems(en[namespace], translated, language), namespace).toEqual([]);
      }
    });
  });
}
