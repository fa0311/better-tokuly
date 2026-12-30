import type { Locator, Page } from "@playwright/test";
import { atRest, expect, test } from "./support";

/**
 * The button for another try of a read that failed (`TryAgain`): it stays where it is, busy, from
 * the moment the read is asked again to its answer, whoever asked, and a press meanwhile joins that.
 */
test.describe.configure({ timeout: 120_000 });

/** The answers of one read: refused, held until the test lets them go, or the server's own. */
async function answersOf(page: Page, method: string) {
  let refuses = true;
  let letGo = Promise.withResolvers<void>();
  const read = {
    /** How often it was asked since `hold`. */
    asked: 0,
    hold() {
      read.asked = 0;
      letGo = Promise.withResolvers<void>();
    },
    release(how: "refused" | "answered") {
      refuses = how === "refused";
      letGo.resolve();
    },
  };
  letGo.resolve();
  await page.route(`**/${method}`, async (route) => {
    read.asked++;
    await letGo.promise;
    return (refuses ? route.abort() : route.continue()).catch(() => {});
  });
  return read;
}

const PLACES = [
  {
    name: "a list",
    open: (page: Page) => page.goto("/friends"),
    method: "tokuly.social.v1.FriendService/ListFriends",
    within: (page: Page): Locator => page.getByRole("main"),
    settled: async () => {},
    answered: (page: Page) => page.getByRole("main").getByText("まだともだちがいないよ"),
  },
  {
    name: "a sheet",
    open: async (page: Page) => {
      await page.goto("/map?panel=ghost");
      const tab = page.getByTestId("me-sheet").getByRole("tab", { name: "リンク" });
      await tab.click({ timeout: 60_000 });
    },
    method: "*/ListLiveShares",
    within: (page: Page): Locator => page.getByTestId("me-sheet"),
    // What the sheet says over the list comes with the state of sharing.
    settled: (page: Page) =>
      expect(
        page.getByTestId("me-sheet").getByText("いまは位置情報を共有していないから"),
      ).toBeVisible(),
    answered: (page: Page) => page.getByTestId("me-sheet").getByText("共有中のリンクはないよ"),
  },
];

for (const { name, open, method, within, settled, answered } of PLACES)
  test(`the button for another try stays where it is until there is an answer: ${name}`, async ({
    page,
    context,
    me: _me,
  }) => {
    const read = await answersOf(page, method);
    await open(page);
    const button = within(page).getByRole("button", { name: "もう一度" });
    await expect(button).toBeVisible({ timeout: 60_000 });
    await expect(button).not.toHaveAttribute("aria-busy");
    await settled(page);
    const drawn = await button.elementHandle();
    /** Where it is laid out: a pointer over it lifts it by a pixel. It is the same button throughout. */
    const box = () =>
      drawn?.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const lift = new DOMMatrix(getComputedStyle(element).transform);
        const [at, under] = [x - lift.e, y - lift.f].map(Math.round);
        return { shown: element.isConnected, x: at, y: under, width, height };
      });
    // On its way to it the finger scrolls the sheet, and that has come to rest.
    await button.hover();
    await atRest(within(page));
    const failed = await box();
    expect(failed?.shown).toBe(true);

    // The person asks again, and once more while it is on its way: one read, which fails too.
    read.hold();
    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect(await box()).toEqual(failed);
    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect(read.asked).toBe(1);
    read.release("refused");
    await expect(button).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
    expect(await box()).toEqual(failed);

    // The network goes, and says so. As it is back the page asks again by itself, once more when its
    // live connection is back: the finger that was on its way finds the button all the while.
    await context.setOffline(true);
    await expect(within(page).getByRole("alert").getByText("オフラインだよ")).toBeVisible();
    const offline = await box();
    read.hold();
    await context.setOffline(false);
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect(await box()).toEqual(offline);
    await button.click();
    expect(await box()).toEqual(offline);
    read.release("answered");
    await expect(answered(page)).toBeVisible();
    await expect(button).toHaveCount(0);
  });
