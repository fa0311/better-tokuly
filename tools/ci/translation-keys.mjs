#!/usr/bin/env node
// Fails on a text the web, the app, the studio or the packages they share ask i18next for and no
// catalogue has: people are shown the key itself ("friend.failedTitle").
//
//   tools/ci/translation-keys.mjs
//
// i18next's typed keys would say it too, but only where every `t` is typed: the `t` handed to
// `packages/core`, and each key of another namespace (`t("common:actions.retry")`), would have to be
// written differently, and the app's type check takes five times as long.
//
// A key is looked for in the namespace its `t` reads (`useTranslation("map")`, `i18n.getFixedT(null,
// "map")`, `TFunction<"map">`, `const t = (key) => i18n.t(key, { ns: "map" })`), or the one it names
// itself (`"map:world"`, in a table of labels too). Where the source does not say which (a `t` that is
// handed over), any namespace will do. Of a key put together of parts (`kind.${kind}`) one text has to
// fit; a key that is only a variable is not looked at.
//
// Syntax only, no types: about ten seconds for all of them.
import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isArrayLiteralExpression,
  isArrowFunction,
  isAsExpression,
  isBinaryExpression,
  isBindingElement,
  isCallExpression,
  isConditionalExpression,
  isIdentifier,
  isLiteralTypeNode,
  isNonNullExpression,
  isNoSubstitutionTemplateLiteral,
  isObjectBindingPattern,
  isObjectLiteralExpression,
  isParameterDeclaration,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isSatisfiesExpression,
  isShorthandPropertyAssignment,
  isSpreadAssignment,
  isStringLiteral,
  isTemplateExpression,
  isTypeReferenceNode,
  isVariableDeclaration,
} from "typescript/ast/is";
import { API } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SHARED = "packages/i18n/src/ja";
/** Who reads which catalogues. */
const READERS = [
  { sources: ["apps/web/src"], catalogues: [SHARED, "apps/web/src/i18n/ja"] },
  { sources: ["apps/mobile/src", "apps/mobile/app", "packages/core/src"], catalogues: [SHARED] },
  { sources: ["apps/studio/src"], catalogues: [SHARED, "apps/studio/src/i18n/ja"] },
];
/** Any text, where a part of the key is not in the source. */
const ANY = "\0";
/** The default namespace of each i18next instance here. */
const DEFAULT = "common";

const strip = (node) => {
  let inner = node;
  while (
    inner &&
    (isParenthesizedExpression(inner) ||
      isAsExpression(inner) ||
      isSatisfiesExpression(inner) ||
      isNonNullExpression(inner))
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
const isText = (node) => isStringLiteral(node) || isNoSubstitutionTemplateLiteral(node);

/** Every key of a namespace, the forms of a count folded, and every group of keys. */
export function keysOf(strings) {
  const texts = new Set();
  const groups = new Set();
  const read = (at, prefix) => {
    for (const [name, value] of Object.entries(at)) {
      const key = prefix + name;
      if (value && typeof value === "object" && !Array.isArray(value)) {
        groups.add(key);
        read(value, `${key}.`);
      } else {
        texts.add(key);
        texts.add(key.replace(/_(zero|one|two|few|many|other)$/, ""));
      }
    }
  };
  read(strings, "");
  return { texts, groups };
}

/** The value a name has in this file, where one `const` gives it. */
function constantsOf(file) {
  const constants = new Map();
  walk(file, (node) => {
    if (isVariableDeclaration(node) && isIdentifier(node.name) && node.initializer)
      constants.set(node.name.text, constants.has(node.name.text) ? undefined : node.initializer);
  });
  return constants;
}

/** The property `name` of an object written out in the source. */
const property = (node, name) => {
  const object = node && strip(node);
  if (!object || !isObjectLiteralExpression(object)) return undefined;
  return object.properties.find(
    (part) => isPropertyAssignment(part) && part.name.getText() === name,
  )?.initializer;
};

/** The keys `sources` (`{ name, text }`) ask for that `catalogues` (`{ map: { world: "…" } }`) lack. */
export function missingKeys(sources, catalogues) {
  const known = new Map(
    Object.entries(catalogues).map(([name, strings]) => [name, keysOf(strings)]),
  );
  const has = (namespace, key, whole) => {
    const { texts, groups } = known.get(namespace) ?? { texts: new Set(), groups: new Set() };
    if (!key.includes(ANY)) return texts.has(key) || (whole && groups.has(key));
    const pattern = new RegExp(
      `^${key
        .split(ANY)
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join(".+")}$`,
    );
    return [...texts, ...(whole ? groups : [])].some((text) => pattern.test(text));
  };
  const api = new API();
  try {
    return sources.flatMap(({ name, text }) => {
      if (!/i18n|useTranslation|\bt\b|["'`][a-zA-Z]+:[a-zA-Z]/.test(text)) return [];
      const { sourceFile: file } = api.createSourceFile(name, text);
      return missingIn({ name, text, file }, { known, has });
    });
  } finally {
    api.close();
  }
}

function missingIn({ name, text, file }, { known, has }) {
  const found = [];
  const looked = new Set();
  const constants = constantsOf(file);
  const constant = (node) => {
    const value = node && strip(node);
    return value && isIdentifier(value) ? strip(constants.get(value.text)) : value;
  };
  const report = (node, key) => {
    const line = text.slice(0, node.getStart()).split("\n").length;
    found.push(`${name}:${line} ${key.replaceAll(ANY, "…")}`);
  };

  /** What an expression can be as a key; nothing where the source does not say. */
  const candidates = (node) => {
    const value = strip(node);
    if (!value) return [];
    if (isText(value)) return [{ node: value, key: value.text }];
    if (isTemplateExpression(value)) {
      const parts = value.templateSpans.map((span) => ANY + span.literal.text);
      return [{ node: value, key: value.head.text + parts.join("") }];
    }
    if (isConditionalExpression(value))
      return [...candidates(value.whenTrue), ...candidates(value.whenFalse)];
    if (isBinaryExpression(value) && /^(\?\?|\|\|)$/.test(value.operatorToken.getText()))
      return [...candidates(value.left), ...candidates(value.right)];
    return [];
  };

  /** The namespace of `"map"` or the first of `["map", "common"]`: `t` reads that one. */
  const namespaceOf = (node) => {
    let value = constant(node);
    if (value && isArrayLiteralExpression(value)) value = constant(value.elements[0]);
    return value && isText(value) ? value.text : undefined;
  };

  /**
   * The namespaces of `i18n.t(key, { ns: "map" })`, each of which is asked: none where the options name
   * none, `undefined` where they come from somewhere else.
   */
  const namespacesOfOptions = (options) => {
    const object = constant(options);
    if (!object) return options ? undefined : [];
    if (!isObjectLiteralExpression(object)) return undefined;
    let named = [];
    for (const part of object.properties) {
      if (isSpreadAssignment(part)) {
        // `...options`, handed on: what it adds is values for the text.
        const spread = constant(part.expression);
        if (spread && isObjectLiteralExpression(spread)) {
          const more = namespacesOfOptions(spread);
          if (!more) return undefined;
          if (more.length) named = more;
        }
      } else if (isPropertyAssignment(part) && part.name.getText() === "ns") {
        const value = constant(part.initializer);
        const each = value && isArrayLiteralExpression(value) ? [...value.elements] : [value];
        named = each.map((one) => namespaceOf(one));
        if (named.includes(undefined)) return undefined;
      } else if (isShorthandPropertyAssignment(part) && part.name.text === "ns") {
        const value = namespaceOf(constants.get("ns"));
        if (!value) return undefined;
        named = [value];
      }
    }
    return named;
  };

  /** What gives `name` its value where `from` stands: a declaration, a parameter, a part of either. */
  const declarationOf = (identifier) => {
    for (let scope = identifier.parent; scope; scope = scope.parent) {
      let declared;
      const visit = (node) => {
        if (
          (isVariableDeclaration(node) || isParameterDeclaration(node) || isBindingElement(node)) &&
          node.name && // a hole in `[, second]` has none
          isIdentifier(node.name) &&
          node.name.text === identifier.text
        ) {
          // Only what this scope itself declares: a neighbour's `t` is not this one.
          let holder = node.parent;
          while (holder && !holder.body && !isBlockLike(holder)) holder = holder.parent;
          if (holder === scope) declared = node;
        }
        if (!declared) node.forEachChild(visit);
      };
      if (scope.body || isBlockLike(scope)) scope.forEachChild(visit);
      if (declared) return declared;
    }
    return undefined;
  };
  const isBlockLike = (node) => Array.isArray(node.statements) || node.statements !== undefined;

  /** The namespace the function `callee` reads: `undefined` where the source does not say. */
  const readBy = (callee) => {
    if (isPropertyAccessExpression(callee))
      return /(^|\.)i18n$/.test(callee.expression.getText()) ? DEFAULT : undefined;
    const declared = declarationOf(callee);
    if (!declared) return undefined;
    if (isBindingElement(declared)) {
      const pattern = declared.parent;
      const holder = pattern.parent;
      const call = isVariableDeclaration(holder) ? strip(holder.initializer) : undefined;
      if (!isObjectBindingPattern(pattern) || !call || !isCallExpression(call)) return undefined;
      if (call.expression.getText() !== "useTranslation") return undefined;
      // `keyPrefix` stands before each key.
      if (property(call.arguments[1], "keyPrefix")) return undefined;
      return call.arguments.length === 0 ? DEFAULT : namespaceOf(call.arguments[0]);
    }
    if (isParameterDeclaration(declared)) {
      const type = declared.type;
      const of = type && isTypeReferenceNode(type) && type.typeArguments?.[0];
      return of && isLiteralTypeNode(of) && isText(of.literal) ? of.literal.text : undefined;
    }
    const value = strip(declared.initializer);
    if (value && isCallExpression(value) && /getFixedT$/.test(value.expression.getText()))
      return namespaceOf(value.arguments[1]);
    if (value && isArrowFunction(value)) {
      const call = strip(value.body);
      if (call && isCallExpression(call) && /(^|\.)i18n\.t$/.test(call.expression.getText()))
        return namespacesOfOptions(call.arguments[1])?.[0];
    }
    return undefined;
  };

  const isTranslate = (callee) => {
    if (isPropertyAccessExpression(callee)) return callee.name.text === "t";
    if (!isIdentifier(callee)) return false;
    if (callee.text === "t") return true;
    const declared = declarationOf(callee);
    return Boolean(
      declared && isBindingElement(declared) && declared.propertyName?.getText() === "t",
    );
  };

  walk(file, (node) => {
    if (!isCallExpression(node) || !isTranslate(node.expression)) return;
    const [first, options] = node.arguments;
    const list = first && strip(first);
    // `t([a, b])` shows the first there is.
    const wanted =
      list && isArrayLiteralExpression(list)
        ? list.elements.flatMap(candidates)
        : first
          ? candidates(first)
          : [];
    for (const { node: at } of wanted) looked.add(at);
    if (options && (isText(strip(options)) || property(options, "defaultValue"))) return;
    const whole = Boolean(property(options, "returnObjects"));
    const asked = namespacesOfOptions(options);
    const reads = asked?.length === 0 ? [readBy(node.expression)] : (asked ?? [undefined]);
    const lacking = wanted.filter(({ key }) => {
      const [, named, rest] = /^([^:.\s]+):(.*)$/s.exec(key) ?? [];
      if (named?.includes(ANY)) return false;
      if (named) return !has(named, rest, whole);
      // Nothing of the key is in the source, or no more than its ends.
      if (key.replaceAll(ANY, "").replaceAll(".", "") === "") return false;
      const possible = reads.every((namespace) => known.has(namespace)) ? reads : [...known.keys()];
      return !possible.some((namespace) => has(namespace, key, whole));
    });
    if (isArrayLiteralExpression(list) && lacking.length < list.elements.length) return;
    for (const { node: at, key } of lacking) report(at, key);
  });

  // `{ label: "map:world" }`: a table of names, read elsewhere.
  walk(file, (node) => {
    if (!isText(node) || looked.has(node)) return;
    const [, named, rest] = /^([a-zA-Z]\w*):([\w-]+(?:\.[\w-]+)+)$/.exec(node.text) ?? [];
    if (named && known.has(named) && !has(named, rest, true)) report(node, node.text);
  });
  return found;
}

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory())
      return entry.name === "__tests__" || entry.name === "i18n" ? [] : filesUnder(path);
    return /\.tsx?$/.test(entry.name) && !/\.(test|d)\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

async function cataloguesIn(directories) {
  const catalogues = {};
  for (const directory of directories)
    for (const file of readdirSync(join(REPOSITORY, directory)))
      if (file !== "index.ts")
        catalogues[basename(file, ".ts")] = (
          await import(join(REPOSITORY, directory, file))
        ).default;
  return catalogues;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = [];
  for (const { sources, catalogues } of READERS)
    found.push(
      ...missingKeys(
        sources
          .flatMap((directory) => filesUnder(join(REPOSITORY, directory)))
          .map((path) => ({
            name: relative(REPOSITORY, path),
            text: readFileSync(path, "utf8"),
          })),
        await cataloguesIn(catalogues),
      ),
    );
  for (const line of found) console.log(line);
  if (found.length) {
    console.log(`\n${found.length} texts are in no catalogue: people are shown the key.`);
    process.exit(1);
  }
}
