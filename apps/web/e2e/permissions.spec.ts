import type { Browser, Page, TestInfo } from "@playwright/test";
import {
  type Account,
  befriend,
  createAccount,
  expect,
  howToAllow,
  rpc,
  signInAs,
  test,
} from "./support";

// A permission is asked one way (docs/develop/ui.md, "Permissions and the first run"): our
// explanation first, the browser's prompt only from a tap on it, and a refusal shown as a state
// with this browser's steps. The chat's place sharing stands in for every feature that asks.

/**
 * A browser whose location permission is `state` (the test browser allows it outright), counting how
 * often the page reaches for the position: that is when a real browser would prompt. Asked while
 * not allowed, it answers as a person who said no.
 */
async function browserWithLocation(
  browser: Browser,
  testInfo: TestInfo,
  me: Account,
  state: "prompt" | "denied",
): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  await context.addInitScript((initial) => {
    const fake = window as unknown as { positionAsked: number; geoState: string };
    fake.positionAsked = 0;
    fake.geoState = initial;
    const query = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (descriptor) =>
      descriptor.name === "geolocation"
        ? Promise.resolve({
            state: fake.geoState,
            addEventListener() {},
            removeEventListener() {},
          } as unknown as PermissionStatus)
        : query(descriptor);
    navigator.geolocation.getCurrentPosition = (_success, error) => {
      fake.positionAsked += 1;
      fake.geoState = "denied";
      error?.({
        code: 1,
        message: "denied",
        PERMISSION_DENIED: 1,
        POSITION_UNAVAILABLE: 2,
        TIMEOUT: 3,
      });
    };
  }, state);
  const page = await context.newPage();
  await signInAs(page, me);
  return page;
}

async function openPlaceSharing(page: Page, me: Account, request: Parameters<typeof rpc>[0]) {
  const friend = await createAccount(request, "mika");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  await page.getByTestId("composer").getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "位置情報" }).click();
  await expect(page.getByRole("dialog", { name: "位置情報を送る" })).toBeVisible();
}

const positionAsked = (page: Page) =>
  page.evaluate(() => (window as unknown as { positionAsked: number }).positionAsked);

test("the position is explained before the browser is asked, and later asks nothing", async ({
  browser,
  request,
  me,
}, testInfo) => {
  const page = await browserWithLocation(browser, testInfo, me, "prompt");
  await openPlaceSharing(page, me, request);
  // Opening the screen asks nothing: the map starts elsewhere and says so.
  await expect(page.getByText("現在地がわからないので")).toBeVisible();
  expect(await positionAsked(page)).toBe(0);

  await page.getByRole("button", { name: "現在地にもどす" }).click();
  const explain = page.getByRole("dialog", { name: "位置情報をつかってもいい？" });
  await expect(explain).toContainText("ピンを、いまいるところに置くのに使うよ。");
  await expect(explain.getByTestId("permission-fallback")).toContainText("許可しなくても");
  await explain.getByRole("button", { name: "あとで" }).click();
  await expect(explain).toHaveCount(0);
  expect(await positionAsked(page)).toBe(0);
  // The place can still be chosen and sent by hand.
  await expect(page.getByRole("button", { name: "この場所を送る" })).toBeEnabled();

  // From the explanation's button, the browser's own prompt (refused here).
  await page.getByRole("button", { name: "現在地にもどす" }).click();
  await explain.getByRole("button", { name: "許可する" }).click();
  await expect(explain).toHaveCount(0);
  expect(await positionAsked(page)).toBe(1);
  await page.context().close();
});

test("once refused, a tap shows how to allow it in this browser instead of asking", async ({
  browser,
  browserName,
  request,
  me,
}, testInfo) => {
  const page = await browserWithLocation(browser, testInfo, me, "denied");
  await openPlaceSharing(page, me, request);
  await page.getByRole("button", { name: "現在地にもどす" }).click();
  const refused = page.getByRole("dialog", { name: "位置情報がオフになってるよ" });
  // This browser's steps, and what works without it.
  await expect(refused).toContainText(howToAllow(browserName, "位置情報"));
  await expect(refused.getByTestId("permission-refused")).toContainText(
    "場所は地図や検索からえらべるよ。",
  );
  expect(await positionAsked(page)).toBe(0);
  await refused.getByRole("button", { name: "あとで" }).click();
  await expect(refused).toHaveCount(0);
  await page.context().close();
});
