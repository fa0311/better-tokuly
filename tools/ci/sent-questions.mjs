#!/usr/bin/env node
// Fails on a question that is not told what its yes sends (docs/develop/ui.md, "Sheets, dialogs and
// menus": a question whose yes is sent stays, busy, until the answer).
//
//   tools/ci/sent-questions.mjs            the web, the app and the Studio
//   tools/ci/sent-questions.mjs <file…>    these files only
//
// A question is a `ConfirmDialog` or a `confirm({ … })` without `send`. It is reported when its yes goes
// to the server all the same:
//   - its `onConfirm` sends or awaits something, by itself or through a function of the same file;
//   - or something is sent after `await confirm(…)` in the function that asked, or in its `.then(…)`.
// To send is to call a client (`noteClient().…`), `asAccount`, a mutation (`mutate`, `mutateAsync`), a write
// (`write`, `send`, `run`). A form in the dialog (`submitForm`, `handleSubmit`) is not that: it is busy by itself and
// says a refusal at its fields. A question that has to be asked this way says why in a comment above it:
//       // Sends by itself: <how the person sees that it is on its way, and what a refusal does>
//
// And a `send` is reported that hides a refusal: a `catch` in it, or in a function of the same file it calls, that
// neither throws nor returns `REFUSED`, so the question would close as if it were done; or a mutation whose `onError` or
// `onSettled` closes the question itself.
//
// Syntax only, no types: what another file does with the answer (`return confirm(…)`, a yes that is a prop) is not seen.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isArrowFunction,
  isAwaitExpression,
  isCallExpression,
  isCatchClause,
  isFunctionDeclaration,
  isFunctionExpression,
  isIdentifier,
  isJsxAttribute,
  isJsxOpeningElement,
  isJsxSelfClosingElement,
  isMethodDeclaration,
  isObjectLiteralExpression,
  isPropertyAccessExpression,
  isReturnStatement,
  isThrowStatement,
  isVariableDeclaration,
} from "typescript/ast/is";
import { API } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const APPS = ["apps/web/src", "apps/mobile/src", "apps/studio/src"];
const SENDS = new Set(["mutate", "mutateAsync", "write", "send", "run"]);
const SENDERS = /^(asAccount|\w+Client)$/;
const SAID = /\bSends by itself: \S/;

const walk = (node, visit) => {
  visit(node);
  node.forEachChild((child) => {
    walk(child, visit);
  });
};
const isFunction = (node) =>
  isFunctionDeclaration(node) ||
  isArrowFunction(node) ||
  isFunctionExpression(node) ||
  isMethodDeclaration(node);
const functionAround = (node) => {
  let around = node.parent;
  while (around && !isFunction(around)) around = around.parent;
  return around;
};

/** The functions of a file by name, each with the function it stands in: `remove` of one component is not another's. */
function functionsOf(file) {
  const known = [];
  walk(file, (node) => {
    if (isFunctionDeclaration(node) && node.name)
      known.push({ name: node.name.text, made: node, within: functionAround(node) });
    else if (
      isVariableDeclaration(node) &&
      isIdentifier(node.name) &&
      node.initializer &&
      isFunction(node.initializer)
    )
      known.push({ name: node.name.text, made: node.initializer, within: functionAround(node) });
  });
  return (use) => {
    for (let around = functionAround(use); ; around = functionAround(around)) {
      const found = known.find(({ name, within }) => name === use.text && within === around);
      if (found || !around) return found?.made;
    }
  };
}

/** Whether running `node`, from `after` on, sends something; with `waits`, or awaits anything. */
function sends(node, functionNamed, { after = -1, waits = false } = {}, seen = new Set()) {
  if (seen.has(node)) return false;
  seen.add(node);
  let found = false;
  walk(node, (part) => {
    if (found || part.getStart() < after) return;
    if (waits && isAwaitExpression(part)) found = true;
    if (isCallExpression(part)) {
      const callee = part.expression;
      if (isPropertyAccessExpression(callee) && SENDS.has(callee.name.text)) found = true;
      if (isIdentifier(callee) && SENDERS.test(callee.text)) found = true;
    }
    // Called, or handed on to be called (`onConfirm={remove}`).
    if (
      isIdentifier(part) &&
      !(isPropertyAccessExpression(part.parent) && part.parent.name === part)
    ) {
      const made = functionNamed(part);
      if (made && made !== part.parent && sends(made, functionNamed, { waits }, seen)) found = true;
    }
    if (
      isPropertyAccessExpression(part) &&
      SENDS.has(part.name.text) &&
      !isCallExpression(part.parent)
    )
      found = true;
  });
  return found;
}

/** Whether a refusal ends in `node`, or in what it calls, as if the server had said yes. */
function hides(node, functionNamed, seen = new Set()) {
  if (seen.has(node)) return false;
  seen.add(node);
  let found = false;
  walk(node, (part) => {
    if (found) return;
    if (isCatchClause(part)) {
      let told = false;
      walk(part.block, (inner) => {
        if (isThrowStatement(inner)) told = true;
        if (isReturnStatement(inner) && /\b(REFUSED|false)\b/.test(inner.getText())) told = true;
      });
      if (!told) found = true;
    }
    if (
      isCallExpression(part) &&
      isPropertyAccessExpression(part.expression) &&
      part.expression.name.text === "catch" &&
      !/\b(refusedBy|REFUSED)\b/.test(part.getText())
    )
      found = true;
    if (isIdentifier(part) && !isPropertyAccessExpression(part.parent)) {
      const made = functionNamed(part);
      if (made && made !== part.parent && hides(made, functionNamed, seen)) found = true;
    }
  });
  return found;
}

/** Whether an argument of what opens a question closes it: none, `null`, `undefined`, `false`, `{ open: false }`. */
const CLOSED = /^(null|undefined|false|)$|\bopen: false\b/;

/** Whether what `sent` sends closes the question by itself when it is refused: a mutation whose `onError` or `onSettled` calls what `onOpenChange` closes it with. */
function closesItself(sent, onOpenChange, functionNamed) {
  const closers = new Set();
  const called = (node, visit) =>
    walk(node, (part) => {
      if (isCallExpression(part) && isIdentifier(part.expression)) visit(part.expression, part);
    });
  if (isIdentifier(onOpenChange)) closers.add(onOpenChange.text);
  called(onOpenChange, (callee) => {
    closers.add(callee.text);
    const made = functionNamed(callee);
    if (made) called(made, (inner) => closers.add(inner.text));
  });
  const mutations = new Set();
  const collect = (node) =>
    walk(node, (part) => {
      if (isIdentifier(part) && !mutations.has(part.text)) {
        mutations.add(part.text);
        const made = functionNamed(part);
        if (made) collect(made);
      }
    });
  collect(sent);
  let found = false;
  const asker = functionAround(sent);
  if (!asker) return false;
  walk(asker, (node) => {
    if (
      !isVariableDeclaration(node) ||
      !isIdentifier(node.name) ||
      !mutations.has(node.name.text) ||
      !node.initializer ||
      !isCallExpression(node.initializer)
    )
      return;
    for (const options of node.initializer.arguments.filter(isObjectLiteralExpression))
      for (const each of options.properties)
        if (/^on(Error|Settled)$/.test(each.name?.getText() ?? ""))
          called(each, (callee, call) => {
            const closed = CLOSED.test(call.arguments[0]?.getText() ?? "");
            if (closers.has(callee.text) && closed) found = true;
          });
  });
  return found;
}

/** Whether it is said why, in the comments right above the question or the statement it stands in. */
function isSaid(node) {
  const { text } = node.getSourceFile();
  const lines = text.slice(0, node.getStart()).split("\n").slice(0, -1).reverse();
  const comments = [];
  for (const line of lines) {
    if (!/^\s*(\{?\/\*|\/\/|\*)/.test(line)) break;
    comments.unshift(line.replace(/^\s*(\{?\/\*+|\/\/|\*\/?)\s?/, ""));
  }
  return SAID.test(comments.join(" "));
}

function unsent({ file, name }) {
  const found = [];
  const functionNamed = functionsOf(file);
  const report = (node) => {
    if (isSaid(node)) return;
    const { line } = file.getLineAndCharacterOfPosition(node.getStart());
    found.push(`${name}:${line + 1}`);
  };
  walk(file, (node) => {
    if (
      (isJsxOpeningElement(node) || isJsxSelfClosingElement(node)) &&
      node.tagName.getText() === "ConfirmDialog"
    ) {
      const told = (key) =>
        node.attributes.properties.find(
          (each) => isJsxAttribute(each) && each.name.getText() === key,
        );
      const sent = told("send");
      const closes = (told("onOpenChange") ?? told("onClose"))?.initializer?.expression;
      if (
        sent?.initializer &&
        (hides(sent.initializer, functionNamed) ||
          (closes && closesItself(sent.initializer, closes, functionNamed)))
      )
        report(node);
      const yes = told("onConfirm");
      if (yes?.initializer && sends(yes.initializer, functionNamed, { waits: true })) report(node);
      return;
    }
    if (
      !isCallExpression(node) ||
      !isIdentifier(node.expression) ||
      node.expression.text !== "confirm" ||
      !node.arguments[0] ||
      !isObjectLiteralExpression(node.arguments[0])
    )
      return;
    const told = (key) => node.arguments[0].properties.find((each) => each.name?.getText() === key);
    const sent = told("send");
    if (sent) {
      if (hides(sent, functionNamed)) report(node);
      return;
    }
    const yes = told("onConfirm");
    if (yes) {
      if (sends(yes, functionNamed, { waits: true })) report(node);
      return;
    }
    const chained = isPropertyAccessExpression(node.parent) && node.parent.parent;
    const asker = functionAround(node);
    if (
      (isAwaitExpression(node.parent) &&
        asker &&
        sends(asker, functionNamed, { after: node.end })) ||
      (chained &&
        isCallExpression(chained) &&
        chained.arguments.some((then) => sends(then, functionNamed)))
    )
      report(node);
  });
  return found;
}

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : filesUnder(path);
    return /\.tsx?$/.test(entry.name) && !/\.(test|d)\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** The questions among `sources` (`{ name, text }`) whose yes is sent without the question knowing. */
export function sentQuestions(sources) {
  const api = new API();
  try {
    return sources.flatMap(({ name, text }) =>
      /\bconfirm\(|<ConfirmDialog\b/.test(text)
        ? unsent({ name, file: api.createSourceFile(name, text).sourceFile })
        : [],
    );
  } finally {
    api.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const asked = process.argv
    .slice(2)
    .map((file) => relative(REPOSITORY, join(process.cwd(), file)));
  const found = sentQuestions(
    APPS.flatMap((app) => filesUnder(join(REPOSITORY, app)))
      .map((path) => ({ name: relative(REPOSITORY, path), path }))
      .filter(({ name }) => asked.length === 0 || asked.some((file) => name.startsWith(file)))
      .map(({ name, path }) => ({ name, text: readFileSync(path, "utf8") })),
  );
  for (const line of found) console.log(line);
  if (found.length) {
    console.log(
      `\n${found.length} questions are not told what became of their yes: give what it sends as \`send\`, which rejects or resolves with \`REFUSED\` when refused, or say above the question why not ("Sends by itself: …"). See docs/develop/ui.md, "Sheets, dialogs and menus".`,
    );
    process.exit(1);
  }
}
