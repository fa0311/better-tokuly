#!/usr/bin/env node
// Photographs every screen of the web in a seeded world and writes the gallery
// (docs/develop/testing.md#screenshot-gallery).
//
//   pnpm --filter @tokuly/web screens                       # every screen, phone and desktop
//   pnpm --filter @tokuly/web screens --only notes,chat     # areas, or globs over route files and addresses
//   pnpm --filter @tokuly/web screens --dark --run <name>   # dark; into $TOKULY_DEV_HOME/screens/<name>
//   pnpm --filter @tokuly/web screens --check               # the catalogue against the route files only
//   pnpm --filter @tokuly/web screens --gallery <dir>       # write a run's index.html again
//
// A run directory that exists keeps its world (`--run <name> --only <area>` shoots a part again
// into the same gallery). Other arguments go to Playwright (`--project=phone`, `--workers=2`).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogueProblems } from "./check.ts";
import { writeGallery } from "./gallery.ts";
import { routeFiles } from "./routes.ts";
import { newRunDir } from "./run-files.ts";
import { areas, unmatched } from "./select.ts";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const take = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  if (index < 0) return undefined;
  const [, value] = args.splice(index, 2);
  return value;
};
const flag = (name: string): boolean => {
  const index = args.indexOf(`--${name}`);
  if (index >= 0) args.splice(index, 1);
  return index >= 0;
};

if (flag("check")) {
  const problems = await catalogueProblems();
  for (const problem of problems) console.error(problem);
  console.error(
    problems.length ? `${problems.length} problems` : "the catalogue covers every route file",
  );
  process.exit(problems.length ? 1 : 0);
}

const galleryOnly = take("gallery");
if (galleryOnly) {
  const counts = writeGallery(resolve(galleryOnly));
  console.log(
    `${join(resolve(galleryOnly), "index.html")}: ${counts.screens} screens, ${counts.shots} shots, ${counts.marked} marked`,
  );
  process.exit(0);
}

const only: string[] = [];
for (let value = take("only"); value; value = take("only"))
  only.push(...value.split(",").filter(Boolean));
const nothing = only.length ? unmatched(only, await routeFiles()) : [];
if (nothing.length) {
  console.error(`--only ${nothing.join(", ")}: no screen; the areas are ${areas().join(", ")}`);
  process.exit(2);
}
const dark = flag("dark");
const run = take("run");
const dir = run && (isAbsolute(run) || existsSync(run)) ? resolve(run) : newRunDir(run);
console.error(`screens: ${dir}`);
const result = spawnSync(
  "pnpm",
  ["exec", "playwright", "test", "-c", "screens.config.ts", ...args],
  {
    cwd: web,
    stdio: "inherit",
    env: {
      ...process.env,
      TOKULY_SCREENS_DIR: dir,
      TOKULY_SCREENS_ONLY: only.join(","),
      TOKULY_SCREENS_DARK: dark ? "1" : "",
    },
  },
);
const counts = writeGallery(dir);
console.log(
  `${join(dir, "index.html")}: ${counts.screens} screens, ${counts.shots} shots, ${counts.marked} marked with a problem`,
);
process.exit(result.status ?? 1);
