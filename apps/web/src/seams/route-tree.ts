import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Generator, getConfig } from "@tanstack/router-generator";

/**
 * For unit tests: the routes of the web, from a route tree generated from `src/routes` by TanStack
 * Router's own generator. The app's `routeTree.gen.ts` exists only after a build or the dev server
 * and loads every page; it is not touched. `cache` names the test's own copy, since tests run side
 * by side.
 */
export async function routeTree(
  cache: string,
): Promise<{ ids: readonly string[]; fullPaths: readonly string[] }> {
  const root = fileURLToPath(new URL("../..", import.meta.url));
  // Under the project: the generator writes beside it and renames, which cannot cross file systems.
  const directory = join(root, "node_modules/.cache", cache);
  mkdirSync(directory, { recursive: true });
  const tree = join(directory, "routeTree.gen.ts");
  const config = getConfig(
    { routesDirectory: join(root, "src/routes"), generatedRouteTree: tree, disableLogging: true },
    root,
  );
  await new Generator({ config, root }).run();
  const generated = readFileSync(tree, "utf8");
  const keysOf = (name: string) => {
    const block = new RegExp(`export interface ${name} \\{([^}]*)\\}`).exec(generated)?.[1] ?? "";
    return [...block.matchAll(/^\s*'([^']+)':/gm)].map((match) => match[1] as string);
  };
  return { ids: keysOf("FileRoutesById"), fullPaths: keysOf("FileRoutesByFullPath") };
}

/** The address of a route's ID: a segment beginning with `_` is a layout, one ending in `_` leaves it. */
export const addressOf = (id: string): string =>
  id
    .replace(/\/_[^/]*/g, "")
    .replace(/_(?=\/|$)/g, "")
    .replace(/\/$/, "") || "/";
