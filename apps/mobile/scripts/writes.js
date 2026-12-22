// Finds writes that go around what a write is by default (README, "Writes": sent now or failed, as
// the account that tapped). `src/seams/__tests__/writes.test.ts` runs it over the app.
const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("@babel/parser");

const SRC = path.resolve(__dirname, "..", "src");
/** Not the app: tests, their helpers, what is generated. */
const SKIPPED = new Set(["__tests__", "testing", "generated"]);

/** Imports that make a client, or a cache of writes, without the default. */
const CLIENTS = new Set(["QueryClient", "WriteClient", "MutationCache", "MutationObserver"]);
/** What tells that the network is back: whoever listens may send something then. */
const NETWORK_NEWS = new Set(["addNetworkStateListener", "useNetworkState"]);

/** Every node under `node`, with its ancestors (the nearest last). */
function walk(node, visit, ancestors = []) {
  visit(node, ancestors);
  const below = [...ancestors, node];
  for (const value of Object.values(node))
    for (const child of Array.isArray(value) ? value : [value])
      if (child && typeof child.type === "string" && typeof child.start === "number")
        walk(child, visit, below);
}

const isFunction = (node) => /Function|ObjectMethod|ClassMethod/.test(node.type);
const nameOf = (node) =>
  node?.type === "Identifier"
    ? node.name
    : node?.type === "MemberExpression"
      ? node.property.name
      : "";
const leaves = (node) =>
  node.type === "ReturnStatement" ||
  node.type === "ThrowStatement" ||
  (node.type === "BlockStatement" && node.body.length > 0 && leaves(node.body.at(-1)));

/** Whether what stands at `later` can run after the await at `wait` (both as [node, ...ancestors up]). */
function canFollow(wait, later) {
  const shared = wait.find((node) => later.includes(node));
  const from = wait[wait.indexOf(shared) - 1];
  const to = later[later.indexOf(shared) - 1];
  // The two sides of one choice.
  if (
    (shared.type === "IfStatement" || shared.type === "ConditionalExpression") &&
    from !== shared.test &&
    to !== shared.test
  )
    return false;
  // The await is in a branch that leaves the function.
  return !wait
    .slice(0, wait.indexOf(shared))
    .some(
      (node, at) =>
        node.type === "IfStatement" && at > 0 && wait[at - 1] !== node.test && leaves(wait[at - 1]),
    );
}

/**
 * Whether the account in use is asked for here: `api()`, `someClient()`, `currentAccount()`, or
 * `asAccount(send)` without an owner.
 */
function asksForAccount(call) {
  if (call.type !== "CallExpression" || call.callee.type !== "Identifier") return false;
  const { name } = call.callee;
  if (name === "asAccount") return call.arguments.length === 1;
  return /^(api|currentAccount|[a-z]\w*Client)$/.test(name) && call.arguments.length === 0;
}

/** What of `source` goes around the default: `{ line, problem }`, `problem` one of the names below. */
function detoursIn(source, file) {
  const { program } = parse(source, {
    sourceType: "module",
    plugins: file.endsWith("x") ? ["typescript", "jsx"] : ["typescript"],
  });
  const found = [];
  const add = (node, problem) => found.push({ line: node.loc.start.line, problem });
  /** Per function, the awaits in it that are its own, each with its ancestors. */
  const waits = new Map();
  walk(program, (node, ancestors) => {
    if (node.type !== "AwaitExpression") return;
    const own = ancestors.findLast(isFunction);
    waits.set(own, [...(waits.get(own) ?? []), [node, ...ancestors.toReversed()]]);
  });
  walk(program, (node, ancestors) => {
    if (node.type === "ImportSpecifier" && node.importKind !== "type") {
      const from = ancestors.at(-1);
      if (from.importKind === "type") return;
      if (/^@(tanstack|tokuly\/core)\//.test(from.source.value) && CLIENTS.has(node.imported.name))
        add(node, "client");
      if (NETWORK_NEWS.has(node.imported.name)) add(node, "network");
    }
    if (node.type !== "CallExpression" && node.type !== "ObjectProperty") return;
    if (node.type === "ObjectProperty") {
      if (nameOf(node.key) !== "networkMode") return;
      const call = ancestors.findLast((each) => each.type === "CallExpression");
      // How a read waits is its own business.
      if (!/^use\w*Quer(y|ies)$/.test(nameOf(call?.callee))) add(node, "networkMode");
      return;
    }
    if (
      node.callee.type === "MemberExpression" &&
      nameOf(node.callee.object) === "onlineManager" &&
      nameOf(node.callee) === "subscribe"
    )
      add(node, "network");
    if (!asksForAccount(node)) return;
    const parent = ancestors.at(-1);
    // Whether it is still the one, not whose the write is.
    if (parent.type === "BinaryExpression") return;
    const up = [node, ...ancestors.toReversed()];
    for (const [at, around] of up.entries()) {
      if (!isFunction(around)) continue;
      // `asAccount(send, owner)`: only called while `owner` is the one in use.
      const call = up[at + 1];
      if (call?.type === "CallExpression" && nameOf(call.arguments.at(-1)) === "owner") return;
      const after = (waits.get(around) ?? []).some(
        (wait) => wait[0].end <= node.start && canFollow(wait, up),
      );
      const then =
        call?.type === "CallExpression" &&
        call.callee.type === "MemberExpression" &&
        ["then", "catch", "finally"].includes(nameOf(call.callee));
      if (after || then) {
        add(node, "late");
        return;
      }
    }
  });
  return found;
}

/** The detours of the whole app: `{ file, line, problem }`, files relative to `src`. */
function detours(dir = SRC) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : detours(full);
    if (!/\.tsx?$/.test(entry.name) || /\.test\./.test(entry.name)) return [];
    const file = path.relative(SRC, full).split(path.sep).join("/");
    return detoursIn(fs.readFileSync(full, "utf8"), file).map((found) => ({ file, ...found }));
  });
}

/** The files the README names under "What waits for the network", relative to `src`. */
function listedQueues() {
  const readme = fs.readFileSync(path.join(SRC, "..", "README.md"), "utf8");
  const [, after = ""] = readme.split("### What waits for the network\n");
  return [...after.split("\n#")[0].matchAll(/`src\/([^`]+)`/g)].map(([, file]) => file);
}

module.exports = { detours, detoursIn, listedQueues };
