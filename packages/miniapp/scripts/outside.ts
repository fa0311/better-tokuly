/**
 * Builds a sample mini app the way a developer outside this repository does:
 * in a folder of its own, with the SDK as `pnpm pack` packs it, not the
 * workspace's source. Used by the tests; nothing is installed or published.
 */
import { type ExecFileOptions, execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { promisify } from "node:util";
import { preview } from "vite";

const execute = promisify(execFile);
const SDK = join(import.meta.dirname, "..");
const REPO = join(SDK, "../..");
const APPS = join(REPO, "apps");

/** Runs a tool; when it fails, the error has what it said (a compiler writes its errors to stdout). */
async function run(command: string, args: string[], options: ExecFileOptions = {}): Promise<void> {
  try {
    await execute(command, args, options);
  } catch (error) {
    const { message, stdout } = error as Error & { stdout?: string };
    throw new Error([message, stdout].filter(Boolean).join("\n"), { cause: error });
  }
}

/**
 * The SDK's folder again, in a copy of what the workspace has for building it. Packing empties `dist`
 * and builds it: two test workers packing one folder would hand out a package without its files.
 */
async function copyOfSdk(root: string): Promise<string> {
  const workspace = join(root, "workspace");
  // The build reads the sources of `@tokuly/api` beside the SDK (`tsconfig.build.json`). pnpm's links are
  // relative: taken as they are, those of the copy lead to the copy.
  for (const name of ["api", "miniapp"]) {
    const from = join(REPO, "packages", name);
    await cp(from, join(workspace, "packages", name), {
      recursive: true,
      verbatimSymlinks: true,
      filter: (path) => relative(from, path) !== "dist",
    });
  }
  await symlink(join(REPO, "node_modules"), join(workspace, "node_modules"));
  // `pnpm-workspace.yaml` has the versions `catalog:` stands for; the licence goes into the package.
  for (const name of ["package.json", "pnpm-workspace.yaml", "tsconfig.base.json", "LICENSE"]) {
    await cp(join(REPO, name), join(workspace, name));
  }
  return join(workspace, relative(REPO, SDK));
}

export type Sample = "dates" | "five";

export interface Outside {
  /** The SDK as it is handed out. */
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
  await run("pnpm", ["pack", "--pack-destination", root], { cwd: await copyOfSdk(root) });
  const tarball = (await readdir(root)).find((name) => name.endsWith(".tgz"));
  if (!tarball) throw new Error("pnpm pack made no tarball");
  await run("tar", ["-xzf", join(root, tarball), "-C", sdk, "--strip-components=1"]);
  // What an install would fetch: the SDK's dependencies and the samples' tools.
  const { dependencies } = JSON.parse(await readFile(join(sdk, "package.json"), "utf8"));
  for (const name of [...Object.keys(dependencies), "vite", "typescript"]) {
    await mkdir(dirname(join(modules, name)), { recursive: true });
    await symlink(await realpath(join(SDK, "node_modules", name)), join(modules, name));
  }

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
