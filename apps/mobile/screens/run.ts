#!/usr/bin/env node
// Photographs every screen of the app on an Android device, in the gallery's seeded world, and
// writes the gallery (docs/develop/testing.md#screenshot-gallery).
//
//   pnpm --filter @tokuly/mobile screens --run <name>             # every screen, beside the web's shots of that run
//   pnpm --filter @tokuly/mobile screens --run <name> --only chat # areas, or globs over screen files and addresses
//   pnpm --filter @tokuly/mobile screens --run <name> --english --dark   # in English, in the dark theme, or in one of them
//   pnpm --filter @tokuly/mobile screens --check                  # the catalogue against the files of app/ only
//
// The app is installed on the device `adb` talks to and reaches the server the world is on; a
// development build takes its JavaScript from `DEV_CLIENT_URL`, as the Maestro flows do. A run
// directory without a world gets one from the web's command (`TOKULY_WEB_URL` names the server).
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { areasOf, helped, options, unmatched, wanted } from "../../../tools/screens/command.ts";
import { writeGallery } from "../../../tools/screens/gallery.ts";
import { newRunDir, outcome, readJson, shotFiles } from "../../../tools/screens/run-files.ts";
import type { World } from "../../../tools/screens/world.ts";
import { type Shot, shoot } from "./capture.ts";
import { APP_SCREENS, type Entry, isScreen } from "./catalogue.ts";
import { catalogueProblems } from "./check.ts";
import * as device from "./device.ts";
import { appRoot, screenFiles } from "./routes.ts";

const args = process.argv.slice(2);
// Before anything is made or started.
if (helped(args, new URL(import.meta.url))) process.exit(0);
const { take, flag, only: takeOnly } = options(args);

if (flag("check")) {
  const problems = catalogueProblems();
  for (const problem of problems) console.error(problem);
  if (problems.length) console.error(`${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
}

const routes = new Map(screenFiles().map((route) => [route.file, route]));
const all: Shot[] = (Object.entries(APP_SCREENS) as [string, Entry][]).flatMap(([file, entry]) =>
  isScreen(entry)
    ? (entry.variants ?? [""]).map((variant) => ({
        id: variant ? `${file}#${variant}` : file,
        file,
        screen: entry,
        variant,
      }))
    : [],
);
const selectable = all.map(({ file, screen }) => ({
  file,
  area: screen.area,
  path: routes.get(file)?.path ?? "",
}));
const english = flag("english");
const dark = flag("dark");
const only = takeOnly();
const nothing = unmatched(only, selectable);
if (nothing.length) {
  console.error(
    `--only ${nothing.join(", ")}: no screen; the areas are ${areasOf(selectable).join(", ")}`,
  );
  process.exit(2);
}
const shots = all.filter((_, index) =>
  wanted(only, selectable[index] ?? { file: "", area: "", path: "" }),
);

const run = take("run");
const dir = run && (isAbsolute(run) || existsSync(run)) ? resolve(run) : newRunDir(run);
console.error(`screens: ${dir}`);
if (!existsSync(join(dir, "world.json"))) {
  // The world is made with the browser tests' helpers, which are the web's.
  const seeded = spawnSync(
    "pnpm",
    ["--filter", "@tokuly/web", "screens", "--world", "--run", dir],
    {
      cwd: appRoot,
      stdio: "inherit",
    },
  );
  if (seeded.status !== 0 || !existsSync(join(dir, "world.json"))) {
    console.error("screens: no world; see the web's command above");
    process.exit(1);
  }
}
const world = readJson<World>(join(dir, "world.json"));

if (!device.installed()) {
  console.error(`screens: ${device.APP_ID} is not installed on the device adb talks to`);
  process.exit(1);
}
const devClientUrl = process.env.DEV_CLIENT_URL;
const started = Date.now();
let marked = 0;

// What an earlier run into this gallery took is not this one's: without this, a run that takes
// nothing would count its pictures.
for (const { id } of shots)
  for (const file of Object.values(shotFiles("app", id))) rmSync(join(dir, file), { force: true });

/** Starts the app again (in the language of the run from the first start on) and waits for the screen it opens on. */
async function fresh(opensOn: string): Promise<boolean> {
  device.restart(devClientUrl);
  const shown = await device.waitForId([opensOn], 120_000);
  if (!shown) console.error(`screens: the app did not open on ${opensOn}`);
  // Let what the first screen loads arrive before a link goes over it.
  await device.sleep(2000);
  return shown !== null;
}

/** Shoots `part` with the app started afresh; stops where the app no longer opens. */
async function shootAll(part: Shot[], opensOn: string): Promise<void> {
  if (!part.length || !(await fresh(opensOn))) return;
  let since = 0;
  for (const shot of part) {
    const route = routes.get(shot.file);
    if (!route) continue;
    // A screen that kept the system's back stays under the next ones: every so often, and after
    // a crash, the app starts over.
    if (since >= 40 || !device.running()) {
      if (!(await fresh(opensOn))) return;
      since = 0;
    }
    since += 1;
    const record = await shoot(dir, world, route, shot);
    if (record.problems.length) marked += 1;
    console.error(
      `${record.problems.length ? "!" : "."} ${shot.id} ${Math.round(record.milliseconds / 100) / 10} s` +
        (record.problems.length ? `: ${record.problems.join("; ")}` : ""),
    );
  }
}

// Afresh and signed out: the welcome screen, then the device's own language for the app.
if (!device.maestro(join(appRoot, "screens", "launch.yaml"), { DEV_CLIENT_URL: devClientUrl })) {
  console.error("screens: the app did not launch");
  process.exit(1);
}
device.setAppLanguage(english ? "en-US" : "ja-JP");
// An app without a choice of its own follows the device's theme.
const nightBefore = device.night();
device.setNight(dark);
const guests = shots.filter((shot) => shot.screen.viewer === "guest");
const members = shots.filter((shot) => shot.screen.viewer !== "guest");
await shootAll(guests, "welcome-screen");
if (members.length) {
  const signedIn = device.maestro(join(appRoot, "screens", "sign-in.yaml"), {
    ACCOUNT: world.me.handle,
    PASSWORD: world.password,
  });
  if (signedIn) await shootAll(members, "map-screen");
  else console.error(`screens: could not sign in as ${world.me.handle}`);
}

device.setNight(nightBefore);

const counts = writeGallery(dir);
const { pictures, missing } = outcome(
  dir,
  "app",
  shots.map(({ id }) => id),
);
const seconds = Math.round((Date.now() - started) / 1000);
console.log(
  `${join(dir, "index.html")}: ${pictures} pictures of ${shots.length} app screens in ${Math.floor(seconds / 60)} min ${seconds % 60} s, ${marked} marked with a problem; the gallery has ${counts.screens} screens, ${counts.shots} pictures`,
);
if (missing.length) {
  console.error(`screens: no picture of ${missing.length}: ${missing.join(", ")}`);
  process.exit(1);
}
