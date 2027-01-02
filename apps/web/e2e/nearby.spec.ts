import type { APIRequestContext, Browser, Page } from "@playwright/test";
import { standIn } from "./server";
import {
  type Account,
  befriend,
  createAccount,
  createSharingAccount,
  expect,
  keepTheMouse,
  OF_THE_WEB,
  PASSWORD,
  pressInToast,
  rpc,
  shareHere,
  test,
} from "./support";

/**
 * Nearby discovery and bumps are only taken where the account's own latest
 * fix puts it: the app sends a fresh fix first, and says so (with a retry)
 * when the server could not confirm the position.
 */

/** A spot of this test's own around Tokyo, so parallel tests do not meet each other. */
function somewhere(): { lat: number; lng: number } {
  return { lat: 35.55 + Math.random() * 0.25, lng: 139.55 + Math.random() * 0.25 };
}

/** A signed-in page in a browser context standing at `at`. */
async function pageAt(
  browser: Browser,
  baseURL: string | undefined,
  account: Account,
  at: { lat: number; lng: number },
  accuracy = 10,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL,
    locale: "ja-JP",
    permissions: ["geolocation"],
    geolocation: { latitude: at.lat, longitude: at.lng, accuracy },
  });
  // Lets a test have a device that has no fix to give any more (`failFix`), and as Safari's engine does it, one
  // that lies still: a one-off reading is never answered, and the watch gives one only as it starts.
  await context.addInitScript(() => {
    const flags = window as unknown as { failFix: boolean };
    flags.failFix = false;
    navigator.geolocation.getCurrentPosition = () => undefined;
    const watch = navigator.geolocation.watchPosition.bind(navigator.geolocation);
    navigator.geolocation.watchPosition = (success, error, options) => {
      if (!flags.failFix) return watch(success, error, options);
      setTimeout(() =>
        error?.({
          code: 2,
          message: "no fix",
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        }),
      );
      return 0;
    };
  });
  const page = await context.newPage();
  const response = await page.request.post("/api/tokuly.identity.v1.AuthService/SignIn", {
    data: { identifier: account.handle, password: PASSWORD },
    headers: OF_THE_WEB,
  });
  expect(response.ok()).toBeTruthy();
  await page.addInitScript(() => window.localStorage.setItem("tokuly.signedIn", "1"));
  return page;
}

/** Turns sharing on (once per fresh account) and waits until the own position is known. */
async function openMap(page: Page, path = "/map") {
  await page.goto(path);
  await shareHere(page);
}

/** The friends screen's "find" tab, where nearby discovery is. */
async function findTab(page: Page) {
  await page.goto("/friends");
  await page.getByRole("tab", { name: "さがす" }).click();
}

async function openNearby(page: Page) {
  await findTab(page);
  const start = page.getByRole("button", { name: "はじめる" });
  await expect(start).toBeEnabled({ timeout: 30_000 });
  await start.click();
}

/** An account that strangers nearby may find, which nobody is until they turn it on. */
async function findableAccount(request: APIRequestContext, name: string): Promise<Account> {
  const account = await createAccount(request, name);
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { nearbyDiscoverable: true } },
    account,
  );
  return account;
}

/** Reports one fix, and says whether the server took it (`acceptedCount`). */
async function report(request: APIRequestContext, who: Account, sample: Record<string, unknown>) {
  const { acceptedCount = 0 } = await rpc<{ acceptedCount?: number }>(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [sample] },
    who,
  );
  return acceptedCount;
}

test("two people with the add-friend screen open find each other", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const [aoi, ren] = [await findableAccount(request, "Aoi"), await findableAccount(request, "Ren")];
  const aoiPage = await pageAt(browser, baseURL, aoi, spot);
  const renPage = await pageAt(browser, baseURL, ren, { lat: spot.lat + 0.00005, lng: spot.lng });
  await Promise.all([openMap(aoiPage), openMap(renPage)]);
  await Promise.all([openNearby(aoiPage), openNearby(renPage)]);

  await expect(aoiPage.getByText("あなたから50m以内にいるユーザーを検索中だよ")).toBeVisible();
  await expect(aoiPage.getByText(ren.displayName, { exact: true }).first()).toBeVisible({
    timeout: 20_000,
  });
  await expect(renPage.getByText(aoi.displayName, { exact: true }).first()).toBeVisible({
    timeout: 20_000,
  });
  await expect(aoiPage.getByText("10m以内")).toBeVisible();
  await Promise.all([aoiPage.context().close(), renPage.context().close()]);
});

test("a position another app makes up is explained, and retrying with a fresh fix works", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const yui = await findableAccount(request, "Yui");
  const page = await pageAt(browser, baseURL, yui, spot);
  await openMap(page);
  // The page sends where it is once as it loads: the mock location below has to come after that.
  const sent = page.waitForResponse((response) => response.url().endsWith("/ReportLocations"));
  await findTab(page);
  await sent;
  await expect(page.getByRole("button", { name: "はじめる" })).toBeEnabled({
    timeout: 30_000,
  });

  // The device has no fix to give right now, and the last one the server got was a mock location.
  await page.evaluate(() => {
    (window as unknown as { failFix: boolean }).failFix = true;
  });
  await expect
    .poll(() =>
      report(request, yui, {
        position: spot,
        accuracyMeters: 10,
        // (Two seconds ago: the server drops a fix that is not a second after the last one it took,
        // the page's before this and the page's next, which is near.)
        recordedAt: new Date(Date.now() - 2000).toISOString(),
        mocked: true,
      }),
    )
    .toBe(1);
  await page.getByRole("button", { name: "はじめる" }).click();
  const notice = page
    .locator("[data-sonner-toast]")
    .filter({ hasText: "いまの場所は、ほかのアプリが決めてるみたい" });
  await expect(notice).toContainText("そのアプリをオフにして、もう一度ためしてね");

  // The device has a fix again (it moved a step): the retry sends it first and the search starts.
  await page.evaluate(() => {
    (window as unknown as { failFix: boolean }).failFix = false;
  });
  await page
    .context()
    .setGeolocation({ latitude: spot.lat + 0.00002, longitude: spot.lng, accuracy: 10 });
  await pressInToast(notice.getByRole("button", { name: "もう一度" }));
  await expect(page.getByText("あなたから50m以内にいるユーザーを検索中だよ")).toBeVisible();
  await expect(notice).toHaveCount(0);
  await page.context().close();
});

test("someone nearby discovery is off for is told so in the card, which does not move, and led to the setting", async ({
  browser,
  baseURL,
  request,
}) => {
  // Off is what an account starts with.
  const sora = await createAccount(request, "Sora");
  const page = await pageAt(browser, baseURL, sora, somewhere());
  await openMap(page);
  await findTab(page);
  const start = page.getByRole("button", { name: "はじめる" });
  await expect(start).toBeEnabled({ timeout: 30_000 });
  const before = await start.boundingBox();
  await start.click();

  const refusal = page.getByRole("link", {
    name: "先にプライバシー設定で「近くの人」をオンにしてね",
  });
  await expect(refusal).toBeVisible();
  await expect(page.getByText("あなたから50m以内にいるユーザーを検索中だよ")).toHaveCount(0);
  await expect(start).toBeEnabled();
  // (Without the pointer on it, which lifts it, and once it sprang back from the press.)
  await page.mouse.move(0, 0);
  await expect.poll(() => start.boundingBox()).toEqual(before);

  await refusal.click();
  await expect(page).toHaveURL(/\/settings\/privacy$/);
  const setting = page.getByRole("switch", { name: /近くの人/ });
  await setting.click();
  await expect(setting).toBeChecked();
  await openNearby(page);
  await expect(page.getByText("あなたから50m以内にいるユーザーを検索中だよ")).toBeVisible();
  await page.context().close();
});

test("a search the network cuts off stops saying it searches", async ({
  browser,
  baseURL,
  request,
}) => {
  const rei = await findableAccount(request, "Rei");
  const page = await pageAt(browser, baseURL, rei, somewhere());
  await openMap(page);
  await findTab(page);
  await expect(page.getByRole("button", { name: "はじめる" })).toBeEnabled({
    timeout: 30_000,
  });
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "はじめる" }).click();
  const notice = page.locator("[data-sonner-toast]").filter({ hasText: "オフライン" });
  await expect(notice.getByRole("button", { name: "もう一度" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "はじめる" })).toBeEnabled();
  await page.context().close();
});

test("a bump from a friend's sheet sends a fresh fix and bumps a friend shaking at the same spot", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const [me, aoi] = [
    await createSharingAccount(request, "Me"),
    await createSharingAccount(request, "Aoi"),
  ];
  await befriend(request, me, aoi);
  await report(request, aoi, {
    position: spot,
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  });
  const page = await pageAt(browser, baseURL, me, spot);
  await openMap(page, `/map?friend=${aoi.userId}`);

  await page.getByTestId("friend-sheet").getByTestId("nudge-bump").click();
  // Aoi shakes too, over the API, until the two shakes meet.
  await expect
    .poll(
      async () =>
        (
          await rpc<{ bumps?: unknown[] }>(
            request,
            "tokuly.social.v1.InteractionService/Bump",
            { location: spot, accuracyMeters: 10, intensity: 1.5 },
            aoi,
          )
        ).bumps?.length ?? 0,
      { intervals: [400] },
    )
    .toBe(1);
  await expect(page.getByText(`${aoi.displayName}とバンプ！`, { exact: false })).toBeVisible();
  await page.context().close();
});

test("a bump of a device that lies still sends a fix of that moment", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const [me, aoi] = [
    await createSharingAccount(request, "Me"),
    await createSharingAccount(request, "Aoi"),
  ];
  await befriend(request, me, aoi);
  await report(request, aoi, {
    position: spot,
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  });
  const page = await pageAt(browser, baseURL, me, spot);
  // The reading the page has is a minute old by the time of the press.
  await page.addInitScript(() => {
    const watch = navigator.geolocation.watchPosition.bind(navigator.geolocation);
    let first = true;
    navigator.geolocation.watchPosition = (success, error, options) =>
      watch(
        ({ coords, timestamp }) => {
          const age = first ? 60_000 : 0;
          first = false;
          success({ coords, timestamp: timestamp - age } as GeolocationPosition);
        },
        error,
        options,
      );
  });
  await openMap(page, `/map?friend=${aoi.userId}`);
  const takenAt = async () => {
    const { locations = [] } = await rpc<{
      locations?: { userId: string; recordedAt?: string }[];
    }>(request, "tokuly.geo.v1.LocationService/ListFriendLocations", {}, aoi);
    const mine = locations.find((location) => location.userId === me.userId);
    return Date.parse(mine?.recordedAt ?? "") || 0;
  };
  await expect.poll(takenAt).toBeGreaterThan(0);
  const before = await takenAt();

  await page.getByTestId("friend-sheet").getByTestId("nudge-bump").click();
  await expect.poll(takenAt).toBeGreaterThan(before + 30_000);
  await page.context().close();
});

test("a bump from a friend's profile is answered on that page", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const [me, aoi] = [
    await createSharingAccount(request, "Me"),
    await createSharingAccount(request, "Aoi"),
  ];
  await befriend(request, me, aoi);
  await report(request, aoi, {
    position: spot,
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  });
  const page = await pageAt(browser, baseURL, me, spot);
  await openMap(page);
  await page.goto(`/u/${aoi.handle}`);
  await page.getByTestId("profile-more").click();
  await page.getByRole("menuitem", { name: "バンプ" }).click();
  await expect
    .poll(
      async () =>
        (
          await rpc<{ bumps?: unknown[] }>(
            request,
            "tokuly.social.v1.InteractionService/Bump",
            { location: spot, accuracyMeters: 10, intensity: 1.5 },
            aoi,
          )
        ).bumps?.length ?? 0,
      { intervals: [400] },
    )
    .toBe(1);
  await expect(
    page.locator("[data-sonner-toast]", { hasText: `${aoi.displayName}とバンプ！` }),
  ).toHaveCount(1);
  await expect(page).toHaveURL(new RegExp(`/u/${aoi.handle}`));
  await page.context().close();
});

for (const [length, more] of [
  ["a short", 0],
  ["a long", 300],
] as const)
  test(`${length} press through a toast that the app takes away meanwhile is the page's under it`, async ({
    browser,
    baseURL,
    request,
  }, { project }) => {
    test.skip((project.use.viewport?.width ?? 0) >= 768, "on wide screens toasts are at the top");
    const spot = somewhere();
    const [me, aoi] = [
      await createSharingAccount(request, "Me"),
      await createSharingAccount(request, "Aoi"),
    ];
    await befriend(request, me, aoi);
    await report(request, aoi, {
      position: spot,
      accuracyMeters: 10,
      recordedAt: new Date().toISOString(),
    });
    const page = await pageAt(browser, baseURL, me, spot);
    const server = await standIn(page);
    // Nobody answers the bump, as soon as the test says so.
    let answer = () => {};
    const answered = new Promise<void>((resolve) => {
      answer = resolve;
    });
    await server.route("**/tokuly.social.v1.InteractionService/Bump", async (route) => {
      await answered;
      await route.fulfill({ contentType: "application/proto", body: "" });
    });
    await openMap(page);
    await page.goto(`/u/${aoi.handle}`);
    const tab = page.getByRole("tab", { name: "返信" });
    const at = await tab.boundingBox();
    if (!at) throw new Error("no tab");
    // As high as it takes for the tab to stand just above the tab bar, where toasts do.
    await page.setViewportSize({ width: 390, height: Math.round(at.y + at.height / 2) + 84 + 28 });
    const toasts = page.locator("[data-sonner-toast]");
    await expect(toasts).toHaveCount(0);
    await page.getByTestId("profile-more").click();
    await page.getByRole("menuitem", { name: "バンプ" }).click();
    const waiting = toasts.and(page.locator('[data-type="loading"]'));
    await expect(waiting).toHaveAttribute("data-mounted", "true");
    await expect.poll(() => waiting.evaluate((toast) => toast.getAnimations().length)).toBe(0);

    const middle = { x: at.x + at.width / 2, y: at.y + at.height / 2 };
    await keepTheMouse(page);
    const places = () =>
      waiting.evaluateAll((list) => list.map((toast) => toast.getBoundingClientRect().toJSON()));
    const before = await places();
    expect(
      await waiting.evaluate(
        (toast, { x, y }) => toast.contains(document.elementFromPoint(x, y)),
        middle,
      ),
      "the toast lies on the tab",
    ).toBe(true);
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    answer();
    await expect(toasts.filter({ hasText: "🤷" })).toBeVisible();
    await page.waitForTimeout(more);
    expect(await places(), "it stays where it is").toEqual(before);
    await page.mouse.up();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(waiting).toHaveCount(0);
    await page.context().close();
  });

test("approximate location is called out before asking the server", async ({
  browser,
  baseURL,
  request,
}) => {
  const spot = somewhere();
  const mio = await createAccount(request, "Mio");
  const page = await pageAt(browser, baseURL, mio, spot, 1500);
  await openMap(page);
  await openNearby(page);
  const notice = page.locator("[data-sonner-toast]").filter({ hasText: "正確な位置情報" });
  await expect(notice).toContainText("正確な位置情報をオンにしてね！");
  await expect(notice.getByRole("button", { name: "もう一度" })).toBeVisible();
  await page.context().close();
});
