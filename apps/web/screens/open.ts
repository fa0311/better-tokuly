import type { Page } from "@playwright/test";
import type { World } from "../../../tools/screens/world";
import type { Screen } from "./catalogue";
import type { RouteFile } from "./routes";

/** What the gallery (`capture.spec.ts`) and the check that nothing moves (`still.spec.ts`) share: opening a screen. */

/** The address of one shot: the route's path with the world's values, and the screen's query. */
export function address(world: World, route: RouteFile, screen: Screen, variant: string): string {
  const values = screen.params?.(world, variant) ?? {};
  let path = route.path;
  for (const param of route.params)
    path = path.replace(`$${param}`, encodeURIComponent(values[param] ?? ""));
  const search = screen.search?.(world, variant);
  return search ? `${path}?${search}` : path;
}

/** Elements that say the screen is still loading; not those that only keep the room of a part that failed. */
const LOADING = ':is(.animate-pulse, .animate-spin, [aria-busy="true"]):not([data-room] *)';

/**
 * Waits until the screen has settled: the session decided, the network quiet, nothing loading on
 * screen, fonts and the pictures in view loaded. Returns what did not settle in time.
 */
export async function settle(page: Page, signedIn: boolean, ready?: string): Promise<string[]> {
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
  if (signedIn)
    await page
      .waitForFunction(() => document.querySelector("a, button") !== null, null, {
        timeout: 30_000,
      })
      .catch(() => late.push("nothing was drawn within 30 s"));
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

/** The states of a day's replay on the map (`/map?panel=replay`), which no address reaches. */
export async function replayIs(page: Page, variant: string): Promise<void> {
  const bar = page.getByTestId("replay-bar");
  await bar.waitFor({ timeout: 20_000 });
  const until = (state: string) =>
    page.locator(`[data-testid=replay-bar][data-state=${state}]`).waitFor({ timeout: 15_000 });
  const LIST = "**/tokuly.feed.v1.HappeningService/ListHappenings*";
  const another = page.getByTestId("replay-previous");
  if (variant === "replay-loading") {
    await page.route(LIST, () => {});
    await another.click();
    await until("loading");
  } else if (variant === "replay-failed") {
    await page.route(LIST, (route) =>
      route.fulfill({ status: 403, json: { code: "permission_denied", message: "" } }),
    );
    await another.click();
    await until("failed");
  } else if (variant === "replay-empty") {
    // Long before the world was made.
    for (let day = 0; day < 20; day++) await another.click();
    await until("empty");
  } else {
    // All of the day so far: what was just seeded happened at its end.
    await until("ready");
    await bar.getByRole("slider").press("End");
  }
}

/** The states of meeting halfway on the map (`/map?panel=meet`), which no address reaches. */
export async function meetIs(page: Page, variant: string): Promise<void> {
  await page.locator('[data-testid=meet-bar][data-state="pick"]').waitFor({ timeout: 20_000 });
  if (variant === "meet") return;
  await page.getByTestId("meet-pick").click();
  const picker = page.getByRole("dialog");
  const people = picker.getByTestId("pick-person");
  await people.nth(0).click();
  if (variant !== "meet-one") await people.nth(1).click();
  if (variant === "meet-picking") return;
  await picker.getByRole("button", { name: /これでOK|Done/ }).click();
  if (variant === "meet-one" || variant === "meet-ready") return;
  const SEARCH = "**/tokuly.geo.v1.PlaceService/SearchPlaces*";
  if (variant === "meet-loading") await page.route(SEARCH, () => {});
  if (variant === "meet-failed")
    await page.route(SEARCH, (route) =>
      route.fulfill({ status: 403, json: { code: "permission_denied", message: "" } }),
    );
  // An answer without a place is an empty message.
  if (variant === "meet-empty")
    await page.route(SEARCH, (route) =>
      route.fulfill({ contentType: "application/proto", body: Buffer.alloc(0) }),
    );
  await page.getByTestId("meet-find").click();
  await page.getByTestId("meet-sheet").waitFor();
  if (variant !== "meet-loading") await page.getByTestId("meet-without-place").waitFor();
}
