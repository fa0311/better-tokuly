import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type ShotRecord, shotFiles, writeJson } from "../../../tools/screens/run-files.ts";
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

/**
 * Looks at the screen until it is the same `count` times in a row, or `by`; `except` as in
 * `device.look`. A look takes a second and more on a busy machine: whatever the time, there are
 * enough of them for a screen that changed once to be seen at rest after it.
 */
async function still(
  count: number,
  by: number,
  except?: device.Bounds | null,
): Promise<{ look: string; still: boolean }> {
  let look = device.look(except);
  let alike = 1;
  for (let looks = 1; alike < count && (Date.now() < by || looks < 2 * count); looks += 1) {
    await device.sleep(350);
    const next = device.look(except);
    alike = next === look ? alike + 1 : 1;
    look = next;
  }
  return { look, still: alike >= count };
}

/**
 * Opens one screen by its link over the screen the app is on, waits until it has settled,
 * photographs it, writes what it saw, and goes back. Settled: the same three times in a row, the
 * field with the cursor left out, and no skeleton or spinner in view (`moving` screens get a few
 * seconds instead).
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
  const before = (await still(2, Date.now() + 4000)).look;
  const started = Date.now();
  device.clearLog();
  device.openLink(link);
  let changed = false;
  const changeBy = Date.now() + 8000;
  while (!changed && Date.now() < changeBy) {
    await device.sleep(300);
    changed = device.look() !== before;
  }
  let seen: device.Seen | null = null;
  let png: Buffer | undefined;
  if (shot.screen.moving) {
    await device.sleep(shot.screen.moving === true ? 4000 : shot.screen.moving);
    // At once: reading what is on the screen takes seconds, and the screen may be over by then.
    png = device.picture();
    seen = device.seen();
  } else {
    const settleBy = Date.now() + 25_000;
    for (;;) {
      // A few seconds at a time: a field that takes the cursor meanwhile is left out of the next look.
      const rested = await still(3, Date.now() + 4000, seen?.typing);
      seen = device.seen();
      if (rested.still && seen && !seen.loading) break;
      if (Date.now() >= settleBy) {
        problems.push(
          seen?.loading
            ? "still loading after 25 s (a skeleton or spinner in view)"
            : rested.still
              ? "what is on the screen could not be read for 25 s (something on it never rests)"
              : "still moving after 25 s (an animation that loops)",
        );
        break;
      }
      await device.sleep(500);
    }
  }
  png ??= device.picture();
  const ids = seen?.ids;
  // A slow screen may have come up while it settled.
  changed ||= device.look() !== before;
  // The app rests on the map or the welcome screen between shots: their own link changes nothing.
  const own = `${idOf(shot.file)}-screen`;
  if (!changed && !(own in ELSEWHERE && ids?.has(own)))
    problems.push("the screen did not change after the link");
  if (!device.running()) problems.push("the app stopped");
  if (ids?.has("screen-error")) problems.push("the screen threw (its error screen shows)");
  if (ids?.has("web-failed")) problems.push("the web screen failed to load");
  for (const [id, what] of Object.entries(ELSEWHERE))
    if (ids?.has(id) && id !== own) problems.push(what);
  if (!png.length && !shot.screen.secure) problems.push("the device gave no picture");
  const consoleErrors = device.loggedErrors();
  if (consoleErrors.length) problems.push(`${consoleErrors.length} logged errors`);
  const files = shotFiles("app", shot.id);
  mkdirSync(dirname(join(dir, files.record)), { recursive: true });
  if (png.length) writeFileSync(join(dir, files.image), png);
  const web =
    typeof shot.screen.web === "function" ? shot.screen.web(shot.variant) : shot.screen.web;
  const record: ShotRecord = {
    client: "app",
    screen: shot.id,
    area: shot.screen.area,
    viewer: shot.screen.viewer,
    url: link,
    finalUrl: ids ? [...ids].filter((id) => id.endsWith("-screen")).join(", ") || link : link,
    image: png.length ? files.image : "",
    secure: shot.screen.secure,
    pairsWith: web,
    note: shot.screen.note,
    problems,
    consoleErrors,
    pageErrors: [],
    failedRequests: [],
    milliseconds: Date.now() - started,
  };
  writeJson(join(dir, files.record), record);
  device.back();
  return record;
}

/** `(auth)/welcome.tsx` → `welcome`: what the `testID` of the screens in `ELSEWHERE` starts with. */
const idOf = (file: string) =>
  file
    .replace(/\.tsx?$/, "")
    .split("/")
    .pop() ?? "";
