#!/usr/bin/env node
// Fails on a screen that reads something and says nothing when the read fails (docs/develop/ui.md,
// "Messages": a read that failed is not "nothing here").
//
//   tools/ci/failed-reads.mjs            the web and the app
//   tools/ci/failed-reads.mjs <file…>    these files only
//
// A read is what `useQuery`, `useInfiniteQuery` or a hook of the app that returns one of them gives a
// component. It is answered for when the component
//   - draws it through `NotRead` (loading, gone and failed in one), or asks `notRead` about it;
//   - hands the whole query on: to a component, to another function, to whoever called the hook;
//   - or says why the failure is not drawn, in a comment above the read:
//       // Unread is quiet: <what the person sees instead, and why that is not wrong>
// Everything else is reported when the component decides something by it: it waits for it
// (`isPending`, `isLoading`), pages it, or draws a list or an empty state from it. What only adds a detail (a
// count, a name) and has no state of its own is not.
//
// Syntax only, no types: it takes two seconds for both apps.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isArrayLiteralExpression,
  isArrowFunction,
  isAsExpression,
  isBlock,
  isCallExpression,
  isConditionalExpression,
  isFunctionDeclaration,
  isFunctionExpression,
  isIdentifier,
  isIfStatement,
  isJsxAttribute,
  isJsxExpression,
  isMethodDeclaration,
  isNonNullExpression,
  isObjectBindingPattern,
  isObjectLiteralExpression,
  isParameterDeclaration,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isReturnStatement,
  isShorthandPropertyAssignment,
  isSpreadAssignment,
  isVariableDeclaration,
} from "typescript/ast/is";
import { API } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const APPS = ["apps/web/src", "apps/mobile/src"];
const READS = ["useQuery", "useInfiniteQuery"];
const WAITS = new Set(["isPending", "isLoading"]);
/** What stands in a screen in place of what is still read. */
const IN_ITS_PLACE = /^[({\s]*(return\s*)?[({\s]*<\w*(Skeleton|Spinner|ActivityIndicator)\b/;
const QUIET = /\bUnread is quiet: \S/;
/** Areas whose screens are not brought to it yet (#3052). Only ever shorter; gone with the last. */
const WAITING = [
  "apps/mobile/src/features/map/",
  "apps/mobile/src/features/spaces/room-screen.tsx",
  "apps/mobile/src/features/video/channel-screen.tsx",
  "apps/web/src/features/admin/",
  "apps/web/src/features/dev/",
  "apps/web/src/features/map/",
];

const strip = (node) => {
  let inner = node;
  while (
    inner &&
    (isParenthesizedExpression(inner) || isAsExpression(inner) || isNonNullExpression(inner))
  )
    inner = inner.expression;
  return inner;
};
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
const called = (node) => {
  const call = strip(node);
  return call && isCallExpression(call) && isIdentifier(call.expression)
    ? call.expression.text
    : undefined;
};

/**
 * The hooks among the sources that give back a query, whole or in parts (`{ rows, paging: query }`), by
 * name: reading through one is a read.
 */
function readingHooks(sources) {
  const hooks = new Set(READS);
  const candidates = [];
  for (const { file } of sources)
    walk(file, (node) => {
      if (isFunctionDeclaration(node) && node.name && node.body)
        candidates.push([node.name.text, node.body]);
      else if (isVariableDeclaration(node) && isIdentifier(node.name) && node.initializer) {
        const made = strip(node.initializer);
        if (isArrowFunction(made)) candidates.push([node.name.text, made.body]);
      }
    });
  for (let grew = true; grew; ) {
    grew = false;
    for (const [name, body] of candidates) {
      if (!/^use[A-Z]/.test(name) || hooks.has(name)) continue;
      const held = new Set();
      const made = new Set();
      // The query, or what it has read (`query.data?.rows ?? []`).
      const partOf = (value) => {
        let found = false;
        // What it does, or a sheet it opens, is not what it has read.
        if (isFunction(strip(value)) || /<[A-Z]/.test(value.getText())) return false;
        walk(value, (node) => {
          if (isIdentifier(node) && (held.has(node.text) || made.has(node.text))) found = true;
        });
        return found;
      };
      const isRead = (value) => {
        const node = strip(value);
        if (!node) return false;
        if (hooks.has(called(node)) || (isIdentifier(node) && held.has(node.text))) return true;
        return (
          isObjectLiteralExpression(node) &&
          node.properties.some(
            (part) =>
              (isSpreadAssignment(part) && isRead(part.expression)) ||
              (isPropertyAssignment(part) && partOf(part.initializer)) ||
              (isShorthandPropertyAssignment(part) &&
                (held.has(part.name.text) || made.has(part.name.text))),
          )
        );
      };
      let gives = !isBlock(body) && isRead(body);
      walk(body, (node) => {
        if (isVariableDeclaration(node) && isIdentifier(node.name) && isRead(node.initializer))
          held.add(node.name.text);
        else if (
          isVariableDeclaration(node) &&
          isIdentifier(node.name) &&
          node.initializer &&
          !/^use[A-Z]/.test(called(node.initializer) ?? "") &&
          partOf(node.initializer)
        )
          made.add(node.name.text);
        if (!isReturnStatement(node) || !isRead(node.expression)) return;
        let within = node.parent;
        while (within !== body && !isFunction(within)) within = within.parent;
        if (within === body) gives = true;
      });
      if (gives) {
        hooks.add(name);
        grew = true;
      }
    }
  }
  return hooks;
}

/** Whether what is made of the read's data is a list, or decides that there is nothing or that it is still coming. */
function drawsList(scope, names) {
  let found = false;
  const about = (node) => {
    let named = false;
    walk(node, (inner) => {
      if (isIdentifier(inner) && names.has(inner.text)) named = true;
    });
    return named;
  };
  // What is computed from the data is the data under another name.
  for (let grew = true; grew; ) {
    grew = false;
    walk(scope, (node) => {
      if (
        isVariableDeclaration(node) &&
        isIdentifier(node.name) &&
        !names.has(node.name.text) &&
        node.initializer &&
        !isFunction(strip(node.initializer)) &&
        !/^use[A-Z]/.test(called(node.initializer) ?? "") &&
        about(node.initializer)
      ) {
        names.add(node.name.text);
        grew = true;
      }
    });
  }
  walk(scope, (node) => {
    // `data ? <Row /> : <Skeleton />`, `if (!data) return <Spinner />`: it waits by the data itself.
    const [condition, ...branches] = isConditionalExpression(node)
      ? [node.condition, node.whenTrue, node.whenFalse]
      : isIfStatement(node)
        ? [node.expression, node.thenStatement]
        : [];
    if (
      condition &&
      about(condition) &&
      branches.some((branch) => IN_ITS_PLACE.test(branch.getText()))
    )
      found = true;
    if (!isPropertyAccessExpression(node) || !about(node.expression)) return;
    if (node.name.text === "length" && /^\s*(===|==|>)\s*0/.test(after(node))) found = true;
    if (node.name.text === "map" && drawn(node)) found = true;
  });
  return found;
}
const textOf = (node) => node.getSourceFile().text;
const after = (node) => textOf(node).slice(node.end, node.end + 12);
/** Whether a `.map(…)` stands in JSX and makes elements. */
function drawn(node) {
  const call = node.parent;
  if (!isCallExpression(call)) return false;
  let parent = call.parent;
  while (parent && !isFunction(parent) && !isJsxExpression(parent)) parent = parent.parent;
  return Boolean(parent && isJsxExpression(parent) && /<[A-Z a-z]/.test(call.getText()));
}

/** Whether the read is told to be quiet, in the comments that stand right above its statement. */
function isQuiet(declaration) {
  const text = textOf(declaration);
  const before = text.slice(0, declaration.getStart()).split("\n").slice(0, -1).reverse();
  const comments = [];
  for (const line of before) {
    if (!/^\s*(\/\/|\/\*|\*)/.test(line)) break;
    comments.unshift(line.replace(/^\s*(\/\/|\/\*+|\*\/?)\s?/, ""));
  }
  return QUIET.test(comments.join(" "));
}

/** Whether it is asked by `notRead(…)`, or drawn: also one part of what a hook gives back (`list.paging`). */
const isAsked = (node) =>
  (called(node.parent) === "notRead" && node.parent.arguments.includes(node)) || isDrawn(node);

/** Whether it is what a `NotRead` draws (`<NotRead query={day.unread} />`), or the error a `LoadFailed` says. */
const isDrawn = (node) => {
  if (!isJsxExpression(node.parent) || !isJsxAttribute(node.parent.parent)) return false;
  const attribute = node.parent.parent;
  const tag = attribute.parent.parent.tagName.getText();
  const name = attribute.name.getText();
  return (tag === "NotRead" && name === "query") || (tag === "LoadFailed" && name === "error");
};

/** What a function does with a query it holds under one name: answers for it, waits by it, takes it apart. */
function asQuery(declared, scope) {
  const query = declared.name.text;
  const names = new Set([query]);
  let answered = false;
  let decides = false;
  walk(scope, (use) => {
    if (!isIdentifier(use) || use.text !== query || use === declared.name) return;
    const parent = use.parent;
    if (isPropertyAccessExpression(parent)) {
      if (parent.expression !== use) return;
      if (parent.name.text === "isLoadingError" || isAsked(parent)) answered = true;
      if (WAITS.has(parent.name.text)) decides = true;
    } else if (isCallExpression(parent)) {
      // A prop made from it (`readAgain={playbackAgain(query)}`) is a part of what is drawn once it is read.
      const inProp = isJsxExpression(parent.parent) && isJsxAttribute(parent.parent.parent);
      if (parent.arguments.includes(use) && (!inProp || isAsked(use))) answered = true;
    } else if (isJsxExpression(parent) && isJsxAttribute(parent.parent)) {
      const tag = parent.parent.parent.parent.tagName.getText();
      // It is drawn after the last row: no row, no word of it.
      if (tag !== "LoadMore") answered = true;
    } else if (isVariableDeclaration(parent) && isObjectBindingPattern(parent.name)) {
      // `const { data, isPending } = query`: taken apart, not handed on.
      const parts = parent.name.elements.map((element) => element.name.getText());
      for (const part of parts) names.add(part);
      if (parts.includes("isLoadingError")) answered = true;
      for (const waits of WAITS) if (names.delete(waits)) decides = true;
    } else if (
      isReturnStatement(parent) ||
      isSpreadAssignment(parent) ||
      isArrayLiteralExpression(parent) ||
      isArrowFunction(parent) ||
      isVariableDeclaration(parent) ||
      isObjectLiteralExpression(parent.parent)
    )
      answered = true;
  });
  return { answered, decides, names };
}

/** The reads of a file whose failure is neither drawn, handed on nor said to be quiet. */
function unsaid({ file, name }, hooks) {
  const found = [];
  const report = (node) => {
    const { line } = file.getLineAndCharacterOfPosition(node.getStart());
    found.push(`${name}:${line + 1}: ${node.name.getText().replace(/\s+/g, " ")}`);
  };
  walk(file, (node) => {
    // A component that waits for a query handed to it answers for it like the one that made it.
    if (
      isParameterDeclaration(node) &&
      isObjectBindingPattern(node.name) &&
      isFunction(node.parent)
    ) {
      const uses = (part, of) => {
        let used = false;
        walk(node.parent, (use) => {
          if (
            isPropertyAccessExpression(use) &&
            of.has(use.name.text) &&
            isIdentifier(use.expression) &&
            use.expression.text === part
          )
            used = true;
        });
        return used;
      };
      for (const element of node.name.elements) {
        if (!isIdentifier(element.name)) continue;
        const part = element.name.text;
        if (!uses(part, WAITS) || !uses(part, new Set(["data"]))) continue;
        if (!asQuery(element, node.parent).answered) report(element);
      }
      return;
    }
    if (!isVariableDeclaration(node) || !node.initializer) return;
    const value = strip(node.initializer);
    const part = isPropertyAccessExpression(value) ? strip(value.expression) : undefined;
    const hook = called(part ?? value);
    if (!hook || !hooks.has(hook)) return;
    let scope = node.parent;
    while (scope && !isFunction(scope)) scope = scope.parent;
    if (!scope) return;
    // A hook answers to nobody by itself: what it gives back is looked at where it is used.
    const owner =
      scope.name ?? (isVariableDeclaration(scope.parent) ? scope.parent.name : undefined);
    if (owner && isIdentifier(owner) && /^use[A-Z]/.test(owner.text)) return;

    const names = new Set();
    let answered = false;
    let decides = hook === "useInfiniteQuery";
    if (!part && isIdentifier(node.name)) {
      const whole = asQuery(node, scope);
      for (const known of whole.names) names.add(known);
      answered = whole.answered;
      decides ||= whole.decides;
    } else if (part || isObjectBindingPattern(node.name)) {
      walk(node.name, (bound) => {
        if (isIdentifier(bound)) names.add(bound.text);
      });
      // `const { data, ...read } = useQuery(…)`: the rest is asked like the query.
      walk(scope, (use) => {
        if (!isIdentifier(use) || !names.has(use.text)) return;
        const parent = use.parent;
        if (isAsked(use)) answered = true;
        if (isPropertyAccessExpression(parent) && parent.expression === use) {
          if (parent.name.text === "isLoadingError") answered = true;
          if (WAITS.has(parent.name.text)) decides = true;
        }
      });
      if (names.has("isLoadingError")) answered = true;
      // `const { query: own, … } = useStudioChannel()`: the whole query under another name.
      if (isObjectBindingPattern(node.name))
        for (const element of node.name.elements)
          if (/^(query|read)$/.test((element.propertyName ?? element.name).getText()))
            answered ||= asQuery(element, scope).answered;
      for (const waits of WAITS) if (names.delete(waits)) decides = true;
    }
    // Asked of a part of what a hook gives back (`board.paging.isLoadingError`).
    const held = new Set(isIdentifier(node.name) ? [node.name.text] : names);
    walk(scope, (use) => {
      if (!isPropertyAccessExpression(use) || use.name.text !== "isLoadingError") return;
      let root = use.expression;
      while (isPropertyAccessExpression(root)) root = strip(root.expression);
      if (isIdentifier(root) && held.has(root.text)) answered = true;
    });
    if (answered || isQuiet(node)) return;
    if (decides || drawsList(scope, names)) report(node);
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

/** The reads among `sources` (`{ name, text }`) that say nothing of their failure. */
export function failedReads(sources, only = () => true) {
  const api = new API();
  try {
    const parsed = sources.map(({ name, text }) => ({
      name,
      file: api.createSourceFile(name, text).sourceFile,
    }));
    const hooks = readingHooks(parsed);
    return parsed
      .filter(({ name }) => name.endsWith(".tsx") && only(name))
      .flatMap((source) => unsaid(source, hooks));
  } finally {
    api.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const asked = process.argv
    .slice(2)
    .map((file) => relative(REPOSITORY, join(process.cwd(), file)));
  const waiting = (name) => WAITING.some((area) => name.startsWith(area));
  const found = APPS.flatMap((app) =>
    failedReads(
      filesUnder(join(REPOSITORY, app)).map((path) => ({
        name: relative(REPOSITORY, path),
        text: readFileSync(path, "utf8"),
      })),
      (name) => (asked.length ? asked.some((file) => name.startsWith(file)) : !waiting(name)),
    ),
  );
  for (const line of found) console.log(line);
  if (found.length) {
    console.log(
      `\n${found.length} reads say nothing when they fail: draw them through \`NotRead\`, or say above the read why not ("Unread is quiet: …"). See docs/develop/ui.md, "Messages".`,
    );
    process.exit(1);
  }
}
