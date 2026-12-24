import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";

import { nitro } from "nitro/vite";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { embedBuild } from "./embed.vite.ts";

/**
 * The browser only ever talks to the web origin. `/api/*` (Connect RPC),
 * `/media/*` (object storage), `/tiles/*` (map tiles) and `/map-assets/*`
 * (map fonts and icons) are forwarded by the server's route rules, both in
 * development and when the built server runs without an edge proxy in front
 * of it. Behind the production edge proxy the same paths are routed before
 * they reach this server.
 */
const api = process.env.TOKULY_DEV_API_URL ?? "http://127.0.0.1:8081";
const media = process.env.TOKULY_DEV_MEDIA_URL ?? "http://127.0.0.1:9000/tokuly-media";
const tiles = process.env.TOKULY_DEV_TILES_URL ?? "http://127.0.0.1:8090";
const mapAssets =
  process.env.TOKULY_DEV_MAP_ASSETS_URL ?? "https://protomaps.github.io/basemaps-assets";

/**
 * The router's generated route modules import its `lazyRouteComponent`, which
 * reloads the document when a route chunk is missing. Offline that loses the
 * app to the offline page, so the generated import is pointed at the app's
 * copy without the reload (`lib/lazy-route-component.tsx`).
 */
function withoutRouterReload() {
  return {
    name: "tokuly-without-router-reload",
    enforce: "post" as const,
    transform(code: string, id: string) {
      if (!id.replaceAll("\\", "/").includes("/src/routes/")) return;
      const replaced = code.replace(
        /import\s*{\s*lazyRouteComponent\s*}\s*from\s*(["'])@tanstack\/react-router\1\s*;?/,
        'import { lazyRouteComponent } from "#/lib/lazy-route-component";',
      );
      if (replaced !== code) return { code: replaced, map: null };
      if (code.includes("lazyRouteComponent"))
        throw new Error(`TanStack Router's lazyRouteComponent import changed shape in ${id}`);
      return undefined;
    },
  };
}

/**
 * Connect's browser transport carries streams from the client over a WebSocket, 4 kB in every page.
 * No call of this API streams from the client (a watch is a server stream over `fetch`; what an app
 * sends live goes through `packages/realtime`), and nothing in the transport's options leaves it
 * out. A call that needs it says so by its error: take this away then.
 */
function withoutClientStreams() {
  return {
    name: "tokuly-without-client-streams",
    transform(code: string, id: string) {
      if (!id.replaceAll("\\", "/").endsWith("/connect-web/dist/esm/connect-transport.js")) return;
      const replaced = code.replace(
        'import { webSocketStream } from "./connect-websocket.js";',
        'const webSocketStream = () => { throw new Error("streams from the client are left out of the build (vite.config.ts)"); };',
      );
      if (replaced === code) throw new Error(`Connect's transport changed shape in ${id}`);
      return { code: replaced, map: null };
    },
  };
}

/**
 * The browser code's source maps, for the operator's error tracker (`tools/upload-source-maps.sh`):
 * they go into a folder of their own beside `.output`, never into what the server hands out, and
 * no file names its map. `release` in it is the build as its error reports name it, the entry
 * chunk's file name (`src/lib/client-errors-send.ts`).
 */
function keepSourceMaps(): Plugin {
  const folder = fileURLToPath(new URL(".source-maps", import.meta.url));
  return {
    name: "tokuly-keep-source-maps",
    apply: "build",
    applyToEnvironment: (environment) => environment.name === "client",
    configEnvironment: (name) =>
      name === "client" ? { build: { sourcemap: "hidden" as const } } : undefined,
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        rmSync(folder, { recursive: true, force: true });
        for (const [name, file] of Object.entries(bundle)) {
          if (file.type === "chunk") {
            if (file.isEntry) write("release", `tokuly-web@${file.fileName.split("/").at(-1)}\n`);
          } else if (name.endsWith(".map")) {
            write(name, file.source);
            delete bundle[name];
          }
        }
      },
    },
  };
  function write(name: string, content: string | Uint8Array) {
    const path = join(folder, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

/**
 * The workspace packages are source the app imports from outside its root.
 * Vite watches such a file only by its own path once it is imported, and a
 * file that is gone for a moment (a `git pull` or a checkout takes it away
 * and writes it again) drops out of that watch for good: the server went on
 * serving what it had transformed before (old strings, raw keys for new
 * ones) until it was restarted. Their folders are watched as folders, as the
 * root is, so a file that comes back is seen.
 */
function watchWorkspacePackages() {
  return {
    name: "tokuly-watch-workspace-packages",
    configureServer(server: { watcher: { add(path: string): unknown } }) {
      server.watcher.add(fileURLToPath(new URL("../../packages", import.meta.url)));
    },
  };
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Its package has no `exports`, so Node loads the UMD file and finds no named exports; the
  // development server then fails every page that reaches `@tokuly/core`'s polyline helper.
  // Bundled, Vite reads the package's ES module, as the production build does.
  ssr: { noExternal: ["@googlemaps/polyline-codec"] },
  // Module workers (the map's tile worker).
  worker: { format: "es" },
  // Fonts stay files: inlined into the stylesheet, every page would download
  // the small subsets of every weight before it renders.
  build: {
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    // Every dynamic import carried the list of chunks to fetch with it, and the entry the lists of
    // all routes (and every chunk's name): a third of the root, growing with each route (#696). A
    // route's chunk now brings only its styles along and loads the scripts it imports as it runs;
    // the router fetches a route when a link is pointed at (`defaultPreload: "intent"`), the first
    // page's chunks come from the server's manifest, and the service worker keeps them all. What
    // every signed-in page loads at once (its background features, the hub's cards and badges)
    // still fetches its chunks side by side.
    modulePreload: {
      resolveDependencies: (file, deps) =>
        /(^|\/)(background|hub-card|badges)-[^/]*\.js$/.test(file)
          ? deps
          : deps.filter((dep) => dep.endsWith(".css")),
    },
  },
  plugins: [
    tailwindcss(),
    nitro({
      routeRules: {
        "/api/**": { proxy: `${api}/**` },
        "/media/**": { proxy: `${media}/**` },
        "/tiles/**": { proxy: `${tiles}/**` },
        "/map-assets/**": { proxy: `${mapAssets}/**` },
      },
    }),
    tanstackStart(),
    withoutRouterReload(),
    withoutClientStreams(),
    watchWorkspacePackages(),
    keepSourceMaps(),
    embedBuild(),
    // The service worker (`sw/sw.ts`) is built with the app, on Workbox: `/sw.js`. Nothing is
    // precached (its offline page is stored at install, best-effort). The app registers it itself
    // (`features/pwa/service-worker.ts`) and keeps its own manifest (`public/`).
    VitePWA({
      strategies: "injectManifest",
      srcDir: "sw",
      filename: "sw.ts",
      injectRegister: false,
      manifest: false,
      // Next to the client build's files (TanStack Start's output).
      outDir: ".output/public",
      injectManifest: { injectionPoint: undefined },
    }),
    viteReact(),
    // React Compiler: memoizes components automatically, so the code has no manual useMemo/useCallback.
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
