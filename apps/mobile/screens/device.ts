import { execFileSync, spawnSync } from "node:child_process";
import { type Bounds, pixelHash, wholePng } from "../../../tools/screens/screencap.ts";

export type { Bounds };

/**
 * The Android device the app's screens are photographed on, through `adb`: links, screenshots,
 * what is on screen and the JavaScript log. One device, the one `adb` talks to.
 */

export const APP_ID = "app.tokuly.mobile";

const adb = (args: string[], timeout = 30_000): Buffer =>
  execFileSync("adb", args, {
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });

/** A shell command on the device; its failure is an empty answer. */
function shell(command: string, timeout = 30_000): string {
  try {
    return adb(["shell", command], timeout).toString();
  } catch {
    return "";
  }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function installed(): boolean {
  return shell(`pm path ${APP_ID}`).includes("package:");
}

export function running(): boolean {
  return shell(`pidof ${APP_ID}`).trim() !== "";
}

let bar: Bounds | null | undefined;

/** Where the system's clock and signal are: they change by themselves, whatever the app does. */
function statusBar(): Bounds | null {
  if (bar === undefined) {
    const frame = /type=statusBars frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(
      shell("dumpsys window displays"),
    );
    const [left = 0, top = 0, right = 0, bottom = 0] = frame?.slice(1).map(Number) ?? [];
    bar = frame ? { left, top, right, bottom } : null;
  }
  return bar;
}

/**
 * Takes the screen until it is `whole`: a busy device cuts one off now and then. `null` where the
 * screen forbids screenshots (Android's secure flag, where a secret is shown): it gives nothing.
 */
function screencap<T>(args: string[], whole: (raw: Buffer) => T | null): T | null {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    let raw: Buffer;
    try {
      raw = adb(["exec-out", "screencap", ...args]);
    } catch {
      return null;
    }
    if (!raw.length) return null;
    const taken = whole(raw);
    if (taken !== null) return taken;
  }
  return null;
}

/**
 * A hash of what the app shows, which tells two moments apart: without the system's status bar,
 * and without `except` (a field with the cursor in it changes twice a second while nothing happens).
 * Every look at a screen that forbids screenshots is the same.
 */
export function look(except?: Bounds | null): string {
  return screencap([], (raw) => pixelHash(raw, [statusBar(), except])) ?? "";
}

/** The screen as a PNG; empty where the screen forbids screenshots. */
export function picture(): Buffer {
  return screencap(["-p"], (png) => (wholePng(png) ? png : null)) ?? Buffer.alloc(0);
}

/** The system's back: leaves the screen on top. With the keyboard up, the first one only closes that. */
export function back(): void {
  if (shell("dumpsys input_method").includes("mInputShown=true")) shell("input keyevent 4");
  shell("input keyevent 4");
}

/** Opens a link in the app, as a tap on it elsewhere would. */
export function openLink(link: string): void {
  shell(`am start -a android.intent.action.VIEW -d '${link.replaceAll("'", "%27")}' ${APP_ID}`);
}

/** What is on screen, as far as a tool can read it. */
export interface Seen {
  /** The `testID`s (React Native hands them to Android as resource ids). */
  ids: Set<string>;
  /** A skeleton or a spinner is in view: the screen is still loading. */
  loading: boolean;
  /** The text field the cursor is in. */
  typing: Bounds | null;
}

/**
 * Reads the screen's view hierarchy. `null` when the screen never went idle long enough to be
 * read (a video, an animation that loops).
 */
export function seen(): Seen | null {
  const done = shell("uiautomator dump /sdcard/tokuly-screens.xml 2>&1", 20_000);
  if (!done.includes("dumped")) return null;
  const xml = shell("cat /sdcard/tokuly-screens.xml");
  const ids = new Set<string>();
  let loading = false;
  let typing: Bounds | null = null;
  let height = Number.POSITIVE_INFINITY;
  for (const [node] of xml.matchAll(/<node [^>]*>/g)) {
    const id = /resource-id="([^"]*)"/.exec(node)?.[1] ?? "";
    const bounds = /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(node)?.slice(1).map(Number) ?? [];
    const [left = 0, top = 0, right = 0, bottom = 0] = bounds;
    // The first node is the window: its height is the screen's.
    if (height === Number.POSITIVE_INFINITY) height = bottom;
    if (id) ids.add(id);
    const inView = right > left && bottom > top && top < height && bottom > 0;
    if (inView && (id === "skeleton" || node.includes('class="android.widget.ProgressBar"')))
      loading = true;
    if (
      inView &&
      node.includes('class="android.widget.EditText"') &&
      node.includes('focused="true"')
    )
      typing = { left, top, right, bottom };
  }
  return { ids, loading, typing };
}

export function clearLog(): void {
  shell("logcat -c");
}

/** What the app's JavaScript logged as an error since the log was cleared. */
export function loggedErrors(): string[] {
  return shell("logcat -d -v raw -s ReactNativeJS:E")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("---------"))
    .slice(0, 12)
    .map((line) => line.slice(0, 400));
}

/**
 * The app's own language, without touching the device's (Android 13's per-app language): the app
 * reads it when its JavaScript starts, so it takes effect at the next `restart`.
 */
export function setAppLanguage(tag: string): void {
  shell(`cmd locale set-app-locales ${APP_ID} --user 0 --locales ${tag}`);
}

/** Whether the device is in its dark theme. */
export const night = (): boolean => shell("cmd uimode night").includes("yes");

export function setNight(on: boolean): void {
  shell(`cmd uimode night ${on ? "yes" : "no"}`);
}

/**
 * Stops the app and starts it again; its session stays. `devClientUrl` is where a development
 * build gets its JavaScript (the flows' `DEV_CLIENT_URL`); a release build starts by itself.
 */
export function restart(devClientUrl?: string): void {
  shell(`am force-stop ${APP_ID}`);
  if (devClientUrl) {
    openLink(devClientUrl);
    return;
  }
  const said = shell(
    `am start -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${APP_ID}/.MainActivity`,
  );
  if (!said.startsWith("Starting") || said.includes("Error"))
    throw new Error(`the app did not start: ${said}`);
}

/** Waits until one of `ids` is on screen; returns it, or `null` after `timeout`. */
export async function waitForId(ids: string[], timeout: number): Promise<string | null> {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const shown = seen();
    const found = ids.find((id) => shown?.ids.has(id));
    if (found) return found;
    await sleep(1000);
  }
  return null;
}

/** Runs a Maestro flow of `screens/`; `env` are its variables. Returns whether it passed. */
export function maestro(flow: string, env: Record<string, string | undefined>): boolean {
  const args = ["test", flow];
  for (const [name, value] of Object.entries(env))
    if (value) args.push("--env", `${name}=${value}`);
  return spawnSync("maestro", args, { stdio: "inherit" }).status === 0;
}
