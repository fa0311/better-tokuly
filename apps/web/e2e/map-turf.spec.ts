import type { APIRequestContext, Page } from "@playwright/test";
import { cellToCenterChild, cellToLatLng, latLngToCell } from "h3-js";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  mapAtRest,
  rpc,
  shareLocation,
  test,
} from "./support";

// Turf: the ground friends uncovered, in the colour of who knows it best. Whose ground a viewer gets
// is the server's rule (backend/crates/geo/tests/geo/turf.rs); here it is the layer that is looked at.

/**
 * The ground that is tapped, in a town of its own for each run: the middle of a neighbourhood. Who knows
 * more of the neighbourhood comes first, and of two who know as much the one with the older account; at a
 * neighbourhood's edge the ride north and south can be all outside it, and the two friends are even.
 */
const [lat, east] = cellToLatLng(
  cellToCenterChild(latLngToCell(43 + Math.random() * 0.9, 142.2 + Math.random() * 1.2, 7), 9),
);
const GROUND = { lat, lng: east };
/** Where the friends' rides end: a little west of it. */
const lng = east - 0.0046;
const EAST = 111_320 * Math.cos((lat * Math.PI) / 180);

/** A ride over these points, a sample every 50 m, which ends at the last one now. */
function rides(request: APIRequestContext, who: Account, ...over: { lat: number; lng: number }[]) {
  const way = over.slice(1).flatMap((to, leg) => {
    const from = over[leg] ?? to;
    const meters = Math.hypot((to.lat - from.lat) * 111_320, (to.lng - from.lng) * EAST);
    const steps = Math.ceil(meters / 50);
    return Array.from({ length: steps }, (_, step) => ({
      lat: from.lat + ((to.lat - from.lat) * (step + 1)) / steps,
      lng: from.lng + ((to.lng - from.lng) * (step + 1)) / steps,
    }));
  });
  const samples = way.map((position, index) => ({
    position,
    accuracyMeters: 10,
    recordedAt: new Date(Date.now() - (way.length - 1 - index) * 10_000).toISOString(),
  }));
  return rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, who);
}

const openFromMore = async (page: Page, label: string) => {
  await page.getByRole("button", { name: "もっと", exact: true }).click();
  await page.getByRole("menuitem", { name: label }).click();
};

/** Presses the map at a place, brought to the middle first: away from what floats along the top. */
async function tapGround(page: Page, at: { lat: number; lng: number }) {
  const spot = await page.evaluate(({ lat, lng }) => {
    const box = document.querySelector("[data-map-frame] .maplibregl-map") as HTMLElement & {
      tokulyMap: {
        jumpTo(to: { center: [number, number]; padding: object }): void;
        project(at: [number, number]): { x: number; y: number };
      };
    };
    const padding = { top: 0, bottom: 0, left: 0, right: 0 };
    box.tokulyMap.jumpTo({ center: [lng, lat], padding });
    const { x, y } = box.tokulyMap.project([lng, lat]);
    const { left, top } = box.getBoundingClientRect();
    return { x: x + left, y: y + top };
  }, at);
  await mapAtRest(page);
  await page.mouse.click(spot.x, spot.y);
}

test("friends' ground is on the map in who knows it best, a tap names them, and it goes again", async ({
  page,
  me,
  request,
  context,
}) => {
  test.setTimeout(60_000);
  await context.setGeolocation({ latitude: lat, longitude: lng });
  await shareLocation(request, me);
  const aoi = await createSharingAccount(request, "Aoi");
  const ren = await createSharingAccount(request, "Ren");
  for (const friend of [aoi, ren]) await befriend(request, me, friend);
  const start = { lat, lng: lng + 0.0074 };
  await rides(request, aoi, start, { lat, lng });
  // Ren was north and south of the ground too: more of its neighbourhood.
  const [north, south] = [0.01, -0.01].map((by) => ({ lat: lat + by, lng: GROUND.lng }));
  if (north && south) await rides(request, ren, north, south, GROUND, start, { lat, lng });

  await page.goto(`/map?at=${GROUND.lat},${GROUND.lng}`);
  await mapAtRest(page);
  await expect(page.getByTestId("point-sheet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("point-sheet")).toHaveCount(0);
  const line = page.getByTestId("footprints-bar");
  await expect(line).toHaveCount(0);
  await openFromMore(page, "みんなのなわばりを見る");
  await expect(line).toHaveAttribute("data-state", "shown");
  expect(Number(await line.getAttribute("data-cells"))).toBeGreaterThan(3);

  // The ground both know is Ren's first.
  await tapGround(page, GROUND);
  const sheet = page.getByTestId("turf-sheet");
  await expect(sheet).toBeVisible();
  const people = sheet.getByRole("listitem");
  await expect(people).toHaveCount(2);
  await expect(people.first()).toContainText(ren.handle);
  await people.first().getByRole("link").first().click();
  await expect(page).toHaveURL(new RegExp(`/u/${ren.handle}`));
  // The address is there before the page: back before that would leave the sheet as it was.
  await expect(sheet).toHaveCount(0);

  // The address of the map has it on: back from the profile it is there, with the sheet; the plain map has none.
  await page.goBack();
  await expect(people.first()).toContainText(ren.handle);
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(line).toBeVisible();
  await page.goto("/map");
  await mapAtRest(page);
  await expect(line).toHaveCount(0);
  // It lies over a calm map, which is how the map is kept; starting that leaves it.
  await openFromMore(page, "みんなのなわばりを見る");
  await expect(line).toBeVisible();
  await openFromMore(page, "しずかなマップにする");
  await expect(line).toHaveCount(0);
  await expect(page.getByTestId("calm-bar")).toBeVisible();
  await openFromMore(page, "みんなのなわばりを見る");
  await expect(line).toBeVisible();
  await expect(page.getByTestId("calm-bar")).toHaveCount(0);
  // Back leaves it, and the map is still there.
  await page.goBack();
  await expect(line).toHaveCount(0);
  await expect(page).toHaveURL(/\/map/);
});

test("turf says when it cannot be read, and is there on another try", async ({
  page,
  server,
  me,
  request,
}) => {
  await shareLocation(request, me);
  let broken = true;
  let asked = 0;
  const pressed = Promise.withResolvers<void>();
  await server.route("**/tokuly.geo.v1.FootprintService/GetTurf", async (route) => {
    if (broken) return route.abort();
    asked++;
    await pressed.promise;
    return route.continue();
  });
  await page.goto("/map");
  await mapAtRest(page);
  await openFromMore(page, "みんなのなわばりを見る");
  const line = page.getByTestId("footprints-bar");
  await expect(line).toHaveAttribute("data-state", "failed");
  const before = await line.boundingBox();
  broken = false;
  // The map comes to rest and reads it again by itself: the button is where the finger goes, and a press joins that.
  const retry = page.getByTestId("footprints-retry");
  await page.locator("[data-map-frame] .maplibregl-map").evaluate((element) => {
    const { tokulyMap: map } = element as HTMLElement & {
      tokulyMap: { getCenter(): unknown; jumpTo(to: object): void };
    };
    map.jumpTo({ center: map.getCenter() });
  });
  await expect(retry).toHaveAttribute("aria-busy", "true");
  await retry.click();
  await expect(line).toHaveAttribute("data-state", "failed");
  expect(await line.boundingBox()).toEqual(before);
  pressed.resolve();
  // Nobody but me has been here.
  await expect(line).toHaveAttribute("data-state", "empty");
  expect(asked).toBe(1);
  expect(await line.boundingBox()).toEqual(before);
  await page.getByTestId("footprints-close").click();
  await expect(line).toHaveCount(0);
});
