import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { type Page, test } from "@playwright/test";
import { signInAs } from "../e2e/support";
import { type Entry, isScreen, type Screen, WEB_SCREENS } from "./catalogue";
import type { RouteFile } from "./routes";
import { readJson, runDir, type ShotRecord, shotName, writeJson } from "./run-files";
import { asAccount, renewals, type World } from "./world";

/**
 * One test per screen of the catalogue and per project (phone, desktop): opens it as its viewer in
 * the seeded world, waits until it has settled, photographs it and writes what it saw. A broken
 * screen is photographed and marked; the test passes either way, so one screen never stops the run.
 */

const dir = runDir();
const seeded = readJson<World>(join(dir, "world.json"));
const routes = new Map(readJson<RouteFile[]>(join(dir, "routes.json")).map((r) => [r.file, r]));
const dark = process.env.TOKULY_SCREENS_DARK === "1";

/** `--only`: areas (`notes`) or globs over route files and addresses (`_app/notes.*`, `/notes/*`). */
const only = (process.env.TOKULY_SCREENS_ONLY ?? "").split(",").filter(Boolean);
const glob = (pattern: string) =>
  new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
function wanted(file: string, screen: Screen, path: string): boolean {
  if (!only.length) return true;
  return only.some(
    (pattern) => pattern === screen.area || glob(pattern).test(file) || glob(pattern).test(path),
  );
}

/** The address of one shot: the route's path with the world's values, and the screen's query. */
function address(world: World, route: RouteFile, screen: Screen, variant: string): string {
  const values = screen.params?.(world, variant) ?? {};
  let path = route.path;
  for (const param of route.params)
    path = path.replace(`$${param}`, encodeURIComponent(values[param] ?? ""));
  const search = screen.search?.(world, variant);
  return search ? `${path}?${search}` : path;
}

/** Elements that say the screen is still loading. */
const LOADING = '.animate-pulse, .animate-spin, [aria-busy="true"]';

/**
 * Waits until the screen has settled: the session decided, the network quiet, nothing loading on
 * screen, fonts and the pictures in view loaded. Returns what did not settle in time.
 */
async function settle(page: Page, signedIn: boolean, ready?: string): Promise<string[]> {
  const late: string[] = [];
  if (ready) {
    const shown = page.locator(ready).first();
    await shown
      .waitFor({ timeout: 20_000 })
      .catch(() => late.push(`${ready} did not show in 20 s`));
    await page
      .waitForFunction(
        (selector) => {
          const element = document.querySelector(selector);
          return element instanceof HTMLImageElement ? element.complete : true;
        },
        ready,
        { timeout: 10_000 },
      )
      .catch(() => late.push("its picture did not load in 10 s"));
    return late;
  }
  if (signedIn)
    await page
      .waitForFunction(
        () =>
          location.pathname.startsWith("/login") || localStorage.getItem("tokuly.signedIn") === "1",
        null,
        { timeout: 15_000 },
      )
      .catch(() => late.push("the session was not restored within 15 s"));
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {
    // A screen that keeps a request open (a live stream, a long poll) never goes quiet.
  });
  await page
    .waitForFunction(
      (selector) =>
        [...document.querySelectorAll(selector)].every((element) => {
          const box = element.getBoundingClientRect();
          return (
            box.width === 0 ||
            box.height === 0 ||
            box.bottom < 0 ||
            box.top > innerHeight ||
            box.right < 0 ||
            box.left > innerWidth
          );
        }),
      LOADING,
      { timeout: 15_000, polling: 250 },
    )
    .catch(() => late.push("still loading after 15 s (a skeleton or spinner in view)"));
  await page
    .waitForFunction(
      () =>
        document.fonts.status === "loaded" &&
        [...document.images].every((image) => {
          const box = image.getBoundingClientRect();
          const inView =
            box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
          return !inView || image.complete;
        }),
      null,
      { timeout: 10_000, polling: 250 },
    )
    .catch(() => late.push("fonts or pictures in view still loading after 10 s"));
  // The map draws its tiles after the network went quiet once: let it go quiet again.
  if (await page.locator(".maplibregl-canvas").count())
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
  // Entrance animations.
  await page.waitForTimeout(600);
  return late;
}

function shoot(file: string, screen: Screen, variant: string): void {
  const route = routes.get(file);
  if (!route) return;
  if (!wanted(file, screen, route.path)) return;
  const id = variant ? `${file}#${variant}` : file;
  test(id, async ({ page, request }, testInfo) => {
    const started = Date.now();
    const client = `web-${testInfo.project.name}`;
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("Failed to load resource"))
        consoleErrors.push(message.text().slice(0, 400));
    });
    page.on("pageerror", (error) => pageErrors.push(String(error).slice(0, 400)));
    page.on("response", (response) => {
      if (response.status() >= 400)
        failedRequests.push(`${response.status()} ${response.url().slice(0, 200)}`);
    });
    page.on("requestfailed", (request) => {
      const reason = request.failure()?.errorText ?? "failed";
      // Navigating away cancels what the last page still loaded.
      if (!reason.includes("ERR_ABORTED"))
        failedRequests.push(`${reason} ${request.url().slice(0, 200)}`);
    });
    if (dark)
      await page.addInitScript(() => {
        if (window.top === window) localStorage.setItem("tokuly.theme", "dark");
      });
    const viewer = screen.viewer === "admin" ? seeded.admin : seeded.me;
    if (screen.viewer !== "guest")
      await signInAs(page, asAccount(viewer)).catch((error: unknown) =>
        problems.push(`could not sign in: ${String(error).split("\n")[0]}`),
      );
    let world = seeded;
    if (screen.renew) {
      world = structuredClone(seeded);
      await renewals[screen.renew](request, world).catch((error: unknown) =>
        problems.push(`could not renew the world: ${String(error).split("\n")[0]}`),
      );
    }
    const url = address(world, route, screen, variant);
    const missing = Object.entries(screen.params?.(world, variant) ?? {})
      .filter(([, value]) => !value)
      .map(([param]) => param);
    if (missing.length)
      problems.push(`the world has no value for ${missing.map((p) => `$${p}`).join(", ")}`);
    try {
      await page.goto(url, { waitUntil: "load", timeout: 30_000 });
      problems.push(...(await settle(page, screen.viewer !== "guest", screen.ready)));
      if (screen.act) {
        await screen.act(page, variant);
        problems.push(...(await settle(page, screen.viewer !== "guest", screen.ready)));
      }
    } catch (error) {
      problems.push(`did not load: ${String(error).split("\n")[0]}`);
    }
    const finalUrl = page.url();
    const wantedPath = decodeURIComponent(url.split("?")[0] ?? "");
    const endedAt = decodeURIComponent(new URL(finalUrl).pathname);
    if (endedAt.replace(/\/$/, "") !== wantedPath.replace(/\/$/, ""))
      problems.push(`ended at ${endedAt}`);
    if (pageErrors.length) problems.push(`${pageErrors.length} page errors`);
    if (consoleErrors.length) problems.push(`${consoleErrors.length} console errors`);
    const unexpected = failedRequests.filter(
      (failure) => !screen.expectedFailures?.test(failure),
    ).length;
    if (unexpected) problems.push(`${unexpected} failed requests`);
    const folder = join(dir, "shots", client);
    mkdirSync(folder, { recursive: true });
    const name = shotName(id);
    await page
      .screenshot({ path: join(folder, `${name}.png`), animations: "disabled", timeout: 20_000 })
      .catch((error) => problems.push(`no screenshot: ${String(error).split("\n")[0]}`));
    const record: ShotRecord = {
      client,
      screen: id,
      area: screen.area,
      viewer: screen.viewer,
      url,
      finalUrl,
      image: `shots/${client}/${name}.png`,
      note: screen.note,
      problems,
      consoleErrors,
      pageErrors,
      failedRequests,
      milliseconds: Date.now() - started,
    };
    writeJson(join(folder, `${name}.json`), record);
  });
}

test.describe.configure({ mode: "parallel" });
for (const [file, entry] of Object.entries(WEB_SCREENS) as [string, Entry][]) {
  if (!isScreen(entry)) continue;
  for (const variant of entry.variants ?? [""]) shoot(file, entry, variant);
}
