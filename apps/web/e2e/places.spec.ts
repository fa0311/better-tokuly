import type { APIRequestContext } from "@playwright/test";
import type { Server } from "./server";
import {
  type Account,
  answerSignOut,
  createAccount,
  expect,
  make,
  pressInToast,
  rpc,
  test,
  withoutWebGl,
} from "./support";

interface Point {
  lat: number;
  lng: number;
}

interface Place {
  id: string;
  name: string;
  center: Point;
  label?: string;
}

/** Where the browser says the device is (see playwright.config.ts): Shibuya crossing. */
const DEVICE: Point = { lat: 35.6595, lng: 139.7005 };

// Stays are reported somewhere of the test's own in Tokyo: the database is
// shared, and a stay next to someone else's public place would be a visit
// there instead of a spot worth suggesting.
const somewhereInTokyo = (): Point => ({
  lat: 35.66 + Math.random() * 0.08,
  lng: 139.6 + Math.random() * 0.15,
});

function east(from: Point, meters: number): Point {
  return {
    lat: from.lat,
    lng: from.lng + meters / (111_320 * Math.cos((from.lat * Math.PI) / 180)),
  };
}

function metersBetween(a: Point, b: Point): number {
  const north = (b.lat - a.lat) * 111_320;
  const eastward = (b.lng - a.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(north, eastward);
}

const myPlaces = async (request: APIRequestContext, as: Account) =>
  (await rpc<{ places?: Place[] }>(request, "tokuly.geo.v1.PlaceService/ListMyPlaces", {}, as))
    .places ?? [];

const uniqueName = (base: string) => `${base}${Math.random().toString(36).slice(2, 8)}`;

// The map draws with software WebGL here: give it time before touching what is on it.
const MAP_TIMEOUT = 40_000;

test("a place is created by dragging a pin, renamed and deleted", async ({ page, request, me }) => {
  test.slow();
  await page.goto("/places");
  await page.getByTestId("nothing-myPlaces").getByRole("link", { name: "場所を追加" }).click();
  await expect(page).toHaveURL(/\/places\/new$/);

  // The pin starts where the device is; drag it somewhere else.
  const pin = page.getByTestId("place-pin");
  await expect(pin).toBeVisible({ timeout: MAP_TIMEOUT });
  await expect(page.getByTestId("place-area")).toContainText("渋谷区");
  const box = (await pin.boundingBox())!;
  const grab = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x + 40, grab.y - 30, { steps: 5 });
  await page.mouse.move(grab.x + 90, grab.y - 70, { steps: 5 });
  await page.mouse.up();

  await page.getByRole("textbox", { name: "なまえ" }).fill("ひみつ基地");
  await page.getByRole("button", { name: "☕" }).click();
  await page.getByRole("button", { name: "この場所を登録する" }).click();

  await expect(page.getByText("場所を登録したよ！")).toBeVisible();
  await expect(page).toHaveURL(/\/places\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "ひみつ基地", level: 1 })).toBeVisible();
  const [created] = await myPlaces(request, me);
  expect(created?.name).toBe("ひみつ基地");
  // The place is where the pin was dropped, not where it started.
  expect(metersBetween(DEVICE, created!.center)).toBeGreaterThan(20);
  expect(metersBetween(DEVICE, created!.center)).toBeLessThan(2000);

  // Rename it.
  await page.getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
  await expect(page).toHaveURL(/\/edit$/);
  await page.getByRole("textbox", { name: "なまえ" }).fill("ひみつ基地2号");
  await page.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByRole("heading", { name: "ひみつ基地2号", level: 1 })).toBeVisible();
  expect((await myPlaces(request, me))[0]?.name).toBe("ひみつ基地2号");

  // Delete it, behind a confirmation.
  await page.getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await page
    .getByRole("dialog", { name: "「ひみつ基地2号」を削除する？" })
    .getByRole("button", { name: "削除する" })
    .click();
  await expect(page).toHaveURL(/\/places$/);
  await expect(page.getByText("じぶんの場所を作ろう！")).toBeVisible();
  expect(await myPlaces(request, me)).toHaveLength(0);
});

test("a spot the server noticed is suggested, and accepting it makes it a place", async ({
  page,
  request,
  me,
}) => {
  // Three stays of six minutes at one spot within the last hour and a half, each ended by walking off.
  const spot = somewhereInTokyo();
  const samples = [];
  for (const minutesAgo of [90, 60, 30]) {
    const start = Date.now() - minutesAgo * 60_000;
    for (let index = 0; index <= 12; index++)
      samples.push({
        position: spot,
        accuracyMeters: 10,
        recordedAt: new Date(start + index * 30_000).toISOString(),
      });
    for (let index = 1; index <= 12; index++) {
      samples.push({
        position: east(spot, index * 25),
        accuracyMeters: 10,
        recordedAt: new Date(start + 6 * 60_000 + index * 10_000).toISOString(),
      });
    }
  }
  const reported = await rpc<{ acceptedCount?: number }>(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples },
    me,
  );
  expect(reported.acceptedCount).toBe(samples.length);

  await page.goto("/places");
  const suggestions = page.getByRole("region", { name: "よく行く場所を登録する？" });
  await expect(suggestions.getByText(/ここ、「.+のよく行く場所」かも？/)).toBeVisible();
  await expect(suggestions.getByText(/3回・合計 \d+分/)).toBeVisible();
  await suggestions.getByRole("button", { name: "登録する" }).click();

  await expect(suggestions.getByTestId("decided")).toHaveText(/「.+のよく行く場所」を登録したよ！/);
  // It is a place of mine now, at that spot.
  await expect(
    page
      .getByRole("region", { name: "つくった場所" })
      .getByRole("link", { name: /のよく行く場所/ }),
  ).toBeVisible();
  const [place] = await myPlaces(request, me);
  expect(metersBetween(spot, place!.center)).toBeLessThan(60);
});

test("a suggestion can be put off", async ({ page, request, me }) => {
  const spot = somewhereInTokyo();
  const samples = [];
  for (const minutesAgo of [90, 60, 30]) {
    const start = Date.now() - minutesAgo * 60_000;
    for (let index = 0; index <= 12; index++)
      samples.push({
        position: spot,
        accuracyMeters: 10,
        recordedAt: new Date(start + index * 30_000).toISOString(),
      });
    for (let index = 1; index <= 12; index++) {
      samples.push({
        position: east(spot, index * 25),
        accuracyMeters: 10,
        recordedAt: new Date(start + 6 * 60_000 + index * 10_000).toISOString(),
      });
    }
  }
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, me);

  await page.goto("/places");
  const suggestions = page.getByRole("region", { name: "よく行く場所を登録する？" });
  await suggestions.getByRole("button", { name: "あとで" }).click();
  await expect(suggestions.getByTestId("decided")).toHaveText("またあとでね");
  await page.reload();
  await expect(page.getByRole("heading", { name: "いつもの場所" })).toBeVisible();
  await expect(suggestions).toHaveCount(0);
  expect(await myPlaces(request, me)).toHaveLength(0);

  // What the device remembers is this account's, holds no coordinates, and goes on sign-out.
  const remembered = () =>
    page.evaluate(() =>
      Object.entries(window.localStorage).filter(([key]) => key.startsWith("tokuly.places.")),
    );
  const entries = await remembered();
  expect(entries.map(([key]) => key)).toEqual([`tokuly.places.dismissed.${me.userId}`]);
  expect(entries[0]![1]).toMatch(/^\["[0-9a-z]{1,7}"\]$/);
  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);
  expect(await remembered()).toEqual([]);
});

test("the pin can be placed without a pointer: move the map, then put the pin at its centre", async ({
  page,
  request,
  me,
}) => {
  test.slow();
  await page.goto("/places/new");
  await expect(page.getByTestId("place-pin")).toBeVisible({ timeout: MAP_TIMEOUT });

  // The map pans with the arrow keys; the button brings the pin to wherever its centre is now.
  const canvas = page.locator(".maplibregl-canvas");
  await canvas.focus();
  await expect(canvas).toBeFocused();
  for (let press = 0; press < 4; press++) await page.keyboard.press("ArrowRight");
  // The canvas can be visible before the keyboard pan has finished, especially with software WebGL.
  // Read the map's camera instead of guessing how long its animation takes on this runner.
  const map = page.locator(".maplibregl-map");
  await expect
    .poll(
      async () => {
        const center = await map.evaluate((element) => {
          const instance = (
            element as HTMLDivElement & {
              tokulyMap?: {
                getCenter(): { lat: number; lng: number };
                isMoving(): boolean;
              };
            }
          ).tokulyMap;
          const at = instance?.getCenter();
          return {
            moving: instance?.isMoving() ?? true,
            lat: at?.lat ?? 0,
            lng: at?.lng ?? 0,
          };
        });
        return !center.moving && metersBetween(DEVICE, { lat: center.lat, lng: center.lng }) > 20;
      },
      { timeout: MAP_TIMEOUT, intervals: [100] },
    )
    .toBe(true);
  await page.getByRole("button", { name: "マップの中心にピンを置く" }).focus();
  await page.keyboard.press("Enter");

  await page.getByRole("textbox", { name: "なまえ" }).fill("キーボードの場所");
  await page.getByRole("button", { name: "この場所を登録する" }).click();
  await expect(page).toHaveURL(/\/places\/[0-9a-f-]{36}$/);
  const [place] = await myPlaces(request, me);
  expect(metersBetween(DEVICE, place!.center)).toBeGreaterThan(20);
});

test("a search result opens the map at the place, its page is one tap further, and checking in, saving and reacting work there", async ({
  page,
  request,
  me,
}) => {
  test.slow();
  // Someone else's public place.
  const owner = await createAccount(request, "Owner");
  const name = uniqueName("たこ焼きe2e");
  const { place } = await rpc<{ place: Place }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name,
      emoji: "🐙",
      label: "PLACE_LABEL_CUSTOM",
      center: somewhereInTokyo(),
      radiusMeters: 60,
      visibility: "VISIBILITY_PUBLIC",
      category: "food",
    },
    owner,
  );

  await page.goto("/places");
  await page.getByRole("tab", { name: "さがす" }).click();
  await page.getByRole("searchbox", { name: "場所をさがす" }).fill(name);
  await page.getByRole("link", { name: new RegExp(name) }).click();

  // On the map, with its sheet; its own page is one tap further, and leads back there.
  const sheet = page.getByTestId("place-sheet");
  await expect(sheet).toContainText(name);
  await expect(page).toHaveURL(/\/map/);
  await sheet.getByRole("link", { name: new RegExp(name) }).click();
  await expect(page).toHaveURL(new RegExp(`/places/${place.id}$`));
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  await page.getByTestId("place-show-on-map").click();
  await expect(sheet).toContainText(name);
  // Back closes the sheet, and then leaves the map.
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/places/${place.id}$`));
  await expect(page.getByTestId("place-address")).toContainText("東京都");
  // The credit the place-name data asks for is next to the address.
  await expect(page.getByText("Place names ©")).toBeVisible();
  await expect(page.getByText("ごはん")).toBeVisible();
  await expect(page.getByText("まだ行ってないよ。着いたらチェックインしてみよう！")).toBeVisible();

  // Check in with a few words.
  await page.getByRole("button", { name: "チェックイン" }).click();
  const dialog = page.getByRole("dialog", { name: "いまここ！" });
  await expect(dialog.getByText(name)).toBeVisible();
  await dialog.getByRole("textbox", { name: "ひとこと" }).fill("たこ焼きなう");
  await dialog.getByRole("button", { name: "チェックイン！" }).click();
  await expect(page.getByText("チェックインしたよ！")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "じぶんの訪問" }).getByText("1回行ったよ"),
  ).toBeVisible();
  const { visits } = await rpc<{
    visits?: { checkIn?: boolean; message?: string; place?: { id: string } }[];
  }>(request, "tokuly.geo.v1.HistoryService/ListVisits", {}, me);
  expect(visits?.[0]).toMatchObject({
    checkIn: true,
    message: "たこ焼きなう",
    place: { id: place.id },
  });

  // Add it to my favourites: it shows up on that tab.
  const save = page.getByTestId("action-tiles").getByRole("button", { name: "お気に入り" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");

  // A public place is a subject: it takes reactions and comments.
  const talk = page.getByRole("region", { name: "リアクションとコメント" });
  await expect(talk).toBeVisible();
  await talk.getByLabel("コメントを書く…").fill("ここのたこ焼きすき！");
  await talk.getByRole("button", { name: "コメント", exact: true }).click();
  await expect(talk.getByTestId("comment-text")).toHaveText("ここのたこ焼きすき！");

  await page.goto("/places?tab=saved");
  await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  // And with everything else that is saved, as a place.
  await page.goto("/bookmarks?kind=place");
  await expect(page.getByTestId("bookmark").filter({ hasText: name })).toHaveCount(1);
});

test("a browser without maps shows everything else of a place, and says so on the map's own page", async ({
  page,
  request,
  me,
}) => {
  const name = uniqueName("ちずなしe2e");
  const { place } = await rpc<{ place: Place }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    { name, label: "PLACE_LABEL_CUSTOM", center: somewhereInTokyo(), radiusMeters: 60 },
    me,
  );
  await withoutWebGl(page);
  await page.goto(`/places/${place.id}`);
  await expect(page.getByTestId("no-map")).toContainText("このブラウザでは地図を表示できないよ");
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  await expect(page.getByTestId("action-tiles")).toBeVisible();

  // Nobody is told to drag a pin that is not there.
  await page.goto(`/places/${place.id}/edit`);
  await expect(page.getByTestId("no-map")).toBeVisible();
  await expect(page.getByText("マップが出ないと、ピンは動かせないよ")).toBeVisible();
  await expect(page.getByText("ピンをドラッグするか")).toHaveCount(0);

  await page.goto("/map");
  await expect(
    page.getByRole("heading", { name: "このブラウザでは地図を表示できないよ", level: 1 }),
  ).toBeVisible();
});

test("the star and the bookmark of a place say what each does, and taking the star off leaves it saved", async ({
  page,
  request,
  me: _me,
}) => {
  const owner = await createAccount(request, "Owner");
  const { place } = await rpc<{ place: Place }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name: uniqueName("ほしの場所e2e"),
      label: "PLACE_LABEL_CUSTOM",
      center: somewhereInTokyo(),
      radiusMeters: 60,
      visibility: "VISIBILITY_PUBLIC",
    },
    owner,
  );
  await page.goto(`/places/${place.id}`);
  const star = page.getByTestId("action-tiles").getByRole("button", { name: "お気に入り" });
  const talk = page.getByRole("region", { name: "リアクションとコメント" });
  const saved = talk.getByRole("button", { name: /保存済み/ });
  await expect(talk.getByRole("button", { name: "保存する", exact: true })).toBeVisible();

  await star.click();
  await expect(
    page.getByText("お気に入りに追加したよ！地図にも出るよ", { exact: true }),
  ).toBeVisible();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(saved).toHaveAttribute("aria-pressed", "true");

  // The same list among the collections says what it is for.
  await saved.click();
  const chooser = page.getByRole("dialog", { name: "コレクションに入れる" });
  await expect(chooser.getByRole("checkbox", { name: /お気に入り/ })).toContainText(
    "地図に出る場所",
  );
  await chooser.getByRole("button", { name: "完了" }).click();

  await star.click();
  await expect(
    page.getByText("お気に入りからはずしたよ。保存したものには残っているよ", { exact: true }),
  ).toBeVisible();
  await expect(star).toHaveAttribute("aria-pressed", "false");
  await expect(saved).toHaveAttribute("aria-pressed", "true");
  await page.goto("/bookmarks?kind=place");
  await expect(page.getByTestId("bookmark").filter({ hasText: place.name })).toHaveCount(1);
});

test("checking in says that it looks for the position, and can look again when it was not found", async ({
  page,
  me: _me,
}) => {
  // A device that finds nothing until it is told to.
  await page.addInitScript(() => {
    const read = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
    const device = window as unknown as { fails?: () => void; finds?: boolean };
    navigator.geolocation.getCurrentPosition = (success, error, options) => {
      if (device.finds) return read(success, error, options);
      device.fails = () =>
        error?.({ code: 3, message: "timeout", PERMISSION_DENIED: 1 } as GeolocationPositionError);
    };
  });
  await page.goto("/places");
  await make(page, "チェックイン");
  const dialog = page.getByRole("dialog", { name: "いまここ！" });
  const submit = dialog.getByRole("button", { name: "チェックイン！" });
  await expect(dialog.getByText("現在地をさがしてるよ")).toBeVisible();
  await expect(submit).toBeDisabled();
  const message = dialog.getByLabel("ひとこと");
  const top = async () => (await message.boundingBox())?.y;
  await page.waitForTimeout(500);
  const before = await top();

  await page.evaluate(() => (window as unknown as { fails(): void }).fails());
  await expect(dialog.getByText("現在地がわからなかったよ")).toBeVisible();
  expect(await top()).toBe(before);
  await page.evaluate(() => {
    (window as unknown as { finds: boolean }).finds = true;
  });
  await dialog.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(dialog.getByRole("button", { name: "いまここ(渋谷区)" })).toBeVisible();
  // On a phone what is under the places has not moved.
  if ((page.viewportSize()?.width ?? 0) < 640) expect(await top()).toBe(before);
  await expect(submit).toBeEnabled();
});

test("checking in here uses the current position and shows on the map and in today's history", async ({
  page,
  request,
  me,
}) => {
  await page.goto("/places");
  await make(page, "チェックイン");
  const dialog = page.getByRole("dialog", { name: "いまここ！" });
  await expect(dialog.getByRole("button", { name: "いまここ(渋谷区)" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await dialog.getByRole("button", { name: "チェックイン！" }).click();
  await expect(page.getByText("チェックインしたよ！")).toBeVisible();

  const { visits } = await rpc<{ visits?: { checkIn?: boolean; center?: Point }[] }>(
    request,
    "tokuly.geo.v1.HistoryService/ListVisits",
    {},
    me,
  );
  expect(visits).toHaveLength(1);
  expect(visits![0]!.checkIn).toBe(true);
  expect(metersBetween(DEVICE, visits![0]!.center!)).toBeLessThan(100);

  // The toast leads to the spot on the map, where the check-in is what happened.
  await pressInToast(page.getByRole("button", { name: "マップで見る" }));
  await expect(page).toHaveURL(/\/map/);
  await expect(page.getByTestId("happened-here").getByTestId("happening-row")).toHaveCount(1);

  // And it is in the history of the day.
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date());
  await page.goto(`/lookback/${today}`);
  await expect(page.getByTestId("day-timeline").getByRole("listitem")).toHaveCount(1);
});

test("a place name from the map data can be turned into a place of mine", async ({
  page,
  me: _me,
}) => {
  await page.goto("/places?tab=search&q=札幌");
  // An area is on the map like any other result, and becomes a place there.
  const hit = page.getByTestId("place-finder").getByRole("link", { name: /札幌/ }).first();
  await expect(hit).toBeVisible();
  await expect(page.getByText("Place names ©")).toBeVisible();
  await hit.click();
  const sheet = page.getByTestId("point-sheet");
  const name = (await sheet.getByRole("heading").first().textContent()) ?? "";
  expect(name).toContain("札幌");
  await sheet.getByRole("link", { name: "場所を追加" }).click();

  await expect(page).toHaveURL(/\/places\/new\?/);
  await expect(page.getByRole("textbox", { name: "なまえ" })).toHaveValue(name);
});

test("home is offered as one of the usual spots and stays private", async ({
  page,
  request,
  me,
}) => {
  await page.goto("/places");
  await page.getByRole("link", { name: "おうちを登録する" }).click();
  await expect(page).toHaveURL(/\/places\/new\?label=home$/);
  await expect(page.getByRole("button", { name: "おうち" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("textbox", { name: "なまえ" })).toHaveValue("おうち");
  await expect(
    page
      .getByText("おうち・学校・職場はいつも「じぶんだけ」。ともだちにはバッジだけ見えるよ")
      .first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "この場所を登録する" }).click();

  await expect(page).toHaveURL(/\/places\/[0-9a-f-]{36}$/);
  const [home] = await rpc<{ places: { label: string; visibility: string }[] }>(
    request,
    "tokuly.geo.v1.PlaceService/ListMyPlaces",
    {},
    me,
  ).then((response) => response.places);
  expect(home).toMatchObject({ label: "PLACE_LABEL_HOME", visibility: "VISIBILITY_PRIVATE" });
});

/** Holds the answers to `method` until the returned function is called. */
async function heldBack(server: Server, method: string): Promise<() => void> {
  let letGo = () => {};
  const free = new Promise<void>((resolve) => {
    letGo = resolve;
  });
  await server.route(`**/${method}`, async (route) => {
    await free;
    await route.continue();
  });
  return letGo;
}

test("my places come once it is known whether anything stands over them", async ({
  page,
  server,
  me: _me,
}) => {
  const answer = await heldBack(server, "tokuly.geo.v1.PlaceService/ListPlaceSuggestions");
  await page.goto("/places");
  // Also while nobody sees it, which a role would not find.
  const usual = page.locator("main h2", { hasText: "いつもの場所" });
  await expect(usual).toBeAttached();
  await expect(usual).toBeHidden();
  answer();
  await expect(usual).toBeVisible();
});

test("the finder shows my places once it knows which is nearest, and none changes places after", async ({
  page,
  request,
  server,
  me,
}) => {
  const add = (name: string, center: Point) =>
    rpc(
      request,
      "tokuly.geo.v1.PlaceService/CreatePlace",
      {
        name,
        label: "PLACE_LABEL_CUSTOM",
        center,
        radiusMeters: 80,
        visibility: "VISIBILITY_PRIVATE",
      },
      me,
    );
  await add("ここの場所", DEVICE);
  await add("むこうの場所", east(DEVICE, 400));
  const answer = await heldBack(server, "tokuly.geo.v1.PlaceService/SearchPlaces");
  await page.goto("/places?tab=search");
  const finder = page.getByTestId("place-finder");
  await expect(finder.getByRole("searchbox")).toBeVisible();
  await expect(finder.locator("[data-held]")).toHaveCount(1);
  await expect(finder.getByRole("link", { name: /の場所/ })).toHaveCount(0);
  await expect(finder.getByText("Place names ©")).toBeHidden();
  answer();
  const mine = finder.getByRole("region", { name: "じぶんの場所" }).getByRole("link");
  await expect(mine).toHaveText([/ここの場所/, /むこうの場所/]);
  await expect(finder.getByText("Place names ©")).toBeVisible();
});
