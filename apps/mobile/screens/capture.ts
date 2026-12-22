import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ShotRecord, shotName, writeJson } from "../../../tools/screens/run-files.ts";
import type { World } from "../../../tools/screens/world.ts";
import type { Screen } from "./catalogue.ts";
import * as device from "./device.ts";
import type { ScreenFile } from "./routes.ts";

/** One shot to take: a screen of the catalogue, or one of its variants. */
export interface Shot {
  /** The screen file, `#variant` for one of several shots. */
  id: string;
  file: string;
  screen: Screen;
  variant: string;
}

/** The link that opens a shot's screen in the world: the app's own scheme, the file's address, the world's values. */
export function linkOf(
  world: World,
  route: ScreenFile,
  shot: Shot,
): { link: string; missing: string[] } {
  const values = shot.screen.params?.(world, shot.variant) ?? {};
  let path = route.path;
  for (const param of route.params)
    path = path.replace(`[${param}]`, encodeURIComponent(values[param] ?? ""));
  const search = shot.screen.search?.(world, shot.variant);
  const missing = route.params.filter((param) => !values[param]).map((param) => `[${param}]`);
  // A query that ends in `=`: the world has nothing for it.
  if (search && /=(&|$)/.test(search)) missing.push(`?${search}`);
  return { link: `tokuly://${path.slice(1)}${search ? `?${search}` : ""}`, missing };
}

/** Where someone lands when their screen could not be shown, by the `testID` of that screen. */
const ELSEWHERE: Record<string, string> = {
  "map-screen": "ended on the map",
  "welcome-screen": "ended signed out, on the welcome screen",
};

/** Takes frames until `count` in a row are alike, or `by`; returns the last and whether they were. */
async function still(
  first: ReturnType<typeof device.frame>,
  count: number,
  by: number,
): Promise<{ frame: ReturnType<typeof device.frame>; still: boolean }> {
  let current = first;
  let alike = 1;
  while (alike < count && Date.now() < by) {
    await device.sleep(350);
    const next = device.frame();
    alike = next.hash === current.hash ? alike + 1 : 1;
    current = next;
  }
  return { frame: current, still: alike >= count };
}

/**
 * Opens one screen by its link over the screen the app is on, waits until it has settled,
 * photographs it, writes what it saw, and goes back. Settled: three frames alike and no skeleton
 * or spinner in view (`moving` screens get a few seconds instead).
 */
export async function shoot(
  dir: string,
  world: World,
  route: ScreenFile,
  shot: Shot,
): Promise<ShotRecord> {
  const problems: string[] = [];
  const { link, missing } = linkOf(world, route, shot);
  if (missing.length) problems.push(`the world has no value for ${missing.join(", ")}`);
  // The screen before has come to rest: a change from here on is the link's.
  const before = (await still(device.frame(), 2, Date.now() + 4000)).frame.hash;
  const started = Date.now();
  device.clearLog();
  device.openLink(link);
  let current = device.frame();
  const changeBy = Date.now() + 8000;
  while (current.hash === before && Date.now() < changeBy) {
    await device.sleep(300);
    current = device.frame();
  }
  if (current.hash === before) problems.push("the screen did not change after the link");
  let seen: device.Seen | null = null;
  if (shot.screen.moving) {
    await device.sleep(4000);
    current = device.frame();
    seen = device.seen();
  } else {
    const settleBy = Date.now() + 25_000;
    for (;;) {
      const rested = await still(current, 3, settleBy);
      current = rested.frame;
      seen = device.seen();
      if (rested.still && !seen?.loading) break;
      if (Date.now() >= settleBy) {
        problems.push(
          seen?.loading
            ? "still loading after 25 s (a skeleton or spinner in view)"
            : "still moving after 25 s (an animation that loops)",
        );
        break;
      }
      await device.sleep(500);
      current = device.frame();
    }
  }
  const ids = seen?.ids;
  if (!device.running()) problems.push("the app stopped");
  if (ids?.has("screen-error")) problems.push("the screen threw (its error screen shows)");
  if (ids?.has("web-failed")) problems.push("the web screen failed to load");
  for (const [id, what] of Object.entries(ELSEWHERE))
    if (ids?.has(id) && id !== `${idOf(shot.file)}-screen`) problems.push(what);
  if (!current.png.length && !shot.screen.secure) problems.push("the device gave no picture");
  const consoleErrors = device.loggedErrors();
  if (consoleErrors.length) problems.push(`${consoleErrors.length} logged errors`);
  const folder = join(dir, "shots", "app");
  mkdirSync(folder, { recursive: true });
  const name = shotName(shot.id);
  if (current.png.length) writeFileSync(join(folder, `${name}.png`), current.png);
  const web =
    typeof shot.screen.web === "function" ? shot.screen.web(shot.variant) : shot.screen.web;
  const record: ShotRecord = {
    client: "app",
    screen: shot.id,
    area: shot.screen.area,
    viewer: shot.screen.viewer,
    url: link,
    finalUrl: ids ? [...ids].filter((id) => id.endsWith("-screen")).join(", ") || link : link,
    image: current.png.length ? `shots/app/${name}.png` : "",
    pairsWith: web,
    note: shot.screen.note,
    problems,
    consoleErrors,
    pageErrors: [],
    failedRequests: [],
    milliseconds: Date.now() - started,
  };
  writeJson(join(folder, `${name}.json`), record);
  device.back();
  return record;
}

/** `(auth)/welcome.tsx` → `welcome`: what the `testID` of the screens in `ELSEWHERE` starts with. */
const idOf = (file: string) =>
  file
    .replace(/\.tsx?$/, "")
    .split("/")
    .pop() ?? "";
