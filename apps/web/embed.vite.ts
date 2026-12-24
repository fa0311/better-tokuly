import { readFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";
import { fileURLToPath } from "node:url";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { build, type Plugin } from "vite";
import type { EmbedAssets } from "./src/embed/page";

/**
 * The players on other sites (`src/embed`) are a build of their own inside the app's: they share source
 * with the app and none of its chunks, so what the app loads never reaches a page somebody else owns,
 * and a chunk is never split to suit both. The files land beside the app's under `/assets/embed/`; the
 * server learns their names from `virtual:embed-assets`. `scripts/startup-size.mjs` holds their size.
 */
const NAMES = "virtual:embed-assets";
const RESOLVED = `\0${NAMES}`;
const FOLDER = "assets/embed";
const ENTRY = "src/embed/entry.ts";
const STYLE = "src/embed/embed.css";

/** In development Vite serves the sources, and React's refresh has to be there before a component. */
const DEVELOPMENT: EmbedAssets = {
  entry: `/${ENTRY}`,
  style: `/${STYLE}`,
  preamble: viteReact.preambleCode.replace("__BASE__", "/"),
};

interface Built {
  names: EmbedAssets;
  files: Map<string, string | Uint8Array>;
}

/** A component whose classes the stylesheet does not collect would be drawn without them, unseen by a test. */
function checkStyled(root: string, modules: Iterable<string>): void {
  const style = join(root, STYLE);
  const sources = [...readFileSync(style, "utf8").matchAll(/^@source "(.+)";$/gm)].map((match) =>
    join(dirname(style), match[1] ?? ""),
  );
  const missing = [...modules]
    .map((id) => id.split("?")[0] ?? id)
    .filter((id) => id.startsWith(join(root, "src")) && id.endsWith(".tsx"))
    .filter((id) => !sources.some((source) => matchesGlob(id, source)));
  if (missing.length > 0)
    throw new Error(`Name these in an @source of ${STYLE}: ${missing.join(", ")}`);
}

async function buildEmbed(): Promise<Built> {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const output = await build({
    root,
    configFile: false,
    logLevel: "warn",
    base: `/${FOLDER}/`,
    publicDir: false,
    resolve: { tsconfigPaths: true },
    plugins: [tailwindcss(), viteReact(), babel({ presets: [reactCompilerPreset()] })],
    build: {
      write: false,
      assetsDir: "",
      modulePreload: false,
      rolldownOptions: { input: { entry: ENTRY, embed: STYLE } },
    },
  });
  if (Array.isArray(output) || !("output" in output))
    throw new Error("The embed's build gave no single output.");
  checkStyled(
    root,
    output.output.flatMap((file) => (file.type === "chunk" ? file.moduleIds : [])),
  );
  const files: Built["files"] = new Map();
  let entry: string | undefined;
  let style: string | undefined;
  for (const file of output.output) {
    if (file.type === "chunk") {
      if (file.isEntry && file.name === "entry") entry = file.fileName;
      files.set(file.fileName, file.code);
    } else {
      if (file.fileName.endsWith(".css")) {
        if (style) throw new Error(`The embed has two stylesheets: ${style}, ${file.fileName}.`);
        style = file.fileName;
      }
      files.set(file.fileName, file.source);
    }
  }
  if (!entry || !style) throw new Error("The embed's build has no entry or no stylesheet.");
  return { names: { entry: `/${FOLDER}/${entry}`, style: `/${FOLDER}/${style}` }, files };
}

export function embedBuild(): Plugin {
  let serving = false;
  // The client's build carries the files and the server's their names: both from one build.
  let built: Promise<Built> | undefined;
  const once = () => {
    built ??= buildEmbed();
    return built;
  };
  return {
    name: "tokuly-embed",
    configResolved(config) {
      serving = config.command === "serve";
    },
    resolveId: (id) => (id === NAMES ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return undefined;
      return `export const assets = ${JSON.stringify(serving ? DEVELOPMENT : (await once()).names)};`;
    },
    async generateBundle() {
      if (this.environment.name !== "client") return;
      for (const [name, source] of (await once()).files)
        this.emitFile({ type: "asset", fileName: `${FOLDER}/${name}`, source });
    },
  };
}
