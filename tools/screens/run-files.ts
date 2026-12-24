import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Where one run of the screenshot gallery lives, outside the repository:
 * `$TOKULY_DEV_HOME/screens/<checkout>/<run>/` (or `TOKULY_SCREENS_DIR`) with `world.json`, `routes.json`,
 * the shots under `shots/<client>/` (an image and a record per shot) and `index.html`. The checkout's
 * name is `tools/agent/scratch.sh name`, so runs of one name in two checkouts stay apart.
 */
export function runDir(): string {
  const dir = process.env.TOKULY_SCREENS_DIR;
  if (!dir)
    throw new Error("TOKULY_SCREENS_DIR is not set: run `pnpm --filter @tokuly/web screens`");
  return dir;
}

export function newRunDir(name?: string): string {
  const home = process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev");
  const run = name ?? new Date().toISOString().slice(0, 19).replaceAll(":", "").replace("T", "-");
  const checkout = execFileSync(join(import.meta.dirname, "../agent/scratch.sh"), ["name"], {
    cwd: import.meta.dirname,
    encoding: "utf8",
  }).trim();
  const dir = join(home, "screens", checkout, run);
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** What one shot recorded: the gallery reads these. */
export interface ShotRecord {
  /** `web-phone`, `web-desktop` or `app`. */
  client: string;
  /** The catalogue's id of the screen: the route file, `#variant` for one of several shots. */
  screen: string;
  area: string;
  viewer: string;
  /** The address asked for, and where the screen ended up. */
  url: string;
  finalUrl: string;
  /** The image, relative to the run directory. */
  image: string;
  /** For an app screen: the web route file it pairs with (docs/develop/mobile-parity.md). */
  pairsWith?: string;
  note?: string;
  problems: string[];
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  milliseconds: number;
}

/** A shot's file name: the screen id made safe for a path. */
export const shotName = (screen: string) =>
  screen.replace(/[^\w.$#-]+/g, "_").replaceAll("#", "--");

export function writeJson(file: string, value: unknown): void {
  writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
}

export function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}
