import { fromBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { plans } from "@tokuly/api";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  mapAtRest,
  rpc,
  signInAs,
  test,
} from "./support";

// Meeting halfway: two friends picked on the map, a place in the middle, and the plan it becomes,
// which says nothing of the middle or of whose position went into it.

/** A spot of its own for each run, far from other tests' places: the nearest to the middle is this one's. */
const lat = 43 + Math.random() * 0.9;
const lng = 142.2 + Math.random() * 1.2;
const WEST = { lat, lng: lng - 0.02 };
const EAST = { lat, lng: lng + 0.02 };

const stands = (request: APIRequestContext, who: Account, position: typeof WEST) =>
  rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    who,
  );

const createPlace = (
  request: APIRequestContext,
  who: Account,
  name: string,
  center: typeof WEST,
  visibility = "VISIBILITY_PUBLIC",
) =>
  rpc(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    { name, emoji: "🐙", label: "PLACE_LABEL_CUSTOM", center, visibility },
    who,
  );

/** Picks these, by name, from everybody with a pin. */
async function pick(page: Page, ...names: string[]) {
  await page.getByTestId("meet-pick").click();
  const picker = page.getByRole("dialog");
  for (const name of names)
    await picker.getByTestId("pick-person").filter({ hasText: name }).click();
  await picker.getByRole("button", { name: /これでOK/ }).click();
}

test("two friends picked on the map meet at a place in the middle", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  test.setTimeout(60_000);
  const aoi = await createSharingAccount(request, "Aoi");
  const ren = await createSharingAccount(request, "Ren");
  for (const friend of [aoi, ren]) await befriend(request, me, friend);
  await stands(request, aoi, WEST);
  await stands(request, ren, EAST);
  const near = `まんなかの店 ${Date.now().toString(36)}`;
  await createPlace(request, aoi, near, { lat: lat + 0.0005, lng });
  await createPlace(request, aoi, "少しはなれた店", { lat: lat + 0.01, lng });
  await createPlace(request, aoi, "あおいの家", { lat, lng }, "VISIBILITY_FRIENDS");

  // From the friend's card, with them picked already.
  await page.goto(`/map?friend=${aoi.userId}`);
  await mapAtRest(page);
  await page.getByTestId("friend-sheet").getByRole("link", { name: "まんなかで集まる" }).click();
  const bar = page.getByTestId("meet-bar");
  await expect(bar).toHaveAttribute("data-state", "one", { timeout: 15_000 });
  const size = await bar.boundingBox();
  const find = page.getByTestId("meet-find");
  await expect(find).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath("one.png") });

  // The other one by name; the map's pins say the same.
  await pick(page, ren.displayName);
  await expect(bar).toHaveAttribute("data-state", "ready");
  expect(await bar.boundingBox()).toEqual(size);
  await page.getByRole("button", { name: "みんなを表示" }).click();
  const pin = page.locator(`[data-testid=friend-pin][data-user-id="${aoi.userId}"]`);
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  // A pin picks, too, and opens nothing.
  await pin.click();
  await expect(bar).toHaveAttribute("data-state", "one");
  await expect(page.getByTestId("friend-sheet")).toHaveCount(0);
  await pin.click();
  await expect(bar).toHaveAttribute("data-state", "ready");
  await page.screenshot({ path: testInfo.outputPath("ready.png") });

  // Only a point is asked about: nothing in the request says who.
  const asked = page.waitForRequest(/PlaceService\/SearchPlaces/);
  await find.click();
  const said = decodeURIComponent((await asked).url()) + ((await asked).postData() ?? "");
  for (const { userId } of [me, aoi, ren]) expect(said).not.toContain(userId);
  const places = page.getByTestId("meet-place");
  await expect(places.first()).toContainText(near);
  await expect(places.nth(1)).toContainText("少しはなれた店");
  await expect(page.getByTestId("meet-sheet")).not.toContainText("あおいの家");
  await page.waitForTimeout(800);
  await page.screenshot({ path: testInfo.outputPath("places.png") });

  // Closing the sheet leads back to who is picked.
  await page.getByTestId("meet-sheet").getByRole("button", { name: "閉じる" }).click();
  await expect(bar).toHaveAttribute("data-state", "ready");
  await find.click();
  await places.first().click();

  await expect(page).toHaveURL(/\/plans\/new\?/);
  await expect(page.getByLabel("どこで？")).toHaveValue(near);
  for (const { displayName } of [aoi, ren])
    await expect(page.getByText(displayName).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("composer.png"), fullPage: true });
  await page.getByLabel("なにする？").fill("たこパ");
  const sent = page.waitForRequest(/PlanService\/CreatePlan/);
  await page.getByRole("button", { name: "この予定でさそう！" }).click();
  const body = (await sent).postDataBuffer() ?? Buffer.alloc(0);
  const plan = fromBinary(plans.CreatePlanRequestSchema, body);
  expect([...plan.inviteeIds].sort()).toEqual([aoi.userId, ren.userId].sort());
  expect(plan.place?.name).toBe(near);
  expect(plan.place?.location?.lat).toBeCloseTo(lat + 0.0005, 6);
  // A plan with a place and people: nothing else is in it.
  expect(plan.description).toBe("");
  expect(plan.$unknown ?? []).toEqual([]);
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);

  // An ordinary plan with a place, for whoever is asked.
  const theirs = await (await browser.newContext(testInfo.project.use)).newPage();
  await signInAs(theirs, ren);
  await theirs.goto(new URL(page.url()).pathname);
  await expect(theirs.getByRole("link", { name: near })).toBeVisible();
  await expect(theirs.getByText(/まんなかから|まんなかで集まる/)).toHaveCount(0);
  await theirs.screenshot({ path: testInfo.outputPath("invited.png"), fullPage: true });
  await theirs.context().close();

  // It was made: the map is the map again.
  await page.goto("/map");
  await expect(bar).toHaveCount(0);
});

test("a search that fails can be asked again, and an SOS ends the picking", async ({
  page,
  server,
  me,
  request,
}, testInfo) => {
  const aoi = await createSharingAccount(request, "Aoi");
  const ren = await createSharingAccount(request, "Ren");
  for (const friend of [aoi, ren]) await befriend(request, me, friend);
  // Where nobody ever made a place.
  const [a, b] = [
    { lat: -40 - Math.random() * 5, lng: -120 },
    { lat: -41, lng: -119.8 },
  ];
  await stands(request, aoi, a);
  await stands(request, ren, b);

  await page.goto("/map?panel=meet");
  const bar = page.getByTestId("meet-bar");
  await expect(bar).toHaveAttribute("data-state", "pick", { timeout: 20_000 });
  await pick(page, aoi.displayName, ren.displayName);

  const SEARCH = "**/tokuly.geo.v1.PlaceService/SearchPlaces*";
  await server.route(SEARCH, (route) =>
    route.fulfill({ status: 400, json: { code: "failed_precondition", message: "" } }),
  );
  await page.getByTestId("meet-find").click();
  await expect(page.getByTestId("meet-failed")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("failed.png") });
  await server.unroute(SEARCH);
  await page.getByTestId("meet-failed").getByRole("button").click();
  await expect(page.getByText("このあたりに、出せる場所がなかったよ")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("empty.png") });
  const open = page.getByTestId("meet-without-place");
  await expect(open).toHaveAttribute("href", /\/plans\/new\?invite=/);
  await expect(open).not.toHaveAttribute("href", /place=|at=/);

  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", {}, aoi);
  await expect(bar).toHaveCount(0, { timeout: 15_000 });
  await expect(page.getByTestId("meet-sheet")).toHaveCount(0);
  await expect(page.getByText("SOSが出てるから、そっちを先に見てね！")).toBeVisible();
});
