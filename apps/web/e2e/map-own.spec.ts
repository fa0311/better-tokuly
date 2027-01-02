import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  mapAtRest,
  pressFocused,
  rpc,
  shareHere,
  shareLocation,
  test,
} from "./support";

/** One's own side of the map: what is pressed there stays where it is, and the keyboard with it. */

const HERE = { lat: 35.6595, lng: 139.7005 };

test.beforeEach(({ request, me }) => shareLocation(request, me));

/** A friend who is seen a few streets away. */
const stands = (request: APIRequestContext, who: Account, phone?: { batteryPercent: number }) =>
  rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat: HERE.lat + 0.004, lng: HERE.lng },
          accuracyMeters: 10,
          recordedAt: new Date().toISOString(),
          ...phone,
        },
      ],
    },
    who,
  );

async function openPart(page: Page, part: string): Promise<Locator> {
  await page.goto(`/map?panel=${part}`);
  await mapAtRest(page);
  const sheet = page.getByTestId("me-sheet");
  await expect(sheet.getByTestId(`${part}-panel`)).toBeVisible();
  // It has come up.
  await page.waitForTimeout(600);
  return sheet;
}

/** Where it is in what scrolls, whatever the sheet itself does. */
const topOf = (at: Locator) => at.evaluate((element) => (element as HTMLElement).offsetTop);
const map = (page: Page) => page.locator("[data-map-frame] canvas.maplibregl-canvas");

test("sharing is stopped and resumed by one button, which stays where it is", async ({
  page,
  me: _me,
}) => {
  await page.goto("/map");
  await shareHere(page);
  await page.getByTestId("own-pin").click();
  const sheet = page.getByTestId("me-sheet");
  const stop = sheet.getByRole("button", { name: "共有をやめる" });
  await expect(sheet.getByTestId("sharing-status")).toHaveAttribute("data-state", "sharing", {
    timeout: 20_000,
  });
  const top = await topOf(stop);
  await stop.press("Enter");
  const resume = sheet.getByRole("button", { name: "再開する" });
  await expect(resume).toBeFocused();
  expect(await topOf(resume)).toBe(top);
  await resume.press("Enter");
  await expect(stop).toBeFocused();
});

test("how friends see me changes without moving what is under it, and is said for one friend too", async ({
  page,
  me,
  request,
}) => {
  await befriend(request, me, await createSharingAccount(request, "Aoi"));
  const sheet = await openPart(page, "ghost");
  // The tabs are at one height, whatever the part says under the name.
  const tabs = sheet.getByRole("tablist");
  const height = (await tabs.boundingBox())?.y;
  await sheet.getByRole("tab", { name: "リンク" }).click();
  await expect(sheet.getByTestId("shares-panel")).toBeVisible();
  expect((await tabs.boundingBox())?.y).toBe(height);
  await sheet.getByRole("tab", { name: "ゴースト" }).click();

  const hours = sheet.getByTestId("ghost-panel").getByRole("radio", { name: "4時間", exact: true });
  await hours.click();
  const top = await topOf(hours);
  await sheet.getByTestId("ghost-precise").focus();
  await page.keyboard.press("ArrowRight");
  await expect(sheet.getByTestId("ghost-blurred")).toBeFocused();
  await expect(sheet.getByTestId("ghost-explain")).toContainText("あと4時間で正確にもどるよ");
  expect(await topOf(hours)).toBe(top);
  await expect(sheet.getByTestId("ghost-blurred")).toBeFocused();

  await sheet.getByTestId("ghost-friend-row").getByRole("radio", { name: "フリーズ" }).click();
  await expect(page.getByText("フリーズしたよ。ピンはここで止まるよ")).toBeVisible();
});

test("hiding from a friend in their sheet leaves the switch where it is, and says what it costs", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await stands(request, aoi);
  await page.goto("/map");
  await shareHere(page);
  await page.goto(`/map?friend=${aoi.userId}`);
  const sheet = page.getByTestId("friend-sheet");
  await expect(sheet.getByTestId("travel-time")).toContainText("分");
  const frozen = sheet.getByTestId("ghost-frozen");
  const top = await topOf(frozen);
  await frozen.click();
  await expect(sheet.getByTestId("friend-where")).toContainText("ゴーストモード中");
  await expect(frozen).toHaveAttribute("aria-checked", "true");
  expect(Math.abs((await topOf(frozen)) - top)).toBeLessThanOrEqual(1);
});

test("looking for a friend leaves the field where it is, and the friend leads back to the list", async ({
  page,
  me,
  request,
}, testInfo) => {
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await stands(request, aoi);
  await page.goto("/map");
  await mapAtRest(page);
  await pressFocused(page.getByRole("button", { name: "ともだち", exact: true }));
  const field = page.getByTestId("friend-list").getByPlaceholder("なまえ または @ハンドル");
  await expect(field).toBeVisible();
  await page.waitForTimeout(600);
  const before = (await field.boundingBox())?.y;
  await field.fill("zzz");
  await expect(page.getByText("見つからなかったよ")).toBeVisible();
  await page.waitForTimeout(600);
  expect((await field.boundingBox())?.y).toBe(before);

  // A friend opened out of the list: Escape leads back to it, and once more to the button it came from.
  await field.fill("ao");
  await page.getByTestId("friend-row").press("Enter");
  const friend = page.getByTestId("friend-sheet");
  await expect(friend).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(friend).toHaveCount(0);
  await expect(page.getByTestId("friend-list")).toBeFocused();
  await page.keyboard.press("Escape");
  // On a wide screen the list has its place beside the map, and stays there with the keyboard.
  const from =
    testInfo.project.name === "phone"
      ? page.getByRole("button", { name: "ともだち", exact: true })
      : page.getByTestId("friend-list");
  await expect(from).toBeFocused();
});

test("the keyboard goes on at the map when what stood on it goes", async ({
  page,
  me,
  request,
}) => {
  await befriend(request, me, await createSharingAccount(request, "Aoi"));
  await page.goto(`/map?at=${HERE.lat},${HERE.lng}`);
  await mapAtRest(page);

  // A state of the map, left by its cross.
  await page.getByTestId("point-sheet").press("Escape");
  await page.getByRole("button", { name: "もっと", exact: true }).click();
  await page.getByRole("menuitem", { name: "しずかなマップにする" }).click();
  // The menu has gone, and given the focus back.
  await expect(page.getByRole("button", { name: "もっと", exact: true })).toBeFocused();
  await page.getByTestId("calm-close").press("Enter");
  await expect(page.getByTestId("calm-bar")).toHaveCount(0);
  await expect(map(page)).toBeFocused();

  // An SOS that is over: its banner goes. In the sheet it is the button to send one that comes back.
  const send = async () => {
    await page.getByRole("button", { name: "もっと", exact: true }).click();
    await page.getByRole("menuitem", { name: "SOS" }).click();
    const hold = page.getByTestId("sos-hold");
    await expect(hold).toBeVisible();
    // The sheet takes the focus as it comes up.
    await page.waitForTimeout(600);
    await hold.focus();
    await page.keyboard.down("Enter");
    await expect(page.getByTestId("sos-countdown")).toBeVisible();
    await page.keyboard.up("Enter");
    await page.getByRole("button", { name: "いますぐ送る" }).press("Enter");
    await expect(page.getByTestId("sos-mine")).toBeVisible();
  };
  await send();
  const sheet = page.getByTestId("sos-sheet");
  await sheet.getByRole("button", { name: "もう大丈夫" }).press("Enter");
  await expect(sheet.getByTestId("sos-hold")).toBeFocused();
  await page.keyboard.press("Escape");
  await send();
  // The countdown is gone, and the keyboard is at what has the place of the button that began it.
  await expect(sheet.getByRole("button", { name: "もう大丈夫" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await page.getByTestId("sos-mine").getByRole("button", { name: "もう大丈夫" }).press("Enter");
  await expect(page.getByTestId("sos-mine")).toHaveCount(0);
  await expect(map(page)).toBeFocused();
});

test("another destination is looked for from the words of the last one", async ({
  page,
  me: _me,
}) => {
  const sheet = await openPart(page, "trips");
  await sheet.getByRole("button", { name: "おでかけをはじめる" }).click();
  const form = page.getByRole("dialog").last();
  const field = form.getByTestId("place-finder").getByRole("searchbox");
  await field.fill("渋谷");
  await form
    .getByRole("listitem")
    .filter({ hasText: "渋谷" })
    .first()
    .getByRole("button")
    .first()
    .click();
  await form.getByRole("button", { name: "行き先を変える" }).click();
  await expect(field).toHaveValue("渋谷");
  await expect(form.getByRole("listitem").filter({ hasText: "渋谷" }).first()).toBeVisible();
});

test.describe("in English on a narrow phone", () => {
  test.use({ locale: "en-US", viewport: { width: 360, height: 780 } });

  test("a friend's row says whole how new it is", async ({ page, me, request }) => {
    const aoi = await createSharingAccount(request, "Aoi");
    await befriend(request, me, aoi);
    await stands(request, aoi, { batteryPercent: 57 });
    await page.goto("/map");
    await shareHere(page, "Turn on");
    await page.getByRole("button", { name: "Friends", exact: true }).click();
    const row = page.getByTestId("friend-row").filter({ hasText: "Aoi" });
    await expect(row).toContainText(/Shibuya, Tokyo · (NOW|just now)/);
    // By where its words end, and where what cuts them does.
    const room = await row.evaluate((element) => {
      const words = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (words.nextNode() && !/^(NOW|just now)$/.test(words.currentNode.textContent ?? ""));
      const range = document.createRange();
      range.selectNodeContents(words.currentNode);
      const end = range.getBoundingClientRect().right;
      let least = Number.POSITIVE_INFINITY;
      for (let at = words.currentNode.parentElement; at && at !== element; at = at.parentElement)
        if (getComputedStyle(at).overflowX === "hidden")
          least = Math.min(least, at.getBoundingClientRect().right - end);
      return least;
    });
    expect(room).toBeGreaterThanOrEqual(-0.5);
  });
});
