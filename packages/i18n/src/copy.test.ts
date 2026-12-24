import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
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
  expect(offending(/友(達|だち)/)).toEqual([]);
});

it("ends Japanese sentences with the full-width ！ and ？", () => {
  // A half-width mark right after kana, kanji, ー, 〜 or a closing bracket.
  expect(offending(/[぀-ヿ㐀-鿿々ー〜」』）】][!?]/u)).toEqual([]);
});

/** A polite ending (です / ます). 「いますぐ」 is a word of its own. */
const POLITE = /です(?!ぐ)|ます(?!ぐ)|(?<!すみ)ません|ました|でした|でしょう|ましょう|ください/u;

/** Where the apps stay polite: the decisions against a person, as the notices about them (below). */
const POLITE_CATALOGUES = ["packages/i18n/src/ja/decisions.ts"];

it("speaks casually: no です / ます", () => {
  const polite = offending(POLITE).filter(
    (line) => !POLITE_CATALOGUES.some((path) => line.startsWith(path)),
  );
  expect(polite).toEqual([]);
});

const crates = join(repo, "backend/crates");

/** The server's own catalogue without its mail bodies, which stay polite. */
const catalogueLines = readFileSync(join(crates, "core/locales/ja.json"), "utf8")
  .split("\n")
  .map((text, index) => ({ where: `backend/crates/core/locales/ja.json:${index + 1}`, text }))
  .filter(({ text }) => !/^\s*"mail\./.test(text));

/** The Japanese in the server's Rust sources, without their comments and unit tests. */
const sourceLines = readdirSync(crates, { recursive: true, encoding: "utf8" })
  .filter((name) => /^[^/]+\/src\/.*\.rs$/.test(name) && !/tests?\.rs$/.test(name))
  .flatMap((name) => {
    const source =
      readFileSync(join(crates, name), "utf8").split(/^\s*#\[cfg\(test\)\]\n\s*mod /m)[0] ?? "";
    return source
      .split("\n")
      .map((text, index) => ({ where: `${relative(repo, join(crates, name))}:${index + 1}`, text }))
      .filter(({ text }) => !/^\s*\/\//.test(text));
  });

/** The Japanese the server writes itself. */
const serverLines = [...sourceLines, ...catalogueLines];

/** Where the server stays polite, or lets someone else speak. */
const POLITE_SERVER_FILES = [
  "backend/crates/admin/src/notices.rs", // a warning, a removal or a suspension told to the person
  "backend/crates/chat/src/assist/", // names the polite tone to the model
  "backend/crates/demo/src/", // what the demo's people say
  "backend/crates/stamp/src/official/", // what the characters of the official stamps say
];

it("sends notices in the same voice", () => {
  const polite = serverLines
    .filter(({ where }) => !POLITE_SERVER_FILES.some((path) => where.startsWith(path)))
    .filter(({ text }) => POLITE.test(text));
  expect(polite.map(({ where, text }) => `${where}: ${text.trim()}`)).toEqual([]);
});

it("names a person with さん in every notice the server sends", () => {
  // The variables that hold a person's name; a community, a list or an app is called something else.
  const bare =
    /\{(name|sender|sender_name|actor_name|reactor_name|owner_name|by|from|with|partner)\}(が|に|から|を|も|の|は|と|へ)/u;
  const without = serverLines.filter(({ text }) => bare.test(text));
  expect(without.map(({ where, text }) => `${where}: ${text.trim()}`)).toEqual([]);
});
