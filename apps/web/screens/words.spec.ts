import { readdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { wanted } from "../../../tools/screens/command";
import { readJson, runDir } from "../../../tools/screens/run-files";
import type { World } from "../../../tools/screens/world";
import { signInAs } from "../e2e/support";
import { wordsOfAddress } from "../src/lib/page-words";
import { type Entry, isScreen, renewalOf, type Screen, WEB_SCREENS } from "./catalogue";
import { address, settle } from "./open";
import type { RouteFile } from "./routes";
import { asAccount, renewals, worldFile } from "./world";

/**
 * An address names the words of everything its page is made of (`src/lib/page-words.ts`): every screen of
 * the catalogue is opened as a connection that saves data does it, where only what is asked for loads, and
 * fails when it asked for an area its address does not name (`screens --words`). Such a part is drawn
 * without its words when its data is quicker than they are, and moves what is beside it.
 */

/**
 * Asked for by what is around every page: always there (`ALWAYS` of `src/lib/i18n.ts`), or the signed-in layout's
 * (`notifications` when one comes in while the page is open).
 */
const AROUND = [
  "common",
  "errors",
  "audience",
  "footprints",
  "index",
  "notifications",
  "pwa",
  "quest",
];

const dir = runDir();
const seeded = readJson<World>(worldFile(dir, 0));
const routes = new Map(readJson<RouteFile[]>(join(dir, "routes.json")).map((r) => [r.file, r]));
const only = (process.env.TOKULY_SCREENS_ONLY ?? "").split(",").filter(Boolean);

/** Each area's words in Japanese, as one text: a chunk is known by what it holds, since its name says nothing. */
async function wordsByContent(): Promise<Map<string, string>> {
  const known = new Map<string, string>();
  for (const folder of ["../src/i18n/ja", "../../../packages/i18n/src/ja"]) {
    const path = resolve(import.meta.dirname, folder);
    for (const file of readdirSync(path).filter((name) => name.endsWith(".ts"))) {
      const strings = (await import(pathToFileURL(join(path, file)).href)).default;
      known.set(JSON.stringify(strings), basename(file, ".ts"));
    }
  }
  return known;
}

let known: Map<string, string>;
/** The area of a script seen before, `undefined` for one that holds no words. */
const areaOf = new Map<string, string | undefined>();

test.beforeAll(async () => {
  known = await wordsByContent();
});

/** The areas whose words are among the scripts the page has loaded. */
async function areasLoaded(page: Page, scripts: ReadonlySet<string>): Promise<string[]> {
  const fresh = [...scripts].filter((url) => !areaOf.has(url));
  const held = await page.evaluate(
    (urls) =>
      Promise.all(
        // Loaded already, so this only hands over what each one exports.
        urls.map(async (url) =>
          Object.values(await import(url))
            .filter((value) => Object.prototype.toString.call(value) === "[object Object]")
            .flatMap((value) => {
              try {
                return [JSON.stringify(value)];
              } catch {
                return [];
              }
            }),
        ),
      ),
    fresh,
  );
  for (const [index, url] of fresh.entries())
    areaOf.set(url, held[index]?.map((text) => known.get(text)).find(Boolean));
  return [...scripts].flatMap((url) => areaOf.get(url) ?? []);
}

function check(file: string, screen: Screen, variant: string): void {
  const route = routes.get(file);
  if (!route) return;
  if (!wanted(only, { file, area: screen.area, path: route.path })) return;
  test(variant ? `${file}#${variant}` : file, async ({ page, request }) => {
    const viewer = screen.viewer === "admin" ? seeded.admin : seeded.me;
    if (screen.viewer !== "guest") await signInAs(page, asAccount(viewer));
    const world = structuredClone(seeded);
    const renewal = renewalOf(screen, variant);
    if (renewal) await renewals[renewal](request, world);
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "connection", {
        value: Object.assign(new EventTarget(), { saveData: true }),
      }),
    );
    const scripts = new Set<string>();
    page.on("requestfinished", (done) => {
      if (/\/assets\/[^/]+\.js$/.test(done.url())) scripts.add(done.url());
    });
    const url = address(world, route, screen, variant);
    await page.goto(url, { waitUntil: "load", timeout: 30_000 });
    await settle(page, screen.viewer !== "guest", screen.ready);
    const loaded = await areasLoaded(page, scripts);
    // The players on other sites are a build of their own, without the app's words.
    if (!url.startsWith("/embed/"))
      expect(loaded, "the words every page has were recognised").toContain("common");
    // Where it ended up: a screen may send on to another address.
    const named = [url, page.url()].flatMap((at) =>
      wordsOfAddress(new URL(at, "http://localhost").pathname),
    );
    const missing = loaded.filter((area) => !AROUND.includes(area) && !named.includes(area));
    expect(
      missing.sort(),
      `${url} asks for words its address does not name: add them to AREAS in src/lib/page-words.ts`,
    ).toEqual([]);
  });
}

test.describe.configure({ mode: "parallel" });
for (const [file, entry] of Object.entries(WEB_SCREENS) as [string, Entry][]) {
  if (!isScreen(entry)) continue;
  for (const variant of entry.variants ?? [""]) check(file, entry, variant);
}
