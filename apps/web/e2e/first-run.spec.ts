import type { Browser, Page, TestInfo } from "@playwright/test";
import { expect, howToAllow, PASSWORD, test } from "./support";

// After signing up, a short first run (docs/develop/ui.md, "Permissions and the first run"): the
// picture and name, location sharing, notifications and finding friends, one step a screen. Each
// step can be skipped, the run goes on from where it stood after a reload, and it never comes back
// once over. The location step asks the browser only from its button, granted or refused.

/**
 * A visitor's browser whose location permission is still to be asked; asked, the person answers
 * `answer`. The answer outlives a reload of the tab, as a browser's would.
 */
async function browserAnswering(
  browser: Browser,
  testInfo: TestInfo,
  answer: "granted" | "denied",
): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  await context.addInitScript((answer) => {
    const fake = window as unknown as { positionAsked: number };
    fake.positionAsked = Number(sessionStorage.getItem("e2e.positionAsked") ?? 0);
    const state = () => sessionStorage.getItem("e2e.geoState") ?? "prompt";
    const query = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (descriptor) =>
      descriptor.name === "geolocation"
        ? Promise.resolve({
            state: state(),
            addEventListener() {},
            removeEventListener() {},
          } as unknown as PermissionStatus)
        : query(descriptor);
    const position = {
      coords: { latitude: 35.681, longitude: 139.767, accuracy: 12 },
      timestamp: Date.now(),
    } as GeolocationPosition;
    const denied = {
      code: 1,
      message: "denied",
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
    } as GeolocationPositionError;
    navigator.geolocation.getCurrentPosition = (success, error) => {
      if (state() === "prompt") {
        fake.positionAsked += 1;
        sessionStorage.setItem("e2e.positionAsked", String(fake.positionAsked));
        sessionStorage.setItem("e2e.geoState", answer);
      }
      if (state() === "granted") success({ ...position, timestamp: Date.now() });
      else error?.(denied);
    };
    navigator.geolocation.watchPosition = (success, error) => {
      if (state() === "granted") success({ ...position, timestamp: Date.now() });
      else error?.(denied);
      return 1;
    };
  }, answer);
  return context.newPage();
}

/** The app's own navigation: signed in, past the first run, the session restored. */
const mainNav = (page: Page) => page.getByRole("navigation", { name: "main" });

const positionAsked = (page: Page) =>
  page.evaluate(() => (window as unknown as { positionAsked: number }).positionAsked);

async function signUp(page: Page, name: string): Promise<string> {
  const handle = `run_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;
  await page.goto("/signup");
  await page.getByLabel("なまえ").fill(name);
  await page.getByLabel("ハンドル").fill(handle);
  await expect(page.getByText("このハンドルは使えるよ！")).toBeVisible();
  await page.getByLabel("メールアドレス").fill(`${handle}@e2e.tokuly.test`);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByLabel("誕生日").fill("2000-04-02");
  await page.getByRole("checkbox").check();
  await page.locator('form button[type="submit"]').click();
  return handle;
}

test("the first run walks the steps, shares the position from its button, and never comes back", async ({
  browser,
}, testInfo) => {
  const page = await browserAnswering(browser, testInfo, "granted");
  const handle = await signUp(page, "はじめての人");
  const run = page.getByTestId("first-run");

  // The picture and the name sign-up asked for, changed here.
  await expect(run).toHaveAttribute("data-step", "profile");
  await expect(page.getByTestId("profile-images")).toBeVisible();
  await page.getByTestId("first-run-name").fill("はじめてのひと");
  await page.getByRole("button", { name: "つぎへ" }).click();

  // Location: our explanation, and nothing asked until its button.
  await expect(run).toHaveAttribute("data-step", "location");
  const offer = page.getByTestId("sharing-offer");
  await expect(offer).toHaveAttribute("data-state", "needsConsent");
  expect(await positionAsked(page)).toBe(0);
  await offer.getByRole("button", { name: "オンにする" }).click();
  await expect(offer).toHaveAttribute("data-state", "sharing");
  expect(await positionAsked(page)).toBe(1);

  // A reload goes on from the same step.
  await page.reload();
  await expect(run).toHaveAttribute("data-step", "location");
  await expect(offer).toHaveAttribute("data-state", "sharing");
  await page.getByRole("button", { name: "つぎへ" }).click();

  // Notifications, skipped; then friends, with the invite.
  await expect(run).toHaveAttribute("data-step", "notifications");
  await expect(page.getByText("このブラウザのプッシュ通知")).toBeVisible();
  await page.getByRole("button", { name: "スキップ", exact: true }).click();
  await expect(run).toHaveAttribute("data-step", "friends");
  await expect(page.getByText("QRコードで追加")).toBeVisible();
  await page.getByRole("button", { name: "はじめる！" }).click();

  // Over: the app, and the run is not shown again.
  await expect(mainNav(page)).toBeVisible();
  await expect(page).toHaveURL(/\/map$/);
  await page.reload();
  await expect(mainNav(page)).toBeVisible();
  await expect(run).toBeHidden();

  // The name was saved.
  await page.goto(`/u/${handle}`);
  await expect(page.getByText("はじめてのひと").first()).toBeVisible();
  await page.context().close();
});

test("refused, the location step shows how to allow it, and the settings keep the same card", async ({
  browser,
  browserName,
}, testInfo) => {
  const page = await browserAnswering(browser, testInfo, "denied");
  await signUp(page, "ことわる人");
  const run = page.getByTestId("first-run");

  await expect(run).toHaveAttribute("data-step", "profile");
  await page.getByRole("button", { name: "スキップ", exact: true }).click();
  await expect(run).toHaveAttribute("data-step", "location");
  const offer = page.getByTestId("sharing-offer");
  await offer.getByRole("button", { name: "オンにする" }).click();
  await expect(offer).toHaveAttribute("data-state", "blocked");
  await expect(offer).toContainText(howToAllow(browserName, "位置情報"));

  // The whole run can be put off at once; it does not come back.
  await page.getByTestId("first-run-skip-all").click();
  await expect(mainNav(page)).toBeVisible();
  await page.reload();
  await expect(mainNav(page)).toBeVisible();
  await expect(page).toHaveURL(/\/map$/);
  await expect(run).toBeHidden();

  // The step stays in the settings, in the state the browser left it.
  await page.goto("/settings/privacy");
  await expect(page.getByTestId("sharing-offer")).toHaveAttribute("data-state", "blocked");
  await page.context().close();
});
