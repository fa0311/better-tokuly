#!/usr/bin/env node
// Keeps what the web and the app both need written once, in `packages/core`: fails when a function, a
// class or a constant of one name stands in both clients with mostly equal lines.
//
//   tools/ci/client-copies.mjs            fails on a copy that `client-copies.json` does not name, and on
//                                         a name in it that is not in both clients any more
//   tools/ci/client-copies.mjs --list     every copy, the longest first
//
// Two are a copy when at least 55% of their lines are the same, in the same order, and at least three
// are: what is shorter reads alike by chance. Indentation, comments and lines without a word do not
// count, and nothing but what a file declares at its top is compared.
//
// Syntax only, no types: it takes three seconds.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isClassDeclaration,
  isFunctionDeclaration,
  isIdentifier,
  isVariableStatement,
} from "typescript/ast/is";
import { API } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const LIST = "tools/ci/client-copies.json";
const WEB = ["apps/web/src"];
const APP = ["apps/mobile/src", "apps/mobile/app"];
const EQUAL_SHARE = 0.55;
const EQUAL_LINES = 3;
const NOT_SHIPPED = /\.(test|mock|d|gen)\.tsx?$|\/__tests__\/|\/testing\//;

/** What the files declare at their top: `{ name, file, line, lines }`, the lines as they are compared. */
function declarations(api, sources) {
  return sources.flatMap(({ name: file, text }) => {
    const { sourceFile } = api.createSourceFile(file, text);
    return sourceFile.statements.flatMap(declared).map(({ name, node }) => ({
      name,
      file,
      line: text.slice(0, node.getStart(sourceFile)).split("\n").length,
      lines: compared(node.getText(sourceFile)),
    }));
  });
}

function declared(statement) {
  if (isVariableStatement(statement))
    return statement.declarationList.declarations
      .filter(({ name }) => isIdentifier(name))
      .map((node) => ({ name: node.name.text, node }));
  if ((isFunctionDeclaration(statement) || isClassDeclaration(statement)) && statement.name)
    return [{ name: statement.name.text, node: statement }];
  return [];
}

const compared = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /\w/.test(line) && !/^(\/\/|\/\*|\*)/.test(line));

/** How many lines two lists have in common, in the same order (their longest common subsequence). */
function inCommon(one, other) {
  let row = new Array(other.length + 1).fill(0);
  for (const line of one) {
    const next = [0];
    for (const [at, its] of other.entries())
      next.push(line === its ? row[at] + 1 : Math.max(row[at + 1], next[at]));
    row = next;
  }
  return row[other.length];
}

/** `chat` of `apps/web/src/features/chat/actions.ts`, `components` of `apps/web/src/components/…`. */
const areaOf = (file) => /\/features\/([^/.]+)/.exec(file)?.[1] ?? file.split("/")[3];

/**
 * What two clients' files (`{ name, text }`) declare under one name, the most alike first; `copy` says
 * whether it is one.
 */
export function sameNames(web, app) {
  const api = new API();
  try {
    const its = Map.groupBy(declarations(api, app), ({ name }) => name);
    return declarations(api, web)
      .flatMap((one) =>
        (its.get(one.name) ?? []).map((other) => {
          const equal = inCommon(one.lines, other.lines);
          const share = (2 * equal) / (one.lines.length + other.lines.length);
          const copy = equal >= EQUAL_LINES && share >= EQUAL_SHARE;
          return {
            area: areaOf(one.file),
            name: one.name,
            web: one,
            app: other,
            equal,
            share,
            copy,
          };
        }),
      )
      .sort((a, b) => b.equal - a.equal);
  } finally {
    api.close();
  }
}

const said = ({ area, name, web, app, equal, share }) =>
  `${area} ${name}: ${equal} equal lines, ${Math.round(share * 100)}%: ${web.file}:${web.line}, ${app.file}:${app.line}`;

/**
 * The copies nobody named, and the names that are not in both clients any more, as lines. A named one
 * that is less alike than it was stays named: it may cross the line again with any edit.
 */
export function problems(pairs, exceptions) {
  const named = exceptions.flatMap(({ copies: areas }) =>
    Object.entries(areas).flatMap(([area, names]) => names.map((name) => `${area} ${name}`)),
  );
  const known = new Set(named);
  const shared = new Set(pairs.map(({ area, name }) => `${area} ${name}`));
  return [
    ...pairs.filter(({ area, name, copy }) => copy && !known.has(`${area} ${name}`)).map(said),
    ...named
      .filter((one) => !shared.has(one))
      .map((one) => `${one}: not in both clients any more, take it out of ${LIST}`),
    ...named
      .filter((one, at) => named.indexOf(one) !== at)
      .map((one) => `${one}: named twice in ${LIST}`),
  ];
}

function sourcesUnder(folders) {
  return folders
    .flatMap((folder) =>
      readdirSync(join(REPOSITORY, folder), { withFileTypes: true, recursive: true }),
    )
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((path) => !NOT_SHIPPED.test(path))
    .sort()
    .map((path) => ({ name: relative(REPOSITORY, path), text: readFileSync(path, "utf8") }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const pairs = sameNames(sourcesUnder(WEB), sourcesUnder(APP));
  const copies = pairs.filter(({ copy }) => copy);
  if (process.argv.includes("--list")) {
    for (const copy of copies) console.log(said(copy));
    process.exit(0);
  }
  const found = problems(pairs, JSON.parse(readFileSync(join(REPOSITORY, LIST), "utf8")));
  for (const line of found) console.log(line);
  if (found.length > 0) {
    console.error(
      `\nWhat both clients need is written once, in packages/core (packages/README.md). Move it there and call it from both, or name it in ${LIST} under its reason.`,
    );
    process.exit(1);
  }
  console.log(`client-copies: ${copies.length} copies, each named with its reason`);
}
