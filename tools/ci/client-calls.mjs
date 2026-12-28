#!/usr/bin/env node
// Holds the web and the app to the same features: what one of them calls on the server, the other
// calls too, or `client-calls.json` says why not (docs/product.md, "The app is the web made native").
//
//   tools/ci/client-calls.mjs            fails on a difference without a reason, and on a reason
//                                        for a difference that is gone
//   tools/ci/client-calls.mjs --list     every difference, by service
//
// A call is a method of a generated service named in the code (`friendClient().listFriends(…)`), as
// the type checker knows it: two services with a method of one name are told apart. Of the packages
// both use, a client calls what the functions it imports call, however deep. Tests do not count.
//
// Needs the generated services (`pnpm --filter @tokuly/api generate`).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  isExportDeclaration,
  isIdentifier,
  isImportDeclaration,
  isNamedImports,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isVariableDeclaration,
  isVariableStatement,
} from "typescript/ast/is";
import { API, SymbolFlags } from "typescript/sync";

const REPOSITORY = join(dirname(fileURLToPath(import.meta.url)), "../..");
const LIST = "tools/ci/client-calls.json";
const GENERATED = "packages/api/src/gen/";
const NOT_SHIPPED = /\.test\.tsx?$|\.mock\.tsx?$|\/__tests__\/|\/testing\//;

/** What each client of `configs` (name → its tsconfig) calls: name → set of `package.Service.method`. */
export function clientCalls(configs, root = REPOSITORY) {
  const api = new API();
  try {
    const snapshot = api.createSnapshot({
      openProjects: Object.values(configs).map((config) => join(root, config)),
    });
    return Object.fromEntries(
      Object.entries(configs).map(([name, config]) => {
        const project = snapshot.getConfiguredProject(join(root, config));
        return [name, callsOf(project, root, dirname(config))];
      }),
    );
  } finally {
    api.close();
  }
}

/** One client's calls: from every file of its own, through the packages' declarations they reach. */
function callsOf(project, root, own) {
  const { program, checker } = project;
  const place = (path) => relative(root.toLowerCase(), path.toLowerCase());
  const files = program
    .getSourceFileNames()
    .filter((path) => {
      const at = relative(root, path);
      const shipped = at.startsWith(`${own}/src/`) || at.startsWith(`${own}/app/`);
      return (shipped || /^packages\/[^/]+\/src\//.test(at)) && !at.startsWith(GENERATED);
    })
    .filter((path) => !NOT_SHIPPED.test(path) && !path.endsWith(".d.ts"));

  /** By file and name, the part of the file that declares it. */
  const parts = new Map();
  const all = files.flatMap((path) => {
    const file = program.getSourceFile(path);
    const at = place(path);
    const imports = file.statements.filter(isImportDeclaration).flatMap(importedNames);
    const targets = (names) =>
      resolved(checker, names).map((symbol) => {
        const declared = symbol?.declarations[0]?.path;
        return declared && `${place(declared)}#${symbol.name}`;
      });
    const stands = targets(imports);
    const imported = new Map(imports.map((name, index) => [name.text, stands[index]]));
    return file.statements
      .filter((statement) => !isImportDeclaration(statement) && !isExportDeclaration(statement))
      .map((statement) => {
        const { names, methods, members } = namedIn(statement, imported);
        const part = {
          at,
          methods,
          reads: [
            ...names.map((name) => imported.get(name) ?? `${at}#${name}`),
            ...targets(members),
          ],
        };
        for (const name of declaredBy(statement)) parts.set(`${at}#${name}`, part);
        return part;
      });
  });

  const reached = new Set(all.filter(({ at }) => at.startsWith(`${own.toLowerCase()}/`)));
  // A set is walked with what is added to it on the way.
  for (const { reads } of reached)
    for (const read of reads) {
      const part = parts.get(read);
      if (part) reached.add(part);
    }

  const methods = [...reached].flatMap((part) => part.methods);
  return new Set(
    checker.getSymbolAtLocation(methods).flatMap((symbol, index) => {
      const declaration = symbol?.declarations[0];
      if (!declaration || !place(declaration.path).startsWith(GENERATED)) return [];
      const service = serviceOf(declaration.resolve());
      return service ? [`${service}.${methods[index].text}`] : [];
    }),
  );
}

const importedNames = ({ importClause }) => {
  if (!importClause) return [];
  const bindings = importClause.namedBindings;
  return [
    ...(importClause.name ? [importClause.name] : []),
    ...(!bindings
      ? []
      : isNamedImports(bindings)
        ? bindings.elements.map(({ name }) => name)
        : [bindings.name]),
  ];
};

/** What the imported names stand for, behind every re-export. */
const resolved = (checker, names) =>
  checker
    .getSymbolAtLocation(names)
    .map((symbol) =>
      symbol && symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
    );

function declaredBy(statement) {
  if (isVariableStatement(statement))
    return statement.declarationList.declarations.flatMap(({ name }) =>
      isIdentifier(name) ? [name.text] : name.elements.map((element) => element.name?.text),
    );
  return statement.name ? [statement.name.text] : [];
}

/**
 * The names a statement reads, the properties it reads (which may be methods of a service), and of
 * those the ones it reads of what is imported (`uploads.uploadBytes`, of `import * as uploads`).
 */
function namedIn(statement, imported) {
  const names = new Set();
  const methods = [];
  const members = [];
  const visit = (node) => {
    if (isPropertyAccessExpression(node)) {
      methods.push(node.name);
      if (isIdentifier(node.expression) && imported.has(node.expression.text))
        members.push(node.name);
      visit(node.expression);
    } else if (isPropertyAssignment(node)) visit(node.initializer);
    else {
      if (isIdentifier(node)) names.add(node.text);
      node.forEachChild(visit);
    }
  };
  visit(statement);
  return { names: [...names], methods, members };
}

/** `social.FriendService` of a method's declaration in `export const FriendService: GenService<{…}>`. */
function serviceOf(method) {
  // The method, the list of them, `GenService<…>`, the constant.
  const service = method?.parent?.parent?.parent;
  if (!service || !isVariableDeclaration(service)) return undefined;
  return `${service.getSourceFile().fileName.split(GENERATED)[1].split("/")[1]}.${service.name.text}`;
}

/** The differences without a reason, and the reasons without a difference, as lines. */
export function problems(calls, reasons) {
  const [[first, one], [second, other]] = Object.entries(calls);
  const lacking = { [second]: minus(one, other), [first]: minus(other, one) };
  return Object.entries(lacking).flatMap(([client, missing]) => {
    const named = new Set((reasons[client] ?? []).flatMap((entry) => entry.calls));
    const has = client === first ? second : first;
    return [
      ...missing
        .filter((call) => !covered(named, call))
        .map((call) => `${call}: ${has} calls it, ${client} does not`),
      ...[...named]
        .filter((call) => !missing.some((gone) => covered(new Set([call]), gone)))
        .map((call) => `${call}: ${client} no longer lacks it, take it out of ${LIST}`),
    ];
  });
}

const minus = (one, other) => [...one].filter((call) => !other.has(call)).sort();
/** A reason names a method, or a whole service (`admin.WalletAdminService.*`). */
const covered = (named, call) => named.has(call) || named.has(call.replace(/[^.]+$/, "*"));

const CLIENTS = { "the web": "apps/web/tsconfig.json", "the app": "apps/mobile/tsconfig.json" };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(join(REPOSITORY, GENERATED))) {
    console.error("client-calls: run `pnpm --filter @tokuly/api generate` first");
    process.exit(2);
  }
  const listing = process.argv.includes("--list");
  const reasons = listing ? {} : JSON.parse(readFileSync(join(REPOSITORY, LIST), "utf8"));
  const calls = clientCalls(CLIENTS);
  const found = problems(calls, reasons);
  for (const line of found) console.log(line);
  if (listing) process.exit(0);
  if (found.length > 0) {
    console.error(
      `\nWhat a person can do in one client they can do in the other (docs/product.md). Build it there too, or name the call in ${LIST} with its reason.`,
    );
    process.exit(1);
  }
  const [web, app] = Object.values(calls);
  console.log(
    `client-calls: ${web.size} calls of the web, ${app.size} of the app, every difference has its reason`,
  );
}
