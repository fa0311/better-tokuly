import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  make,
  mapAtRest,
  rpc,
  shareLocation,
  test,
} from "./support";

// Drops (docs/domains/geo.md, "Drops"): left from the map, sealed on a friend's, opened by going there.

const DROPS = "tokuly.geo.v1.DropService";
/** Where the browser is (the Playwright config's geolocation): Shibuya crossing. */
const HERE = { lat: 35.6595, lng: 139.7005 };
/** Two streets away: in view of the map, and nowhere near being there. */
const AWAY = { lat: HERE.lat + 0.004, lng: HERE.lng };
const WORDS = "ベンチの裏を見てね";

async function leave(request: APIRequestContext, who: Account, position = HERE): Promise<string> {
  const { drop } = await rpc<{ drop: { id: string } }>(
    request,
    `${DROPS}/CreateDrop`,
    { position, text: WORDS, audience: "DROP_AUDIENCE_FRIENDS" },
    who,
  );
  return drop.id;
}

/** The map, sharing where this browser is. */
async function openMap(page: Page) {
  await page.goto("/map");
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  await expect(pin).toBeVisible({ timeout: 30_000 });
}

test.beforeEach(({ request, me }) => shareLocation(request, me));

test("a drop is left where the map looks, says who it is for, and is taken back", async ({
  page,
  me: _,
}, testInfo) => {
  test.slow();
  await openMap(page);
  await mapAtRest(page);
  await make(page, "ドロップを置く");
  const form = page.getByRole("dialog", { name: "ドロップを置く" });
  const submit = form.getByRole("button", { name: "ここに置く" });
  // Nothing in it yet: there is nothing to leave.
  await expect(submit).toBeDisabled();
  await form.getByRole("textbox", { name: "ひとこと" }).fill(WORDS);
  await page.screenshot({ path: testInfo.outputPath("form.png") });
  await submit.click();

  const sheet = page.getByTestId("drop-sheet");
  await expect(sheet.getByRole("heading", { name: "じぶんのドロップ" })).toBeVisible();
  await expect(sheet).toContainText(WORDS);
  await expect(sheet).toContainText("まだだれもひらいてないよ");
  await expect(sheet).toContainText("見える人：ともだち全員");
  await expect(page).toHaveURL(/\/map\?drop=/);
  await page.screenshot({ path: testInfo.outputPath("author.png") });

  await sheet.getByRole("button", { name: "ドロップを消す" }).click();
  await page
    .getByRole("alertdialog")
    .or(page.getByRole("dialog"))
    .last()
    .getByRole("button", { name: "ドロップを消す" })
    .click();
  await expect(sheet).toBeHidden();
});

test("a friend's drop is sealed until one is there, and tells its author who opened it", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.slow();
  const aoi = await createSharingAccount(request, "Aoi");
  const hina = await createSharingAccount(request, "Hina");
  await befriend(request, me, aoi);
  await befriend(request, me, hina);
  await befriend(request, aoi, hina);
  const away = await leave(request, aoi, AWAY);
  const here = await leave(request, aoi);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position: HERE, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    hina,
  );
  await rpc(request, `${DROPS}/OpenDrop`, { dropId: here }, hina);

  const sheet = page.getByTestId("drop-sheet");
  // Without sharing nothing says where one is: the sheet leads to the setting, whatever is near.
  await page.goto(`/map?drop=${here}`);
  await expect(sheet.getByTestId("drop-says")).toContainText("位置情報の共有をオン", {
    timeout: 20_000,
  });
  await expect(sheet.getByRole("button", { name: "位置情報の設定へ" })).toBeVisible();
  await openMap(page);

  // Two streets away: who and when, and nothing of what is in it.
  await page.goto(`/map?drop=${away}`);
  await expect(sheet.getByRole("heading", { name: "Aoiさんのドロップ" })).toBeVisible();
  await expect(sheet.getByTestId("drop-says")).toHaveText("ここに行くとひらけるよ");
  await expect(sheet).not.toContainText(WORDS);
  await expect(sheet.getByRole("button", { name: "ひらく" })).toHaveCount(0);
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("sealed-away.png") });

  // On the spot: opened, with the one friend who was there before.
  await page.goto(`/map?drop=${here}`);
  await expect(sheet.getByTestId("drop-says")).toHaveText("着いたね！ひらいてみよう");
  const openButton = sheet.getByRole("button", { name: "ひらく" });
  await slidIn(sheet);
  const before = await openButton.boundingBox();
  await page.waitForTimeout(1_500);
  expect(await openButton.boundingBox()).toEqual(before);
  await page.screenshot({ path: testInfo.outputPath("sealed-here.png") });
  await openButton.click();
  await expect(sheet.getByTestId("drop-opened")).toContainText(WORDS);
  await expect(sheet.getByTestId("drop-openers")).toContainText("Hina");
  await expect(sheet.getByRole("button", { name: "通報" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("opened.png") });

  // Its author knows of both; the map has it as found together.
  const { openings } = await rpc<{ openings: unknown[] }>(
    request,
    `${DROPS}/ListDropOpenings`,
    { dropId: here },
    aoi,
  );
  expect(openings).toHaveLength(2);

  // Taken back while it is open here: it closes, and says so.
  await rpc(request, `${DROPS}/DeleteDrop`, { dropId: here }, aoi);
  await expect(sheet).toBeHidden({ timeout: 15_000 });
  await expect(page.getByText("このドロップはもうないよ")).toBeVisible();
});

/** The sheet stands where it stays: beside the map it slides in by a few pixels. */
const slidIn = (sheet: Locator) =>
  expect
    .poll(() =>
      sheet.evaluate((element) => {
        const above = [element, element.parentElement, ...element.querySelectorAll("*")];
        return above.some((part) =>
          part
            ?.getAnimations()
            .some(
              ({ playState, effect }) =>
                playState === "running" && effect?.getComputedTiming().endTime !== Infinity,
            ),
        );
      }),
    )
    .toBe(false);

/** Coins for `who`, as the shop sells them. */
async function buyCoins(request: APIRequestContext, who: Account) {
  const { packages } = await rpc<{ packages: { id: string; sku: string }[] }>(
    request,
    "tokuly.wallet.v1.WalletService/ListCoinPackages",
    {},
    who,
  );
  const packageId = packages.find(({ sku }) => sku === "coins_500")?.id;
  const idempotencyKey = `buy-${who.handle}`;
  await rpc(
    request,
    "tokuly.wallet.v1.WalletService/StartPurchase",
    { packageId, idempotencyKey },
    who,
  );
}

const coinsOf = async (request: APIRequestContext, who: Account) => {
  const { balance } = await rpc<{ balance: { coins?: string; earnings?: string } }>(
    request,
    "tokuly.wallet.v1.WalletService/GetBalance",
    {},
    who,
  );
  return { coins: Number(balance.coins ?? 0), earnings: Number(balance.earnings ?? 0) };
};

test("coins are put in a drop, leave the wallet, and come back when it is deleted", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.slow();
  await openMap(page);
  await mapAtRest(page);
  await make(page, "ドロップを置く");
  const form = page.getByRole("dialog", { name: "ドロップを置く" });
  await form.getByRole("textbox", { name: "ひとこと" }).fill(WORDS);
  const gift = form.getByTestId("drop-gift");
  const amounts = gift.getByRole("radiogroup", { name: "コインのギフト" });
  await expect(amounts.getByRole("radio", { name: "入れない" })).toBeChecked();
  // More than one has: nothing is left, and the way to the shop is there.
  await amounts.getByRole("radio", { name: "300コイン" }).click();
  await expect(gift.getByRole("alert")).toContainText("コインが足りない");
  await expect(form.getByRole("button", { name: "300コインを入れて置く" })).toBeHidden();
  await expect(form.getByRole("link", { name: "コインを買いにいく" })).toBeVisible();
  await gift.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("gift-short.png") });

  // Bought elsewhere, it is there without asking.
  await buyCoins(request, me);
  await expect(gift.getByRole("alert")).toBeHidden({ timeout: 15_000 });
  await gift.getByRole("radio", { name: "先着3人でわける" }).click();
  await expect(gift).toContainText("手数料30%");
  await gift.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("gift-form.png") });
  await form.getByRole("button", { name: "300コインを入れて置く" }).click();

  const sheet = page.getByTestId("drop-sheet");
  await expect(sheet.getByTestId("drop-gift-own")).toContainText("300コインのギフト");
  await expect(sheet.getByTestId("drop-gift-own")).toContainText("3人中0人");
  expect((await coinsOf(request, me)).coins).toBe(220);
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("gift-author.png") });
  await sheet.getByRole("button", { name: "ドロップを消す" }).click();
  const ask = page.getByRole("alertdialog").or(page.getByRole("dialog")).last();
  await expect(ask).toContainText("コインは戻ってくるよ");
  await ask.getByRole("button", { name: "ドロップを消す" }).click();
  await expect(sheet).toBeHidden();
  expect((await coinsOf(request, me)).coins).toBe(520);

  await page.goto("/wallet");
  await expect(page.getByText("ドロップに残ったコインが戻ってきたよ")).toBeVisible();
  await expect(page.getByText("ドロップにコインを入れたよ")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("gift-wallet.png") });
});

test("a friend's drop says that there is a gift in it, and the first one there finds it", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.slow();
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await buyCoins(request, aoi);
  const withGift = async (key: string) => {
    const { drop } = await rpc<{ drop: { id: string } }>(
      request,
      `${DROPS}/CreateDrop`,
      {
        position: HERE,
        text: WORDS,
        audience: "DROP_AUDIENCE_FRIENDS",
        gift: { coins: "100", shares: 1 },
        idempotencyKey: `${key}-${aoi.handle}`,
      },
      aoi,
    );
    return drop.id;
  };
  const mine = await withGift("first");
  const late = await withGift("second");
  const hina = await createSharingAccount(request, "Hina");
  await befriend(request, aoi, hina);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position: HERE, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    hina,
  );

  await openMap(page);
  const sheet = page.getByTestId("drop-sheet");
  const note = sheet.getByTestId("drop-gift-note");
  await page.goto(`/map?drop=${mine}`);
  await expect(note).toHaveText(/コインのギフトが入ってるよ！/, { timeout: 20_000 });
  await expect(sheet).not.toContainText("100");
  const open = sheet.getByRole("button", { name: "ひらく" });
  await slidIn(sheet);
  const before = await open.boundingBox();
  await page.waitForTimeout(1_500);
  expect(await open.boundingBox()).toEqual(before);
  await page.screenshot({ path: testInfo.outputPath("gift-sealed.png") });
  await open.click();
  await expect(note).toContainText("70コイン見つけたよ！");
  await expect(sheet.getByTestId("drop-opened")).toContainText(WORDS);
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("gift-found.png") });
  expect(await coinsOf(request, me)).toEqual({ coins: 0, earnings: 70 });

  // The other one is sealed here while somebody else opens it: who comes after them still opens the rest.
  await page.goto(`/map?drop=${late}`);
  await expect(note).toContainText("コインのギフトが入ってるよ！");
  await rpc(request, `${DROPS}/OpenDrop`, { dropId: late }, hina);
  await open.click();
  await expect(note).toContainText("コインは先に来た人が見つけたみたい");
  await expect(sheet.getByTestId("drop-opened")).toContainText(WORDS);
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("gift-late.png") });
  expect((await coinsOf(request, me)).earnings).toBe(70);
});

test("the map has a friend's drop as a sealed pin, for as long as it lasts", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.slow();
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await leave(request, aoi, { lat: HERE.lat + 0.002, lng: HERE.lng });
  await openMap(page);
  const pin = page.getByTestId("happening").filter({ hasText: "ドロップ" });
  await expect(pin).toHaveCount(1, { timeout: 20_000 });
  await mapAtRest(page);
  await page.screenshot({ path: testInfo.outputPath("map.png") });
  await pin.press("Enter");
  await expect(page.getByTestId("drop-sheet")).toContainText("まだひらいてないよ");
});
