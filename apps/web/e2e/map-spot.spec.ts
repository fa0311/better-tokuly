import type { APIRequestContext, Page } from "@playwright/test";
import { promptReached } from "./moment-prompt";
import { postMoment, postVlog } from "./moments";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  rpc,
  shareLocation,
  test,
} from "./support";

/** The sheet of a place and of a point of the live map (`features/map/spot`). */

/** Where the browser is (the Playwright config's geolocation): Shibuya crossing. */
const HERE = { lat: 35.6595, lng: 139.7005 };
const NOTES = "tokuly.notes.v1.NoteService";

async function openMap(page: Page, path = "/map") {
  await page.goto(path);
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  await expect(pin).toBeVisible({ timeout: 30_000 });
  // A first visit is brought to the device's position, and for four seconds more kept in the middle
  // of what the bars and cards around it leave free (`Camera`): until then it only looks at rest.
  if (path === "/map") {
    await expect.poll(async () => (await camera(page))[2], { timeout: 15_000 }).toBe(15);
    await page.waitForTimeout(4_500);
  }
}

async function report(request: APIRequestContext, who: Account, at: { lat: number; lng: number }) {
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position: at, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    who,
  );
}

async function createPlace(
  request: APIRequestContext,
  who: Account,
  name: string,
  visibility: string,
  center = HERE,
): Promise<string> {
  const { place } = await rpc<{ place: { id: string } }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    { name, label: "PLACE_LABEL_CUSTOM", center, visibility },
    who,
  );
  return place.id;
}

async function agree(request: APIRequestContext, who: Account) {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, who);
}

/** Where the map is: what must not change when a sheet opens or closes over it. */
const camera = (page: Page) =>
  page.evaluate((at) => {
    type Projecting = {
      project(at: [number, number]): { x: number; y: number };
      getZoom(): number;
    };
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & { tokulyMap?: Projecting })
      | null;
    const point = holder?.tokulyMap?.project([at.lng, at.lat]);
    return [point?.x ?? 0, point?.y ?? 0, holder?.tokulyMap?.getZoom() ?? 0].map((value) =>
      Math.round(value),
    );
  }, HERE);

/** The same place, give or take the pixel that rounding costs. */
function expectSame(now: number[], before: number[]) {
  for (const [index, value] of now.entries())
    expect(Math.abs(value - before[index]!), `${now} was ${before}`).toBeLessThanOrEqual(1);
}

/** Whether the map is on its way somewhere. */
const moving = (page: Page) =>
  page.evaluate(() => {
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & { tokulyMap?: { isMoving(): boolean } })
      | null;
    return holder?.tokulyMap?.isMoving() ?? true;
  });

/** The map once it no longer moves: at rest by its own word, since a busy machine draws a flight in jerks. */
async function rested(page: Page) {
  let before = await camera(page);
  await expect(async () => {
    await page.waitForTimeout(300);
    const now = await camera(page);
    const still = now.join() === before.join() && !(await moving(page));
    before = now;
    expect(still).toBe(true);
  }).toPass({ timeout: 15_000 });
  return before;
}

/** The same once the map came to the person, which it does with their first position. */
async function restedOnMe(page: Page) {
  await expect.poll(async () => (await camera(page))[2], { timeout: 20_000 }).toBe(15);
  return rested(page);
}

test.beforeEach(({ request, me }) => shareLocation(request, me));

test("a place on the map opens its sheet: what friends did there, and what can be done", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const hina = await createSharingAccount(request, "Hina");
  const stranger = await createSharingAccount(request, "Stranger");
  await befriend(request, me, hina);
  // Hers, for everyone; in my お気に入り, so that it is on my map.
  const place = await createPlace(request, hina, "たまり場カフェ", "VISIBILITY_PUBLIC", {
    lat: HERE.lat - 0.002,
    lng: HERE.lng,
  });
  await rpc(
    request,
    "tokuly.engagement.v1.BookmarkService/AddBookmark",
    {
      subject: { type: "SUBJECT_TYPE_PLACE", id: place },
      collectionKind: "COLLECTION_KIND_FAVORITES",
    },
    me,
  );
  for (const who of [hina, stranger]) {
    await report(request, who, { lat: HERE.lat - 0.002, lng: HERE.lng });
    await rpc(
      request,
      "tokuly.geo.v1.PlaceService/CheckIn",
      { placeId: place, message: `${who === hina ? "ともだち" : "しらない人"}のチェックイン` },
      who,
    );
  }

  await openMap(page);
  const before = await restedOnMe(page);
  await page.locator(`[data-testid="place-pin"][data-place-id="${place}"]`).click();
  const sheet = page.getByTestId("place-sheet");
  await expect(sheet.getByRole("heading", { name: "たまり場カフェ" })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/map\\?place=${place}$`));
  expectSame(await rested(page), before);

  // The actions of the model, in its order, in reach without scrolling.
  const tiles = sheet
    .getByTestId("action-tiles")
    .getByRole("button")
    .or(sheet.getByTestId("action-tiles").getByRole("link"));
  await expect(tiles).toHaveText([
    "チェックイン",
    "ドロップを置く",
    /ノート/,
    /予定/,
    "向かう",
    "経路",
    "お気に入り",
    "シェアする",
  ]);
  for (const tile of await tiles.all()) await expect(tile).toBeInViewport({ ratio: 1 });
  await expect(tiles.nth(6)).toHaveAttribute("aria-pressed", "true");

  const happened = sheet.getByTestId("happened-here");
  await expect(happened.getByTestId("happening-row")).toHaveCount(1);
  await expect(happened).toContainText("Hina");
  await expect(happened).not.toContainText("Stranger");

  // Mine joins it, without anything above it moving.
  const top = (await tiles.first().boundingBox())?.y;
  await tiles.first().click();
  await page.getByTestId("here-submit").click();
  await expect(happened.getByTestId("happening-row")).toHaveCount(2);
  expect((await tiles.first().boundingBox())?.y).toBe(top);

  // Only mine has a menu, and it takes mine off the map; until it is off, its line stands back.
  let removed = () => {};
  const held = new Promise<void>((resolve) => {
    removed = resolve;
  });
  await page.route("**/tokuly.geo.v1.WhereService/RemoveWhere", async (route) => {
    await held;
    await route.continue();
  });
  await happened.getByRole("button", { name: /のメニュー$/ }).click();
  await page.getByRole("menuitem", { name: "地図から外す" }).click();
  await expect(happened.getByTestId("happening-row").locator("button:disabled")).toHaveCount(1);
  removed();
  await expect(page.getByText("地図から外したよ")).toBeVisible();
  await expect(happened.getByTestId("happening-row")).toHaveCount(1);
  await expect(happened).toContainText("Hina");

  await sheet.getByRole("button", { name: "閉じる" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);
  expectSame(await rested(page), before);
});

test("a friend's moment of today is among what happened at a place, once mine is posted", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const hina = await createSharingAccount(request, "Hina");
  await befriend(request, me, hina);
  const place = await createPlace(request, hina, "たまり場カフェ", "VISIBILITY_PUBLIC");
  promptReached([me, hina]);
  await report(request, hina, HERE);
  const moment = await postMoment(request, hina, { onMap: true, caption: "放課後" });

  // Sharing is on before the place opens: her face over the map puts the notice that offers it lower,
  // where a phone's sheet lies on it.
  await openMap(page);
  await page.goto(`/map?place=${place}`);
  const happened = page.getByTestId("place-sheet").getByTestId("happened-here");
  // Locked: not even that there is one.
  await expect(happened).toContainText("まだ何も起きてないよ");

  await postMoment(request, me, { color: [40, 160, 220] });
  await page.reload();
  const row = happened.getByTestId("happening-row");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Hina");
  await expect(row).toContainText("放課後");

  // It goes from the open sheet when she deletes it.
  await rpc(request, "tokuly.moments.v1.MomentService/DeleteMoment", { momentId: moment }, hina);
  await expect(happened).toContainText("まだ何も起きてないよ", { timeout: 20_000 });
});

test("a friend's vlog joins what happened at a place, opens its page, and goes when it is deleted", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const hina = await createSharingAccount(request, "Hina");
  await befriend(request, me, hina);
  const place = await createPlace(request, hina, "たまり場カフェ", "VISIBILITY_PUBLIC");
  await report(request, hina, HERE);

  await openMap(page, `/map?place=${place}`);
  const sheet = page.getByTestId("place-sheet");
  const happened = sheet.getByTestId("happened-here");
  await expect(happened).toContainText("まだ何も起きてないよ");
  const tile = sheet.getByTestId("action-tiles").getByRole("button").first();
  const before = await rested(page);
  const top = (await tile.boundingBox())?.y;

  // It comes into the open sheet by itself; nothing above it and nothing on the map moves.
  const vlog = await postVlog(request, hina, { onMap: true, caption: "放課後のアイス" });
  const row = happened.getByTestId("happening-row");
  await expect(row).toHaveCount(1, { timeout: 20_000 });
  await expect(row).toContainText("放課後のアイス");
  expect((await tile.boundingBox())?.y).toBe(top);
  expectSame(await rested(page), before);

  await row.click();
  const card = page.getByTestId("post-card");
  await card.getByRole("link", { name: "ひらく" }).click();
  await expect(page).toHaveURL(new RegExp(`/vlog/${vlog}$`));
  const detail = page.getByTestId("vlog-detail");
  await expect(detail.locator("video")).toBeVisible();
  await expect(detail).toContainText("放課後のアイス");
  await detail.getByTestId("vlog-place").click();
  await expect(page).toHaveURL(/\/map\?/);

  // The link to it on the map shows its card, which goes with it.
  await openMap(page, `/map?post=vlog:${vlog}`);
  await expect(card).toContainText("放課後のアイス");
  await rpc(request, "tokuly.moments.v1.VlogService/DeleteVlog", { vlogId: vlog }, hina);
  await expect(card).toHaveCount(0, { timeout: 20_000 });
  await page.goto(`/vlog/${vlog}`);
  await expect(page.getByTestId("gone")).toBeVisible();
});

test("pressing the map opens the point there, with a note, a plan and a place filled in", async ({
  page,
  me,
  request,
  hasTouch,
}) => {
  test.slow();
  await agree(request, me);
  await openMap(page);
  const before = await restedOnMe(page);
  const canvas = page.locator("[data-map-frame] canvas.maplibregl-canvas");
  const box = (await canvas.boundingBox())!;
  // Beside my own pin, and above where a sheet would come.
  const at = { x: Math.round(box.width * 0.55), y: Math.round(box.height * 0.4) };
  if (hasTouch) {
    const touch = { identifier: 1, clientX: box.x + at.x, clientY: box.y + at.y };
    await canvas.dispatchEvent("touchstart", {
      touches: [touch],
      changedTouches: [touch],
      targetTouches: [touch],
    });
    await expect(page.getByTestId("point-sheet")).toBeVisible();
    await canvas.dispatchEvent("touchend", {
      touches: [],
      changedTouches: [touch],
      targetTouches: [],
    });
  } else await canvas.click({ button: "right", position: at });
  const sheet = page.getByTestId("point-sheet");
  await expect(sheet).toBeVisible();
  await expect(page.getByTestId("linked-point")).toBeVisible();
  await expect(page).toHaveURL(/\/map\?at=/);
  expectSame(await rested(page), before);
  await expect(sheet.getByTestId("happened-here")).toContainText("まだ何も起きてないよ");

  const address = new URL(page.url()).searchParams.get("at") ?? "";
  const tiles = sheet.getByTestId("action-tiles");
  await expect(tiles.getByRole("link", { name: "予定" })).toHaveAttribute(
    "href",
    new RegExp(encodeURIComponent(address).replace(/\./g, "\\.")),
  );
  await expect(tiles.getByRole("link", { name: "場所" })).toHaveAttribute(
    "href",
    /\/places\/new\?/,
  );

  // A note with the point on it already; what others read of it names where it was.
  await tiles.getByRole("button", { name: /ノート/ }).click();
  const composer = page.getByTestId("here-form");
  await composer.getByRole("textbox").first().fill("ここ好き");
  const posted = page.waitForRequest(/CreateNote$/);
  await page.getByRole("button", { name: "ノートする" }).click();
  await posted;
  await expect(composer).toHaveCount(0);
  const timeline = await rpc<object>(
    request,
    "tokuly.notes.v1.NoteService/GetUserTimeline",
    { userId: me.userId },
    me,
  );
  const [lat, lng] = address.split(",").map(Number);
  expect(JSON.stringify(timeline)).toContain(`"lat":${lat},"lng":${lng}`);

  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);
  expectSame(await rested(page), before);
});
