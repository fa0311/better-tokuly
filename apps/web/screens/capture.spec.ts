import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, test } from "@playwright/test";
import { wanted } from "../../../tools/screens/command";
import {
  readJson,
  runDir,
  type ShotRecord,
  shotFiles,
  shotName,
  writeJson,
} from "../../../tools/screens/run-files";
import type { World } from "../../../tools/screens/world";
import { signInAs } from "../e2e/support";
import { type Entry, isScreen, renewalOf, type Screen, WEB_SCREENS } from "./catalogue";
import { address, settle } from "./open";
import type { RouteFile } from "./routes";
import { cutOff, NARROW } from "./wide";
import { asAccount, renewals } from "./world";

/**
 * One test per screen of the catalogue and per project (phone, desktop): opens it as its viewer in
 * the seeded world, waits until it has settled, photographs it and writes what it saw. A broken
 * screen is photographed and marked, and the test passes: it fails only without a picture, and on
 * a phone when something is cut at the side of a narrow window (`wide.ts`).
 */

const dir = runDir();
const seeded = readJson<World>(join(dir, "world.json"));
const routes = new Map(readJson<RouteFile[]>(join(dir, "routes.json")).map((r) => [r.file, r]));
const dark = process.env.TOKULY_SCREENS_DARK === "1";

const only = (process.env.TOKULY_SCREENS_ONLY ?? "").split(",").filter(Boolean);

function shoot(file: string, screen: Screen, variant: string): void {
  const route = routes.get(file);
  if (!route) return;
  if (!wanted(only, { file, area: screen.area, path: route.path })) return;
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
    const renewal = renewalOf(screen, variant);
    if (renewal) {
      world = structuredClone(seeded);
      await renewals[renewal](request, world).catch((error: unknown) =>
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
        await screen.act(page, variant, world);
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
    const files = shotFiles(client, id);
    mkdirSync(dirname(join(dir, files.record)), { recursive: true });
    // A picture an earlier run left there is not this one's.
    rmSync(join(dir, files.image), { force: true });
    const taken = await page
      .screenshot({ path: join(dir, files.image), animations: "disabled", timeout: 20_000 })
      .then(
        () => true,
        (error) => {
          problems.push(`no screenshot: ${String(error).split("\n")[0]}`);
          return false;
        },
      );
    const cut: string[] = [];
    if (testInfo.project.name === "phone")
      for (const width of NARROW) {
        await page.setViewportSize({ width, height: 740 });
        let here: string[] = [];
        // What measures itself draws again, and what is animated to its new size is on its way: only
        // what stays cut is.
        for (let look = 0; look < 4; look++) {
          await page.waitForTimeout(300);
          here = await cutOff(page);
          if (!here.length) break;
        }
        if (!here.length) continue;
        cut.push(...here.map((what) => `${width} px: ${what}`));
        const picture = join(dir, "narrow", `${shotName(id)}.${width}.png`);
        await page.screenshot({ path: picture, animations: "disabled" }).catch(() => {});
      }
    problems.push(...cut);
    const record: ShotRecord = {
      client,
      screen: id,
      area: screen.area,
      viewer: screen.viewer,
      url,
      finalUrl,
      image: taken ? files.image : "",
      note: screen.note,
      problems,
      consoleErrors,
      pageErrors,
      failedRequests,
      milliseconds: Date.now() - started,
    };
    writeJson(join(dir, files.record), record);
    // A broken screen is photographed all the same; a run that took no picture of one says so.
    expect(taken, `a picture of ${id}`).toBe(true);
    expect(cut, `${url} is wider than a narrow phone`).toEqual([]);
  });
}

test.describe.configure({ mode: "parallel" });
if (process.env.TOKULY_SCREENS_WORLD === "1") {
  // `--world`: the setup has made the world by now, and Playwright runs a setup only for a test.
  test("the seeded world", () => {});
} else {
  for (const [file, entry] of Object.entries(WEB_SCREENS) as [string, Entry][]) {
    if (!isScreen(entry)) continue;
    for (const variant of entry.variants ?? [""]) shoot(file, entry, variant);
  }
}
