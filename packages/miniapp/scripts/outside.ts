/**
 * Builds a sample mini app the way a developer outside this repository does:
 * in a folder of its own, with the SDK as `pnpm pack` packs it for npm, not
 * the workspace's source. Used by the tests; nothing is installed or published.
 */
import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, realpath, rm, symlink } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { preview } from "vite";

const run = promisify(execFile);
const SDK = join(import.meta.dirname, "..");
const APPS = join(SDK, "../../apps");

export type Sample = "dates" | "five";

export interface Outside {
  /** The SDK as npm would hand it out. */
  sdk: string;
  /** Type-checks and builds a sample against it; its folder, with the site in `dist`. */
  build(sample: Sample, origins: string[]): Promise<string>;
  /** Builds a sample and serves the result with its own configuration, on a free port. */
  serve(sample: Sample, origins: string[]): Promise<Served>;
  remove(): Promise<void>;
}

export interface Served {
  /** `http://127.0.0.1:<port>`. */
  origin: string;
  close(): Promise<void>;
}

export async function outside(): Promise<Outside> {
  const root = await realpath(await mkdtemp(join(tmpdir(), "tokuly-miniapp-")));
  const modules = join(root, "node_modules");
  const sdk = join(modules, "@tokuly/miniapp");
  await mkdir(sdk, { recursive: true });
  await run("pnpm", ["pack", "--pack-destination", root], { cwd: SDK });
  const tarball = (await readdir(root)).find((name) => name.endsWith(".tgz"));
  if (!tarball) throw new Error("pnpm pack made no tarball");
  await run("tar", ["-xzf", join(root, tarball), "-C", sdk, "--strip-components=1"]);
  // What an install would fetch: the SDK's dependencies and the samples' tools.
  await mkdir(join(modules, "@scure"));
  for (const name of ["valibot", "@scure/base", "vite", "typescript"])
    await symlink(await realpath(join(SDK, "node_modules", name)), join(modules, name));

  const build = async (sample: Sample, origins: string[]) => {
    const folder = join(root, sample);
    await cp(join(APPS, `miniapp-${sample}`), folder, {
      recursive: true,
      filter: (path) => !/\/(node_modules|dist)$|\.test\.ts$/.test(path),
    });
    const env = { ...process.env, VITE_TOKULY_ORIGINS: origins.join(",") };
    const node = (script: string, argument: string) =>
      run(process.execPath, [join(modules, script), argument], { cwd: folder, env });
    await node("typescript/bin/tsc", "--noEmit");
    await node("vite/bin/vite.js", "build");
    return folder;
  };

  return {
    sdk,
    build,
    serve: async (sample, origins) => {
      const server = await preview({
        root: await build(sample, origins),
        logLevel: "warn",
        preview: { port: 0 },
      });
      const { port } = server.httpServer.address() as AddressInfo;
      return { origin: `http://127.0.0.1:${port}`, close: () => server.close() };
    },
    remove: () => rm(root, { recursive: true, force: true }),
  };
}
