import { mkdtempSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Generator, getConfig, inferFullPath, type RouteNode } from "@tanstack/router-generator";

/** The web app's folder. */
export const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** A route file of `src/routes`, as TanStack Router reads it. */
export interface RouteFile {
  /** Relative to `src/routes`, as on disk (`_app/notes.$noteId.tsx`). */
  file: string;
  /** The address, with `$param` segments (`/notes/$noteId`). */
  path: string;
  /** Its parameters, in order. */
  params: string[];
  /** A route other routes render inside (a layout), not a page of its own. */
  layout: boolean;
}

/**
 * Every route file with its address, from the router's own generator (the same code that writes
 * `routeTree.gen.ts` at build time), so the catalogue never keeps a second list of addresses. The
 * generator writes a route tree as it runs; it goes to a temporary folder beside the app (a rename
 * across file systems fails) and is removed.
 */
export async function routeFiles(): Promise<RouteFile[]> {
  const scratch = mkdtempSync(join(webRoot, "node_modules", ".screens-routes-"));
  try {
    const config = getConfig(
      {
        routesDirectory: "./src/routes",
        generatedRouteTree: join(scratch, "routeTree.gen.ts"),
        tmpDir: join(scratch, "tmp"),
        disableLogging: true,
        target: "react",
      },
      webRoot,
    );
    let nodes: RouteNode[] = [];
    config.plugins = [
      {
        name: "screens",
        onRouteTreeChanged: ({ routeNodes }) => {
          nodes = routeNodes;
        },
      },
    ];
    await new Generator({ config, root: webRoot }).run();
    const parents = new Set(nodes.flatMap((node) => (node.parent ? [node.parent] : [])));
    return nodes
      .map((node) => {
        const path = inferFullPath(node);
        return {
          file: node.filePath,
          path,
          params: [...path.matchAll(/\$([A-Za-z]\w*)/g)].map((match) => match[1] ?? ""),
          layout: parents.has(node) || node._fsRouteType === "pathless_layout",
        };
      })
      .sort((a, b) => a.file.localeCompare(b.file));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
