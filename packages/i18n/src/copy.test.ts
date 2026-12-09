import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const repo = join(import.meta.dirname, "../../..");

/** Every Japanese catalogue: the shared one, the web's own and the Studio's. */
const JA = ["packages/i18n/src/ja", "apps/web/src/i18n/ja", "apps/studio/src/i18n/ja"];

const lines = JA.flatMap((dir) =>
  readdirSync(join(repo, dir))
    .filter((name) => name.endsWith(".ts"))
    .flatMap((name) =>
      readFileSync(join(repo, dir, name), "utf8")
        .split("\n")
        .map((text, index) => ({ where: `${dir}/${name}:${index + 1}`, text })),
    ),
);

const offending = (pattern: RegExp) =>
  lines
    .filter(({ text }) => pattern.test(text))
    .map(({ where, text }) => `${where}: ${text.trim()}`);

it("says ともだち, never 友達", () => {
  expect(offending(/友達/)).toEqual([]);
});

it("ends Japanese sentences with the full-width ！ and ？", () => {
  // A half-width mark right after kana, kanji, ー, 〜 or a closing bracket.
  expect(offending(/[぀-ヿ㐀-鿿々ー〜」』）】][!?]/u)).toEqual([]);
});
