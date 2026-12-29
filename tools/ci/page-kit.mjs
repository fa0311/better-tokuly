#!/usr/bin/env node
// Fails on a part of a page that is drawn by hand where both clients have one for it (docs/develop/ui.md,
// "The inside of a page"): a row of a list, a heading, a notice, a number with its caption, a progress bar.
//
//   tools/ci/page-kit.mjs            the web and the app
//   tools/ci/page-kit.mjs <file…>    these files only, also in an area that is still owed
//
// What it goes by is how the thing is drawn, in the class names of one element:
//   - a row: what stands side by side in a padded line (`flex items-center gap-3 px-3`, in the app
//     `flex-row items-center`), with the part that takes the room left (`min-w-0 flex-1`) as its child;
//   - a heading: an `<h2>`, `<h3>` or `<h4>`; in the app a `Text` that is announced as a header, or words of
//     the catalog as large as one;
//   - a notice: a box in one of the tones that say how something is meant (`bg-danger/10`), with text in it;
//   - a number with its caption: a box of nothing but a large black number (`text-xl font-black`) and one or
//     two small lines over or under it, at least one of them its caption. A name or words as large are none;
//   - a progress bar: whatever has that role.
// Something that looks like one of them and is not (a card of its own content, a control, a stage's
// name) says so in a comment right above it:
//       // Drawn by hand: <what it is>
//
// Syntax only, no types: it takes two seconds for both apps.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isJsxAttribute,
  isJsxElement,
  isJsxSelfClosingElement,
  isNoSubstitutionTemplateLiteral,
  isStringLiteral,
  isTemplateExpression,
} from "typescript/ast/is";
import { API } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const APPS = ["apps/web/src", "apps/mobile/src"];
/** Whose pages are not brought to the kit yet (#3191), in both clients. Only ever shorter. */
const WAITING = [
  "components/",
  "features/admin/",
  "features/announcements/",
  "features/app-update/",
  "features/ask/",
  "features/comments/",
  "features/decisions/",
  "features/deck/",
  "features/dev/",
  "features/emoji/",
  "features/engagement/",
  "features/federation/",
  "features/footprints/",
  "features/friends/",
  "features/here/",
  "features/history/",
  "features/licenses/",
  "features/lookback/",
  "features/map/",
  "features/me/",
  "features/media/",
  "features/miniapps/",
  "features/moments/",
  "features/navigation/",
  "features/news/",
  "features/notes/",
  "features/notifications/",
  "features/places/",
  "features/polls/",
  "features/profile/",
  "features/pwa/",
  "features/quest/",
  "features/spaces/",
  "features/stamps/",
  // Being changed by other work: last.
  "features/chat/", // talks (#3168, #3184)
  "features/live/", // the lines of a chat (#3108)
  "features/community/", // communities (#3108, #3157)
  "features/plans/", // #3157
  "features/invites/", // #3167
  "features/creator-studio/", // #3175
];
/** The kit itself. */
const KIT = /src\/components\/(ui\/)?(row|block|facts|notice|progress-bar|shelf)\.tsx$/;

const BY_HAND = /\bDrawn by hand: \S/;
const TONE = /(^|[\s:"'`])bg-(danger|warn|sun|brand|mint|lime|coral|pink|sky)(-soft|\/\d+)(\s|$)/;

/** Beside a control such a line is a field, no row. */
const FIELD = /^(TextInput|SearchField|TextField|Input|Slider|input|textarea|select)$/;

const walk = (node, visit) => {
  visit(node);
  node.forEachChild((child) => {
    walk(child, visit);
  });
};
const opening = (node) => (isJsxElement(node) ? node.openingElement : node);
const isElement = (node) => isJsxElement(node) || isJsxSelfClosingElement(node);
const tagOf = (node) => opening(node).tagName.getText();
const attribute = (node, name) =>
  opening(node).attributes.properties.find(
    (part) => isJsxAttribute(part) && part.name.getText() === name,
  );
/** Every class name an element may have, whatever decides between them. */
function classesOf(node) {
  const written = attribute(node, "className")?.initializer;
  if (!written) return "";
  const parts = [];
  walk(written, (inner) => {
    if (isStringLiteral(inner) || isNoSubstitutionTemplateLiteral(inner)) parts.push(inner.text);
    else if (isTemplateExpression(inner))
      parts.push(inner.head.text, ...inner.templateSpans.map((span) => span.literal.text));
  });
  return ` ${parts.join(" ")} `.replace(/\s+/g, " ");
}
const has = (classes, ...names) => names.every((name) => classes.includes(` ${name} `));
const childrenOf = (node) => (isJsxElement(node) ? node.children.filter(isElement) : []);
/** What stands between its tags, as it is written. */
const insideOf = (node) =>
  isJsxElement(node)
    ? node.children
        .map((child) => child.getText())
        .join("")
        .trim()
    : "";

function rowIn(node, app) {
  const classes = classesOf(node);
  if (!has(classes, "items-center") || !/ gap-(x-)?\d/.test(classes)) return false;
  if (!has(classes, app ? "flex-row" : "flex") || (!app && has(classes, "flex-col"))) return false;
  if (!/ p[xy]?-\d/.test(classes)) return false;
  return childrenOf(node).some((child) => {
    const inner = classesOf(child);
    return (
      has(inner, "flex-1") &&
      !FIELD.test(tagOf(child)) &&
      isJsxElement(child) &&
      childrenOf(child).length > 0 &&
      !childrenOf(child).every((inside) => FIELD.test(tagOf(inside)))
    );
  });
}

function headingIn(node, app) {
  if (!app) return /^h[2-4]$/.test(tagOf(node));
  if (tagOf(node) !== "Text") return false;
  if (attribute(node, "accessibilityRole")?.initializer?.getText() === '"header"') return true;
  // Words as large as a heading, that nobody is told are one.
  return (
    /^\{t\(/.test(insideOf(node)) &&
    !attribute(node, "style") &&
    / text-(lg|xl|2xl) /.test(classesOf(node)) &&
    has(classesOf(node), "font-black")
  );
}

function noticeIn(node) {
  // A card in a colour is a card.
  if (/\bsticker/.test(opening(node).getText())) return false;
  const classes = classesOf(node);
  if (!TONE.test(classes) || !/ rounded-(2xl|xl|card|control) /.test(classes)) return false;
  return (
    / p[xy]?-\d/.test(classes) &&
    !/^(button|Link|a|Pressable)$/.test(tagOf(node)) &&
    !/ (hover|active):bg-/.test(classes)
  );
}

/** A number by how it is written: handed in as one, counted, or put in words by a formatter. */
const NUMBER =
  /^\{(value\b|[^}]*(Count|Percent|Total)\b|format(Count|Number|Percent|Money)\(|Number\(|money\(|yen\(|byteSize\(|studyTime\()/;
const BLOCK = /^(p|div|span|strong|dt|dd|Text)$/;

function numberIn(node) {
  const parts = childrenOf(node);
  if (parts.length < 2 || parts.length > 3) return false;
  // Side by side they are a label with its value.
  const classes = classesOf(node);
  if (/ (inline-)?flex /.test(classes) && !/ flex-col(-reverse)? /.test(classes)) return false;
  if (has(classes, "flex-row") || !parts.every((part) => BLOCK.test(tagOf(part)))) return false;
  const numbers = parts.filter((part) => {
    const look = classesOf(part);
    return (
      / text-(lg|xl|2xl|3xl|4xl) /.test(look) &&
      has(look, "font-black") &&
      (has(look, "tabular-nums") || NUMBER.test(insideOf(part)))
    );
  });
  const small = parts.filter((part) => / text-(xs|sm|\[1[0-3]px\]) /.test(classesOf(part)));
  return numbers.length === 1 && small.length === parts.length - 1;
}

const progressIn = (node, app) =>
  attribute(node, app ? "accessibilityRole" : "role")?.initializer?.getText() === '"progressbar"';

/** Whether the comment right above it says that it is none of these. */
function byHand(node) {
  const { text } = node.getSourceFile();
  const lines = text.slice(0, node.getStart()).split("\n").slice(0, -1).reverse();
  const comments = [];
  for (const line of lines) {
    if (!/^\s*(\/\/|\{?\/\*|\*)|\*\/\}?\s*$/.test(line)) break;
    comments.unshift(line.replace(/^\s*(\/\/|\{?\/\*+|\*\/?)\s?/, ""));
  }
  return BY_HAND.test(comments.join(" "));
}

const PARTS = [
  ["row", rowIn, "Row"],
  ["heading", headingIn, "Heading"],
  ["notice", noticeIn, "Notice"],
  ["number with its caption", numberIn, "StatTile"],
  ["progress bar", progressIn, "ProgressBar"],
];

/** What `sources` (`{ name, text }`) draw by hand, one line each. */
export function byHandIn(sources) {
  const api = new API();
  try {
    return sources.flatMap(({ name, text }) => {
      const app = name.startsWith("apps/mobile/");
      const file = api.createSourceFile(name, text).sourceFile;
      const found = [];
      walk(file, (node) => {
        if (!isElement(node)) return;
        for (const [part, is, kit] of PARTS)
          if (is(node, app) && !byHand(node)) {
            const { line } = file.getLineAndCharacterOfPosition(node.getStart());
            found.push(`${name}:${line + 1}: a ${part} by hand: \`${kit}\``);
          }
      });
      return found;
    });
  } finally {
    api.close();
  }
}

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : filesUnder(path);
    return entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx") ? [path] : [];
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const asked = process.argv
    .slice(2)
    .map((file) => relative(REPOSITORY, join(process.cwd(), file)));
  const wanted = (name) => (asked.length ? asked.some((file) => name.startsWith(file)) : true);
  const areaOf = (name) =>
    WAITING.find((area) => name.replace(/^apps\/\w+\/src\//, "").startsWith(area));
  const all = byHandIn(
    APPS.flatMap((app) => filesUnder(join(REPOSITORY, app)))
      .map((path) => ({ name: relative(REPOSITORY, path), path }))
      .filter(({ name }) => wanted(name) && !KIT.test(name))
      .map(({ name, path }) => ({ name, text: readFileSync(path, "utf8") })),
  );
  const found = asked.length ? all : all.filter((line) => !areaOf(line));
  for (const line of found) console.log(line);
  if (found.length) {
    console.log(
      `\n${found.length} parts of a page are drawn by hand: use the kit's, or say above it what it is ("Drawn by hand: …"). See docs/develop/ui.md, "The inside of a page".`,
    );
    process.exitCode = 1;
  }
  const done = asked.length
    ? []
    : WAITING.filter((area) => !all.some((line) => areaOf(line) === area));
  if (done.length) {
    console.log(
      `Nothing is drawn by hand there any more: take it out of WAITING: ${done.join(", ")}`,
    );
    process.exitCode = 1;
  }
}
