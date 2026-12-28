import { catalogProblems, pairProblems } from "@tokuly/i18n/catalog-check";
import { countsWithoutSingular } from "@tokuly/i18n/counts";
import { SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";
import { describe, expect, it } from "vitest";

const ja = import.meta.glob<{ default: object }>("./ja/*.ts", { eager: true });
const en = import.meta.glob<{ default: object }>("./en/*.ts", { eager: true });

// The browser loads one language and no fallback (`#/lib/i18n`): a key only Japanese has would show as the key itself.
it.each(Object.keys(ja))("%s has the same keys and placeholders in English", (file) => {
  const english = en[file.replace("./ja/", "./en/")]?.default ?? {};
  expect(pairProblems(ja[file]?.default ?? {}, english)).toEqual([]);
});

it.each(Object.keys(en))("%s has a singular for every count", (file) => {
  expect(countsWithoutSingular(en[file]?.default ?? {})).toEqual([]);
});

const all = import.meta.glob<{ default: object }>("./*/*.ts", { eager: true });
for (const language of SUPPORTED_LANGUAGES) {
  if (language === "ja" || language === "en") continue;
  describe(`${language} Web catalog`, () => {
    it("has every namespace, plural form, and placeholder", () => {
      const files = Object.keys(all).filter((path) => path.startsWith(`./${language}/`));
      expect(files.sort()).toEqual(
        Object.keys(en)
          .map((path) => path.replace("/en/", `/${language}/`))
          .sort(),
      );
      for (const [path, { default: english }] of Object.entries(en)) {
        const localized = all[path.replace("/en/", `/${language}/`)]?.default;
        expect(catalogProblems(english, localized ?? {}, language), path).toEqual([]);
      }
    });
  });
}
