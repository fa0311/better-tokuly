#!/usr/bin/env node
// Tests of `client-copies.mjs`: what counts as a copy, and what the list of exceptions has to say.
import { deepEqual, match } from "node:assert/strict";
import { test } from "node:test";
import { problems, sameNames } from "./client-copies.mjs";

const at = (client, path, text) => [{ name: `apps/${client}/src/${path}`, text }];
const copies = (web, app, path = "features/chat/colors.ts") =>
  sameNames(at("web", path, web), at("mobile", path, app));
const names = (...sources) =>
  copies(...sources)
    .filter(({ copy }) => copy)
    .map(({ area, name }) => `${area} ${name}`);

const table = `export const COLORS = {
  red: "#f00",
  green: "#0f0",
  blue: "#00f",
};`;

test("a table both clients have, wherever it stands in them", () => {
  deepEqual(names(table, table), ["chat COLORS"]);
  deepEqual(
    sameNames(at("web", "lib/a.ts", table), at("mobile", "features/b/c.ts", table)).map(
      ({ area, equal, share }) => [area, equal, share],
    ),
    [["lib", 4, 1]],
  );
});

test("comments, indentation and lines without a word do not count", () => {
  const other = `// The colours.
    export const COLORS = {
        // The first.
        red: "#f00",

        green: "#0f0",
        /* and */
        blue: "#00f",
    };`;
  deepEqual(names(table, other), ["chat COLORS"]);
});

test("no copy: another name, other lines, the same lines in another order, or too few of them", () => {
  deepEqual(names(table, table.replace("COLORS", "TINTS")), []);
  deepEqual(names(table, table.replaceAll("#", "0x")), []);
  deepEqual(
    names(table, `export const COLORS = {\n  blue: "#00f",\n  green: "#0f0",\n  red: "#f00",\n};`),
    [],
  );
  deepEqual(names("const a = {\n  b: 1,\n};", "const a = {\n  b: 1,\n};"), []);
});

test("a function with mostly equal lines is one, and one with half of them is not", () => {
  const body = (...lines) => `function send() {\n${lines.join("\n")}\n}`;
  const same = ["one();", "two();", "three();"];
  deepEqual(names(body(...same, "web();"), body(...same, "app();")), ["chat send"]);
  deepEqual(
    names(
      body(...same, "w1();", "w2();", "w3();", "w4();"),
      body(...same, "a1();", "a2();", "a3();", "a4();"),
    ),
    [],
  );
});

test("the list names every copy, and nothing else", () => {
  const found = copies(table, table);
  const listed = (names) => [{ reason: "…", copies: { chat: names } }];
  deepEqual(problems(found, listed(["COLORS"])), []);
  match(
    problems(found, [])[0],
    /^chat COLORS: 4 equal lines, 100%: apps\/web\/.+:1, apps\/mobile\/.+:1$/,
  );
  match(
    problems(found, [{ reason: "…", copies: { notes: ["COLORS"] } }]).join("\n"),
    /^chat COLORS: 4.*\nnotes COLORS: not in both clients any more/,
  );
  match(problems([], listed(["COLORS"]))[0], /not in both clients any more/);
  match(problems(found, [...listed(["COLORS"]), ...listed(["COLORS"])])[0], /named twice/);
  // Less alike than it was: it stays named, and nobody has to touch the list for it.
  const apart = copies(table, table.replaceAll("#", "0x"));
  deepEqual(problems(apart, listed(["COLORS"])), []);
  deepEqual(problems(apart, []), []);
});
