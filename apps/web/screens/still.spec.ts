import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { wanted } from "../../../tools/screens/command";
import { readJson, runDir, shotName, writeJson } from "../../../tools/screens/run-files";
import type { World } from "../../../tools/screens/world";
import { signInAs } from "../e2e/support";
import { type Entry, isScreen, renewalOf, type Screen, WEB_SCREENS } from "./catalogue";
import { address, settle } from "./open";
import type { RouteFile } from "./routes";
import { asAccount, renewals, worldFile } from "./world";

/**
 * Nothing moves once it is shown (docs/develop/ui.md): every screen of the catalogue is opened in the
 * seeded world with each API answer held back, so whatever is drawn before an answer is on screen when
 * it comes, and the browser's own `layout-shift` entries are summed (`screens --still`). Each screen
 * leaves its number, what moved and two pictures (while it loads, and loaded) in the run's `still/`.
 */

/** Between what nobody sees and a visible jump: the examples are in docs/develop/testing.md. */
const BOUND = 0.002;

const dir = runDir();
// Which worker this is; none while the tests are only listed.
const seeded = readJson<World>(worldFile(dir, Number(process.env.TEST_PARALLEL_INDEX ?? 0)));
const routes = new Map(readJson<RouteFile[]>(join(dir, "routes.json")).map((r) => [r.file, r]));
const only = (process.env.TOKULY_SCREENS_ONLY ?? "").split(",").filter(Boolean);

export interface Move {
  /** The entry's share of the screen's number. */
  value: number;
  /** Milliseconds after the page began to load. */
  at: number;
  /** What moved: the element, and its box before and after (x, y, width, height). */
  what: { element: string; from: number[]; to: number[] }[];
}

/**
 * How the API answers (`--answers`): `slow` (0.3 to 1.5 s, always the same for one method, so answers
 * come one after the other in the same order each run), `reversed` (the slowest of those first),
 * `fast` (at once), `failed` (as `slow`, but half of the reads fail; the session's never do), or `none`
 * (everything but the session fails: what each screen says of what it could not read).
 */
const ANSWERS = process.env.TOKULY_SCREENS_ANSWERS || "slow";
if (!["slow", "reversed", "fast", "failed", "none"].includes(ANSWERS))
  throw new Error(`--answers ${ANSWERS}: slow, reversed, fast, failed or none`);

function answerOf(url: string): { delay: number; fails: boolean } {
  const method = new URL(url).pathname;
  let hash = 0;
  for (const char of method) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  const step = ANSWERS === "reversed" ? 12 - (hash % 13) : hash % 13;
  return {
    delay: ANSWERS === "fast" ? 0 : 300 + step * 100,
    fails:
      ANSWERS === "none"
        ? !/AuthService|\/GetMe$/.test(method)
        : ANSWERS === "failed" && hash % 2 === 0 && !method.includes("tokuly.identity."),
  };
}

async function watchMoves(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (window.top !== window) return;
    const moves: unknown[] = [];
    (window as unknown as { __moves: unknown[] }).__moves = moves;
    const box = (rect: DOMRectReadOnly) =>
      [rect.x, rect.y, rect.width, rect.height].map((n) => Math.round(n));
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        sources?: { node?: Node; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }[];
      })[])
        moves.push({
          value: entry.value,
          at: Math.round(entry.startTime),
          what: (entry.sources ?? []).map((source) => {
            const node = source.node;
            const element = node instanceof Element ? node : node?.parentElement;
            const name = element
              ? (element.getAttribute("data-testid") ??
                `${element.tagName.toLowerCase()}.${String(element.getAttribute("class") ?? "").slice(0, 60)}`)
              : "(gone)";
            return {
              element: `${name} "${(element?.textContent ?? "").trim().slice(0, 30)}"`,
              from: box(source.previousRect),
              to: box(source.currentRect),
            };
          }),
        });
    }).observe({ type: "layout-shift", buffered: true });
  });
}

function check(file: string, screen: Screen, variant: string): void {
  const route = routes.get(file);
  if (!route) return;
  if (!wanted(only, { file, area: screen.area, path: route.path })) return;
  const id = variant ? `${file}#${variant}` : file;
  test(id, async ({ page, request }, testInfo) => {
    const viewer = screen.viewer === "admin" ? seeded.admin : seeded.me;
    if (screen.viewer !== "guest") await signInAs(page, asAccount(viewer));
    const world = structuredClone(seeded);
    const renewal = renewalOf(screen, variant);
    if (renewal) await renewals[renewal](request, world);
    await watchMoves(page);
    // By where the path begins: a page of the API's reference has a method's name in its address too.
    const isCall = (url: URL) => url.pathname.startsWith("/api/tokuly.");
    await page.route(isCall, async (held) => {
      const { delay, fails } = answerOf(held.request().url());
      await new Promise((done) => setTimeout(done, delay));
      if (fails) return void (await held.abort().catch(() => {}));
      // The page may have gone on meanwhile.
      await held.continue().catch(() => {});
    });
    const folder = join(dir, ANSWERS === "slow" ? "still" : `still-${ANSWERS}`);
    mkdirSync(folder, { recursive: true });
    const name = `${testInfo.project.name}-${shotName(id)}`;
    const url = address(world, route, screen, variant);
    await page.goto(url, { waitUntil: "load", timeout: 30_000 });
    // The session's own read is held back too: the page's first frame comes after it.
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(folder, `${name}.loading.png`) }).catch(() => {});
    const late = await settle(page, screen.viewer !== "guest", screen.ready);
    const moves = await page.evaluate(
      () => (window as unknown as { __moves?: Move[] }).__moves ?? [],
    );
    await page.screenshot({ path: join(folder, `${name}.png`) }).catch(() => {});
    const total = moves.reduce((sum, move) => sum + move.value, 0);
    writeJson(join(folder, `${name}.json`), { screen: id, url, total, late, moves });
    expect(
      total,
      `${url} moved while it loaded:\n${moves
        .map(
          (move) =>
            `  ${move.value.toFixed(4)} at ${move.at} ms: ${move.what
              .map((it) => `${it.element} [${it.from}] to [${it.to}]`)
              .join("; ")}`,
        )
        .join("\n")}\n`,
    ).toBeLessThan(BOUND);
  });
}

test.describe.configure({ mode: "parallel" });
for (const [file, entry] of Object.entries(WEB_SCREENS) as [string, Entry][]) {
  if (!isScreen(entry)) continue;
  for (const variant of entry.variants ?? [""]) check(file, entry, variant);
}
