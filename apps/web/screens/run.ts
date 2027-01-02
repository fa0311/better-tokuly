#!/usr/bin/env node
// Photographs every screen of the web in a seeded world and writes the gallery
// (docs/develop/testing.md#screenshot-gallery).
//
//   pnpm --filter @tokuly/web screens                       # every screen, phone and desktop
//   pnpm --filter @tokuly/web screens --only notes,chat     # areas, or globs over route files and addresses
//   pnpm --filter @tokuly/web screens --dark --run <name>   # dark; into $TOKULY_DEV_HOME/screens/<checkout>/<name>
//   pnpm --filter @tokuly/web screens --english             # in English; with --dark both at once
//   pnpm --filter @tokuly/web screens --still --project=phone   # fails on a screen that moves while it loads
//   pnpm --filter @tokuly/web screens --still --answers failed   # or none, fast, reversed: how the API answers
//   pnpm --filter @tokuly/web screens --words --project=phone   # fails on a screen whose address does not name its words
//   pnpm --filter @tokuly/web screens --check               # the catalogue against the route files only
//   pnpm --filter @tokuly/web screens --gallery <dir>       # write a run's index.html again
//   pnpm --filter @tokuly/web screens --world --run <name>  # only the seeded world (the app's capture asks for it)
//
// A run directory that exists keeps its world (`--run <name> --only <area>` shoots a part again
// into the same gallery). Other arguments go to Playwright (`--project=phone`, `--workers=2`).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { areasOf, helped, options, unmatched } from "../../../tools/screens/command.ts";
import { writeGallery } from "../../../tools/screens/gallery.ts";
import { ownServer, wrongDatabase } from "../../../tools/screens/own-server.ts";
import { newRunDir } from "../../../tools/screens/run-files.ts";
import { type Entry, isScreen, WEB_SCREENS } from "./catalogue.ts";
import { catalogueProblems } from "./check.ts";
import { routeFiles } from "./routes.ts";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
// Before anything is made, started or handed on to Playwright.
if (helped(args, new URL(import.meta.url))) process.exit(0);
const { take, flag, only: takeOnly } = options(args);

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

const only = takeOnly();
if (only.length) {
  const paths = new Map((await routeFiles()).map((route) => [route.file, route.path]));
  const screens = (Object.entries(WEB_SCREENS) as [string, Entry][]).flatMap(([file, entry]) =>
    isScreen(entry) ? [{ file, area: entry.area, path: paths.get(file) ?? "" }] : [],
  );
  const nothing = unmatched(only, screens);
  if (nothing.length) {
    console.error(
      `--only ${nothing.join(", ")}: no screen; the areas are ${areasOf(screens).join(", ")}`,
    );
    process.exit(2);
  }
}
const dark = flag("dark");
const english = flag("english");
const worldOnly = flag("world");
const still = flag("still");
const words = flag("words");
const answers = take("answers");
const run = take("run");
const dir = run && (isAbsolute(run) || existsSync(run)) ? resolve(run) : newRunDir(run);
console.error(`screens: ${dir}`);
// The address the browser tests' config opens.
const own = ownServer(process.env.TOKULY_WEB_URL ?? "http://localhost:3000");
if (own && !existsSync(join(dir, "world.json"))) {
  const problem = wrongDatabase(own, process.env.TOKULY_E2E_DATABASE_URL);
  if (problem) {
    console.error(`screens: nothing was seeded: ${problem}`);
    process.exit(1);
  }
}
const result = spawnSync(
  "pnpm",
  [
    "exec",
    "playwright",
    "test",
    "-c",
    "screens.config.ts",
    ...(worldOnly ? ["--project=phone"] : []),
    ...args,
  ],
  {
    cwd: web,
    stdio: "inherit",
    env: {
      ...process.env,
      // Where the accounts elsewhere are posted to: a server of one's own federates.
      TOKULY_E2E_API_URL: process.env.TOKULY_E2E_API_URL ?? own?.api,
      TOKULY_SCREENS_DIR: dir,
      TOKULY_SCREENS_ONLY: only.join(","),
      TOKULY_SCREENS_DARK: dark ? "1" : "",
      TOKULY_SCREENS_ENGLISH: english ? "1" : "",
      TOKULY_SCREENS_STILL: still ? "1" : "",
      TOKULY_SCREENS_WORDS: words ? "1" : "",
      TOKULY_SCREENS_ANSWERS: answers ?? "",
      TOKULY_SCREENS_WORLD: worldOnly ? "1" : "",
    },
  },
);
if (worldOnly || still || words) process.exit(result.status ?? 1);
const counts = writeGallery(dir);
console.log(
  `${join(dir, "index.html")}: ${counts.screens} screens, ${counts.shots} shots, ${counts.marked} marked with a problem`,
);
process.exit(result.status ?? 1);
