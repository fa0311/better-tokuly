/**
 * Writes `src/routeTree.gen.ts`, which is not checked in, the way the dev server and `vite build` do: by
 * the Start plugin itself, so that the tree carries what the plugin adds (the router's registration, which
 * types `ssr.nonce` in `src/router.tsx`). Run before a type check in a checkout that has not been built.
 */
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  await server.pluginContainer.buildStart({});
} finally {
  await server.close();
}
if (!existsSync(resolve(root, "src/routeTree.gen.ts"))) {
  console.error("route-tree: src/routeTree.gen.ts was not written");
  process.exit(1);
}
