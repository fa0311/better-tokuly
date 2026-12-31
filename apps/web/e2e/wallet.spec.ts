import { fromBinary, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { create, fromDate, wallet } from "@tokuly/api";
import { buyCoins, laidOut, type PackageJson } from "./coins";
import { holdAnswers, pushes } from "./races";
import type { Server } from "./server";
import {
  type Account,
  adminAccount,
  createAccount,
  expect,
  refreshAccount,
  rpc,
  saved,
  signInAs,
  test,
  tokyoDay,
} from "./support";

const WALLET = "tokuly.wallet.v1.WalletService";
const EARNINGS = "tokuly.wallet.v1.EarningsService";
const WALLET_ADMIN = "tokuly.wallet.v1.WalletAdminService";

/** An amount as the `Coins` glyph writes it: the coin's "T", then the number. */
const coins = (amount: number, signed = false) =>
  new RegExp(`^T${signed && amount > 0 ? "\\+" : ""}${amount.toLocaleString("en-US")}$`);

/** The balance in the hero of the wallet home. */
const hero = (page: Page) => page.getByRole("region", { name: "コイン残高" });

interface Balance {
  coins?: string;
  earnings?: string;
}

async function balanceOf(request: APIRequestContext, account: Account): Promise<Balance> {
  return (await rpc<{ balance: Balance }>(request, `${WALLET}/GetBalance`, {}, account)).balance;
}

/** Puts earned coins into an account, the way support would: an admin adjustment of the earnings balance. */
async function grantEarnings(
  request: APIRequestContext,
  to: Account,
  amount: number,
): Promise<void> {
  const admin = await adminAccount(request);
  await rpc(
    request,
    `${WALLET_ADMIN}/AdjustBalance`,
    {
      userId: to.userId,
      account: "LEDGER_ACCOUNT_EARNINGS",
      delta: String(amount),
      reason: "e2e: earnings for a payout test",
    },
    admin,
  );
}

interface Payout {
  id: string;
  status: string;
  reviewNote?: string;
  paymentReference?: string;
}

async function requestPayout(
  request: APIRequestContext,
  as: Account,
  amount: number,
): Promise<Payout> {
  const response = await rpc<{ payout: Payout }>(
    request,
    `${EARNINGS}/RequestPayout`,
    {
      coins: String(amount),
      // The default rate: a yen for a coin.
      expectedPrice: String(amount),
      expectedCurrency: "JPY",
      method: "PAYOUT_METHOD_PAYPAL",
      destination: `${as.handle}@paypal.example`,
      note: "e2e",
    },
    as,
  );
  return response.payout;
}

async function payoutsOf(request: APIRequestContext, account: Account): Promise<Payout[]> {
  return (
    (await rpc<{ payouts?: Payout[] }>(request, `${EARNINGS}/ListPayoutRequests`, {}, account))
      .payouts ?? []
  );
}

/** Takes a request a failed test may have left waiting out of the shared review queue. */
async function withdraw(request: APIRequestContext, as: Account, payoutId: string): Promise<void> {
  await rpc(request, `${EARNINGS}/CancelPayoutRequest`, { payoutId }, as).catch(() => {});
}

/**
 * An RPC answer for `page.route(...).fulfill`, in the binary encoding the app
 * speaks. Only for states this server cannot be brought into (see the tests
 * that use it); everything else goes through the real API.
 */
const proto = (
  schema: Parameters<typeof toBinary>[0],
  message: Parameters<typeof toBinary>[1],
) => ({
  status: 200,
  contentType: "application/proto",
  body: Buffer.from(toBinary(schema, message)),
});

test.describe("wallet home", () => {
  test("a movement that comes in while the history is read stays in it", async ({
    page,
    request,
    me,
    server,
  }) => {
    const connected = await pushes(page);
    const aboutTheBonus = await pushes(page, "daily_bonus");
    const read = await holdAnswers(server, `${WALLET}/ListLedgerEntries`);
    await page.goto("/wallet/history");
    // Every read of the history is answered before the bonus is claimed (elsewhere: the API).
    await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
    await expect.poll(read.answered, { timeout: 20_000 }).toBe(true);
    await rpc(request, `${WALLET}/ClaimDailyBonus`, {}, me);
    await expect.poll(aboutTheBonus, { timeout: 20_000 }).toBeGreaterThan(0);

    await read.release();
    const row = page.getByRole("button", { name: /ログインボーナス/ });
    await expect(row).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(row).toBeVisible();
  });

  test("claiming the daily bonus pays out once and shows in the balance and the history", async ({
    page,
    request,
    me,
  }) => {
    await page.goto("/wallet");
    await expect(hero(page).getByText(coins(0))).toBeVisible();

    const bonus = page.getByRole("region", { name: "ログインボーナス" });
    const room = (await bonus.boundingBox())?.height;
    await bonus.getByRole("button", { name: /受け取る/ }).press("Enter");

    // The reward is announced, the claim is gone until tomorrow, and the streak has begun.
    await expect(bonus.getByText("ゲット！")).toBeVisible();
    await expect(bonus.getByRole("status")).toBeFocused();
    await expect(bonus.getByText(coins(10, true)).first()).toBeVisible();
    await expect(bonus.getByRole("button", { name: /受け取る/ })).toHaveCount(0);
    await expect(bonus.getByText("1日連続", { exact: true })).toBeVisible();
    await expect(bonus.getByText(/次は.+後/)).toBeVisible();
    // What stands under the card stays where it was.
    expect((await bonus.boundingBox())?.height).toBeCloseTo(room ?? 0, 0);
    await expect(hero(page).getByText(coins(10))).toBeVisible();
    expect((await balanceOf(request, me)).coins).toBe("10");

    // The movement is in the recent list and in the full history.
    await expect(page.getByRole("button", { name: /ログインボーナス/ })).toBeVisible();
    await hero(page).getByRole("link", { name: "履歴" }).click();
    await expect(page.getByRole("heading", { name: "コインの履歴" })).toBeVisible();
    const row = page.getByRole("button", { name: /ログインボーナス/ });
    await expect(row.getByText(coins(10, true))).toBeVisible();
    await expect(page.getByRole("region", { name: "今日" })).toBeVisible();

    // Its details open on a tap, and the earnings filter leaves it out.
    await row.click();
    await expect(page.getByRole("dialog").getByText("連続日数")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "閉じる", exact: true }).click();
    await page.getByRole("radio", { name: "収益" }).click();
    await expect(page.getByText("収益はまだこれから！")).toBeVisible();

    // Coming back later the same day, the card remembers.
    await page.goto("/wallet");
    await expect(
      page.getByRole("region", { name: "ログインボーナス" }).getByText("今日のぶんは受け取ったよ"),
    ).toBeVisible();
  });

  test("coins that arrive while the wallet is open show up without a reload", async ({
    page,
    request,
    me,
  }) => {
    await page.goto("/wallet");
    await expect(hero(page).getByText(coins(0))).toBeVisible();
    await expect(page.getByText("まだ動きがないよ")).toBeVisible();

    // Bought on another device: the balance change is pushed to this one.
    await buyCoins(request, me, "coins_500");

    await expect(hero(page).getByText(coins(520))).toBeVisible({ timeout: 20_000 });
    // (A notification toast may announce the purchase too: look in the page itself.)
    await expect(
      page.getByRole("main").getByRole("button", { name: /コインを購入したよ/ }),
    ).toBeVisible();
  });
});

test("a month's limit is chosen, reached and lifted, and the amounts stay under the finger", async ({
  page,
  me: _me,
}) => {
  await page.goto("/wallet/limit");
  const summary = page.getByTestId("spending-limit-summary");
  const own = page.getByTestId("spending-limit-own");
  await expect(own).toHaveText("上限なし");
  const amounts = page.getByRole("main").getByRole("button", { name: /^[¥￥]/ });
  // (An amount itself rises a pixel under the pointer: the line over them says where they are.)
  const place = await own.locator("..").boundingBox();

  await saved(page, "SetSpendingLimit", () => amounts.first().click());
  await expect(own).toHaveText((await amounts.first().textContent()) ?? "");
  expect(await own.locator("..").boundingBox()).toEqual(place);

  await page.getByLabel("金額を入力（円）").fill("0");
  await saved(page, "SetSpendingLimit", () =>
    page.getByRole("button", { name: "この上限にする" }).click(),
  );
  await expect(summary).toContainText("今月の上限まで使ったよ");
  expect(await own.locator("..").boundingBox()).toEqual(place);

  await saved(page, "SetSpendingLimit", () =>
    page.getByRole("button", { name: "上限をなくす" }).press("Enter"),
  );
  await expect(own).toHaveText("上限なし");
  await expect(own.locator("..")).toBeFocused();
  expect(await own.locator("..").boundingBox()).toEqual(place);
});

test.describe("buying coins", () => {
  test("a package bought with the development provider lands in the balance and the purchase history", async ({
    page,
    request,
    me,
  }) => {
    await page.goto("/wallet/buy");
    await expect(page.getByRole("heading", { name: "コインを買う" })).toBeVisible();
    // Honest about what this environment is: nobody is charged.
    await expect(
      page.getByText("開発用の決済だよ。お金はかからず、コインがすぐに届くよ。"),
    ).toBeVisible();
    await expect(page.getByText("おトク")).toBeVisible();

    await page.getByRole("button", { name: /^520コインのパック/ }).click();
    const dialog = page.getByRole("dialog", { name: "コインの購入" });
    await expect(dialog.getByText("請求なし")).toBeVisible();
    await expect(dialog.getByText(coins(20, true))).toBeVisible();
    await dialog.getByRole("button", { name: "テスト購入する" }).click();

    await expect(dialog.getByText("コインが届いたよ！")).toBeVisible();
    await expect(dialog.getByText(coins(520, true))).toBeVisible();
    await dialog.getByRole("button", { name: "完了" }).click();

    // The pill in the header follows the balance.
    await expect(page.getByRole("link", { name: /コイン残高 520/ })).toBeVisible();
    expect((await balanceOf(request, me)).coins).toBe("520");

    await page.getByRole("link", { name: "購入履歴を見る" }).click();
    await expect(page.getByRole("heading", { name: "購入履歴" })).toBeVisible();
    const purchase = page.getByRole("link", { name: /完了/ });
    await expect(purchase.getByText(coins(520))).toBeVisible();
    await expect(purchase.getByText(/（請求なし）/)).toBeVisible();

    await purchase.click();
    await expect(page.getByRole("heading", { name: "購入の詳細" })).toBeVisible();
    await expect(page.getByText("（請求なし）")).toBeVisible();
    await expect(page.getByText("購入ID")).toBeVisible();
  });

  test("a price that changed is shown in the open confirmation, and paid once it is agreed to", async ({
    page,
    request,
    me,
  }) => {
    const admin = await adminAccount(request);
    const save = async (change: object) =>
      (
        await rpc<{ package: PackageJson }>(
          request,
          `${WALLET_ADMIN}/SaveCoinPackage`,
          { package: change },
          admin,
        )
      ).package;
    const sku = `e2e_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
    const shown = await save({
      sku,
      coins: "61",
      priceMinor: "70",
      currency: "JPY",
      sortOrder: 900,
      active: true,
    });
    try {
      await page.goto("/wallet/buy");
      await page.getByRole("button", { name: /^61コインのパック/ }).click();
      const dialog = page.getByRole("dialog", { name: "コインの購入" });
      await expect(dialog.getByTestId("purchase-price")).toHaveText(/^[¥￥]70$/);
      await save({ ...shown, priceMinor: "95", bonusCoins: "2" });

      const before = await laidOut(dialog);
      const buy = dialog.getByRole("button", { name: "テスト購入する" });
      await buy.click();
      await expect(dialog.getByTestId("purchase-repriced")).toHaveText(
        "価格が変わったよ。もう一度たしかめてね",
      );
      await expect(dialog.getByTestId("purchase-price")).toHaveText(/^[¥￥]95$/);
      await expect(dialog.getByText(coins(63))).toBeVisible();
      expect(await laidOut(dialog)).toEqual(before);
      expect((await balanceOf(request, me)).coins ?? "0").toBe("0");

      await buy.click();
      await expect(dialog.getByText("コインが届いたよ！")).toBeVisible();
      expect((await balanceOf(request, me)).coins).toBe("63");
    } finally {
      await save({ ...shown, active: false });
    }
  });

  test("an unknown purchase says so instead of failing", async ({ page, me: _me }) => {
    await page.goto("/wallet/purchases/00000000-0000-7000-8000-000000000000");
    await expect(page.getByText("もう見られないみたい")).toBeVisible();
  });

  // The development provider settles instantly, so a purchase that waits for a
  // payment cannot be produced by this server. These tests play the provider's
  // part by answering the purchase RPCs in the browser, to drive the flow a
  // hosted checkout takes: pay elsewhere, come back, confirm (or give up).
  test.describe("with a provider that has a hosted checkout (its answers are simulated)", () => {
    const PURCHASE_ID = "01900000-0000-7000-8000-00000000e2e0";
    const purchase = (status: wallet.PurchaseStatus) =>
      create(wallet.PurchaseSchema, {
        id: PURCHASE_ID,
        status,
        packageId: "pkg",
        sku: "coins_500",
        coins: 500n,
        bonusCoins: 20n,
        priceMinor: 500n,
        currency: "JPY",
        provider: "paynow",
        checkoutUrl:
          status === wallet.PurchaseStatus.PENDING ? "https://pay.example/checkout/e2e" : "",
        createdAt: fromDate(new Date()),
        expiresAt: fromDate(new Date(Date.now() + 45 * 60_000)),
      });

    async function startPendingPurchase(server: Server) {
      const { page } = server;
      await server.route(`**/api/${WALLET}/ListCoinPackages`, (route) =>
        route.fulfill(
          proto(
            wallet.ListCoinPackagesResponseSchema,
            create(wallet.ListCoinPackagesResponseSchema, {
              packages: [
                {
                  id: "pkg",
                  sku: "coins_500",
                  coins: 500n,
                  bonusCoins: 20n,
                  priceMinor: 500n,
                  currency: "JPY",
                  active: true,
                },
              ],
              providers: ["paynow"],
            }),
          ),
        ),
      );
      await server.route(`**/api/${WALLET}/StartPurchase`, (route) =>
        route.fulfill(
          proto(
            wallet.StartPurchaseResponseSchema,
            create(wallet.StartPurchaseResponseSchema, {
              purchase: purchase(wallet.PurchaseStatus.PENDING),
              balance: { coins: 0n, revision: 1n },
            }),
          ),
        ),
      );
      await page.goto("/wallet/buy");
      // A real provider: no development note.
      await expect(page.getByText("開発用の決済だよ")).toHaveCount(0);
      await page.getByRole("button", { name: /^520コインのパック/ }).click();
      const dialog = page.getByRole("dialog", { name: "コインの購入" });
      await dialog.getByRole("button", { name: "購入する" }).click();
      await expect(dialog.getByText("お支払いを完了してね")).toBeVisible();
      await expect(dialog.getByRole("link", { name: "決済ページへ" })).toHaveAttribute(
        "href",
        "https://pay.example/checkout/e2e",
      );
      await expect(dialog.getByText(/あと\d+分以内にお支払いしてね/)).toBeVisible();
      return dialog;
    }

    test("the buyer pays at the provider, comes back and confirms", async ({
      page,
      server,
      me: _me,
    }) => {
      let paid = false;
      await server.route(`**/api/${WALLET}/ConfirmPurchase`, (route) =>
        route.fulfill(
          proto(
            wallet.ConfirmPurchaseResponseSchema,
            create(wallet.ConfirmPurchaseResponseSchema, {
              purchase: purchase(
                paid ? wallet.PurchaseStatus.COMPLETED : wallet.PurchaseStatus.PENDING,
              ),
              balance: paid ? { coins: 520n, revision: 2n } : { coins: 0n, revision: 1n },
            }),
          ),
        ),
      );
      const dialog = await startPendingPurchase(server);

      // Asking before the money arrived changes nothing and says so.
      await dialog.getByRole("button", { name: "支払ったので確認する" }).click();
      await expect(page.getByText("まだお支払いが確認できていないよ")).toBeVisible();
      await expect(dialog.getByText("お支払いを完了してね")).toBeVisible();

      paid = true;
      await dialog.getByRole("button", { name: "支払ったので確認する" }).click();
      await expect(dialog.getByText("コインが届いたよ！")).toBeVisible();
      await dialog.getByRole("button", { name: "完了" }).click();
      await expect(page.getByRole("link", { name: /コイン残高 520/ })).toBeVisible();
    });

    test("the buyer gives up before paying", async ({ page, server, me: _me }) => {
      await server.route(`**/api/${WALLET}/CancelPurchase`, (route) =>
        route.fulfill(
          proto(
            wallet.CancelPurchaseResponseSchema,
            create(wallet.CancelPurchaseResponseSchema, {
              purchase: purchase(wallet.PurchaseStatus.CANCELLED),
            }),
          ),
        ),
      );
      const dialog = await startPendingPurchase(server);

      await dialog.getByRole("button", { name: "購入をやめる" }).click();
      await expect(dialog.getByText("この購入はキャンセルされたよ")).toBeVisible();
      await expect(page.getByText("購入をやめたよ")).toBeVisible();
      await expect(dialog.getByText("コインは増えていないよ。")).toBeVisible();
      // Trying again starts over at the confirmation.
      await dialog.getByRole("button", { name: "もう一度ためす" }).click();
      await expect(
        page
          .getByRole("dialog", { name: "コインの購入" })
          .getByRole("button", { name: "購入する" }),
      ).toBeVisible();
    });

    test("a purchase that was paid before it could be cancelled shows the coins", async ({
      page,
      server,
      me: _me,
    }) => {
      await server.route(`**/api/${WALLET}/CancelPurchase`, (route) =>
        route.fulfill(
          proto(
            wallet.CancelPurchaseResponseSchema,
            create(wallet.CancelPurchaseResponseSchema, {
              purchase: purchase(wallet.PurchaseStatus.COMPLETED),
            }),
          ),
        ),
      );
      const dialog = await startPendingPurchase(server);

      await dialog.getByRole("button", { name: "購入をやめる" }).click();
      await expect(dialog.getByText("コインが届いたよ！")).toBeVisible();
      await expect(page.getByText("購入をやめたよ")).toHaveCount(0);
    });
  });
});

test.describe("earnings", () => {
  test("a creator requests a payout within the limits, then takes it back", async ({
    page,
    request,
    me,
  }) => {
    await grantEarnings(request, me, 2500);
    await page.goto("/wallet/earnings");
    const available = page.getByRole("region", { name: "出金できる収益" });
    await expect(available.getByText(coins(2500))).toBeVisible();
    await expect(page.getByText("出金申請はまだないよ")).toBeVisible();

    const room = (await available.boundingBox())?.height;
    await available.getByRole("button", { name: "出金を申請する" }).click();
    const form = page.getByRole("dialog", { name: "出金を申請する" });
    const amount = form.getByLabel("出金するコイン");
    await expect(amount).toHaveValue("2500");

    // Below the minimum, above what is there, then a valid amount.
    await amount.fill("500");
    await expect(form.getByText("出金は1,000コインからだよ")).toBeVisible();
    await amount.fill("9999");
    await expect(form.getByText("出金できるのは2,500コインまでだよ")).toBeVisible();
    await amount.fill("1200");
    await expect(form.getByText(/[¥￥]1,200/)).toBeVisible();

    // Where to send the money is required.
    await form.getByRole("button", { name: "申請する" }).click();
    await expect(form.getByText("受け取り先を500文字以内で入力してね")).toBeVisible();
    await form.getByLabel("受け取り先").fill("みずほ銀行 渋谷支店 普通 1234567 トクリー タロウ");
    await form.getByRole("button", { name: "申請する" }).click();
    await expect(page.getByText("出金を申請したよ！")).toBeVisible();

    try {
      // The coins are locked, the request waits for review, and a second one has to wait.
      await expect(available.getByText(coins(1300))).toBeVisible();
      await expect(page.getByText("審査待ち")).toBeVisible();
      await expect(available.getByRole("button", { name: "出金を申請する" })).toBeDisabled();
      await expect(available.getByText(/進行中の申請があるよ/)).toBeVisible();
      expect((await available.boundingBox())?.height).toBeCloseTo(room ?? 0, 0);
      expect((await balanceOf(request, me)).earnings).toBe("1300");

      await page.getByRole("button", { name: "申請を取り消す" }).click();
      const confirm = page.getByRole("dialog", { name: "出金申請を取り消す？" });
      await expect(confirm.getByText(/1,200コインは収益にもどるよ/)).toBeVisible();
      await confirm.getByRole("button", { name: "取り消す" }).click();
      await expect(page.getByText("申請を取り消したよ")).toBeVisible();

      await expect(available.getByText(coins(2500))).toBeVisible();
      await expect(page.getByText("取り消し", { exact: true })).toBeVisible();
      await expect(available.getByRole("button", { name: "出金を申請する" })).toBeEnabled();
      expect((await balanceOf(request, me)).earnings).toBe("2500");
      expect((await payoutsOf(request, me))[0]?.status).toBe("PAYOUT_STATUS_CANCELLED");
    } finally {
      for (const payout of await payoutsOf(request, me)) await withdraw(request, me, payout.id);
    }
  });

  test("a payout sent again is the same request, and another one once the form changed", async ({
    page,
    server,
    request,
    me,
  }) => {
    await grantEarnings(request, me, 2500);
    const keys: string[] = [];
    // The answers are lost before the server hears of it.
    await server.route("**/RequestPayout", async (route) => {
      const body = route.request().postDataBuffer() ?? new Uint8Array();
      keys.push(fromBinary(wallet.RequestPayoutRequestSchema, body).idempotencyKey);
      await route.abort();
    });
    await page.goto("/wallet/earnings");
    await page.getByRole("button", { name: "出金を申請する" }).click();
    const form = page.getByRole("dialog", { name: "出金を申請する" });
    await form.getByLabel("受け取り先").fill("Test Bank 001");
    const send = form.getByRole("button", { name: "申請する" });
    const reread = page.waitForResponse(/\/GetEarningsSummary$/);
    await send.click();
    await expect.poll(() => keys.length).toBe(1);
    await reread;
    await send.click();
    await expect.poll(() => keys.length).toBe(2);
    await form.getByLabel("受け取り先").fill("Test Bank 002");
    await send.click();
    await expect.poll(() => keys.length).toBe(3);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  test("a payout whose answer was lost shows as in progress, and what is typed meanwhile waits", async ({
    page,
    server,
    request,
    me,
  }) => {
    await grantEarnings(request, me, 2500);
    let lose = () => {};
    const lost = new Promise<void>((resolve) => {
      lose = resolve;
    });
    let sent = 0;
    await server.route("**/RequestPayout", async (route) => {
      sent++;
      await route.fetch();
      await lost;
      await route.abort();
    });
    await page.goto("/wallet/earnings");
    await page.getByRole("button", { name: "出金を申請する" }).click();
    const form = page.getByRole("dialog", { name: "出金を申請する" });
    const destination = form.getByLabel("受け取り先");
    await destination.fill("Test Bank 001");
    try {
      await form.getByRole("button", { name: "申請する" }).dblclick();
      await expect.poll(async () => (await payoutsOf(request, me)).length).toBe(1);
      await expect(destination).not.toBeEditable();
      lose();
      await expect(form.getByText(/進行中の申請があるよ/)).toBeVisible();
      await expect(form.getByText(/コインまでだよ/)).toHaveCount(0);
      await expect(destination).toHaveValue("Test Bank 001");
      await expect(form.getByRole("button", { name: "申請する" })).toBeDisabled();
      expect(sent).toBe(1);
      expect(await payoutsOf(request, me)).toHaveLength(1);
    } finally {
      for (const payout of await payoutsOf(request, me)) await withdraw(request, me, payout.id);
    }
  });

  test("earnings below the minimum explain what is missing", async ({ page, request, me }) => {
    await grantEarnings(request, me, 400);
    await page.goto("/wallet/earnings");
    const available = page.getByRole("region", { name: "出金できる収益" });
    await expect(available.getByText(coins(400))).toBeVisible();
    await expect(available.getByRole("button", { name: "出金を申請する" })).toBeDisabled();
    await expect(available.getByText("あと600コインで出金できるよ！")).toBeVisible();
    // The period view is there even before the first transfer.
    await expect(page.getByRole("heading", { name: "収益の推移" })).toBeVisible();
    await page.getByRole("radio", { name: "12か月" }).click();
    await expect(page.getByText("この期間の収益はまだないよ", { exact: true })).toBeVisible();
  });

  test("under 18 the earnings are kept, and the page says from when they are paid out", async ({
    page,
    request,
  }) => {
    const teen = await createAccount(request, "teen", {
      birthdate: `${Number(tokyoDay().slice(0, 4)) - 16}-01-01`,
    });
    await grantEarnings(request, teen, 2500);
    await signInAs(page, teen);
    await page.goto("/wallet/earnings");
    const available = page.getByRole("region", { name: "とってある収益" });
    await expect(available.getByText(coins(2500))).toBeVisible();
    await expect(available.getByRole("button", { name: "出金を申請する" })).toBeDisabled();
    await expect(available.getByTestId("payout-under-age")).toContainText(
      "出金は18歳になったら申請できるよ",
    );
    await expect(requestPayout(request, teen, 1500)).rejects.toThrow(/PAYOUT_UNDER_AGE/);
    expect((await balanceOf(request, teen)).earnings).toBe("2500");
  });

  // Earnings by period come from transfers between users (stamp sales, live
  // gifts), which only other domains can make. The summary is simulated here
  // to show the period view with numbers in it.
  test("the period view charts what was earned and breaks it down by source (summary simulated)", async ({
    page,
    server,
    me: _me,
  }) => {
    const totals = (gross: bigint, count: number) => ({
      gross,
      fee: (gross * 30n) / 100n,
      net: gross - (gross * 30n) / 100n,
      count,
    });
    const today = new Date();
    const day = (ago: number) =>
      fromDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago));
    const perDay = [0n, 120n, 0n, 240n, 100n, 0n, 120n];
    await server.route(`**/api/${EARNINGS}/GetEarningsSummary`, (route) =>
      route.fulfill(
        proto(
          wallet.GetEarningsSummaryResponseSchema,
          create(wallet.GetEarningsSummaryResponseSchema, {
            available: 406n,
            lifetimeEarned: 406n,
            period: totals(580n, 6),
            byReason: [
              { reason: "stamp.pack", label: "スタンプパックの売上", totals: totals(480n, 4) },
              { reason: "live.gift", label: "ライブギフト", totals: totals(100n, 2) },
            ],
            series: perDay.map((gross, index) => ({
              periodStart: day(perDay.length - 1 - index),
              totals: totals(gross, gross > 0n ? 1 : 0),
            })),
            payoutTerms: {
              minCoins: 1000n,
              currency: "JPY",
              minorPer100Coins: 100n,
              platformFeePercent: 30,
            },
          }),
        ),
      ),
    );
    await page.goto("/wallet/earnings");

    await expect(
      page.getByRole("region", { name: "出金できる収益" }).getByText(coins(406)),
    ).toBeVisible();
    await expect(page.getByText("手数料 (30%)")).toBeVisible();
    // The sources, largest first, each with what reached the creator.
    const sources = page.getByRole("listitem").filter({ hasText: /売上|ギフト/ });
    await expect(sources).toHaveText([/スタンプパックの売上.*4件.*336/, /ライブギフト.*2件.*70/]);

    // The chart reads out the latest day, and the arrow keys walk back through the others.
    const chart = page.getByRole("slider", { name: /収益のグラフ/ });
    await expect(chart).toHaveAttribute("aria-valuetext", /: 84コイン$/);
    await chart.focus();
    await chart.press("ArrowLeft");
    await expect(chart).toHaveAttribute("aria-valuetext", /: 0コイン$/);
    await chart.press("ArrowLeft");
    await expect(chart).toHaveAttribute("aria-valuetext", /: 70コイン$/);
    // The same numbers exist as a table for screen readers.
    await expect(page.getByRole("table", { name: "収益の推移" }).getByRole("row")).toHaveCount(
      perDay.length + 1,
    );
  });

  test("money that changed is shown in the open form, and asked for once it is agreed to", async ({
    page,
    server,
    request,
    me,
  }) => {
    await grantEarnings(request, me, 2500);
    // The rate is the server's configuration: the page is told an older one until the server refuses it.
    let moved = false;
    await server.route("**/GetEarningsSummary", async (route) => {
      // Not fetched here: the last reads are still under way when the test ends.
      if (moved) return route.continue();
      const response = await route.fetch();
      if (moved) return route.fulfill({ response });
      const summary = fromBinary(
        wallet.GetEarningsSummaryResponseSchema,
        new Uint8Array(await response.body()),
      );
      if (summary.payoutTerms) summary.payoutTerms.minorPer100Coins = 120n;
      await route.fulfill(proto(wallet.GetEarningsSummaryResponseSchema, summary));
    });
    await server.route("**/RequestPayout", async (route) => {
      moved = true;
      await route.continue();
    });
    await page.goto("/wallet/earnings");
    await page.getByRole("button", { name: "出金を申請する" }).click();
    const form = page.getByRole("dialog", { name: "出金を申請する" });
    await form.getByLabel("受け取り先").fill("Test Bank 001");
    await expect(form.getByTestId("payout-money")).toHaveText(/^[¥￥]3,000$/);
    const before = await laidOut(form);
    // Scrolled to its end, as it is after the last field.
    await form.getByLabel("運営へのメッセージ（任意）").scrollIntoViewIfNeeded();
    const send = form.getByRole("button", { name: "申請する" });
    await send.click();
    await expect(form.getByText("金額が変わったよ。もう一度たしかめてね")).toBeInViewport();
    await expect(form.getByTestId("payout-money")).toHaveText(/^[¥￥]2,500$/);
    await expect(form.getByTestId("payout-money")).toBeInViewport();
    expect(await laidOut(form)).toEqual(before);
    expect((await balanceOf(request, me)).earnings).toBe("2500");

    await send.click();
    await expect(form).toHaveCount(0);
    const [payout] = await payoutsOf(request, me);
    expect((await balanceOf(request, me)).earnings ?? "0").toBe("0");
    await withdraw(request, me, payout?.id ?? "");
  });

  test("a decision by staff reaches the open payout page with its reason", async ({
    page,
    request,
    me,
  }) => {
    await grantEarnings(request, me, 1500);
    const payout = await requestPayout(request, me, 1500);
    try {
      await page.goto(`/wallet/payouts/${payout.id}`);
      await expect(page.getByRole("heading", { name: "出金申請" })).toBeVisible();
      await expect(
        page.getByText("運営が内容を確認しているよ。もう少し待っててね！"),
      ).toBeVisible();

      const admin = await adminAccount(request);
      await rpc(
        request,
        `${WALLET_ADMIN}/RejectPayout`,
        { payoutId: payout.id, reviewNote: "口座名義がプロフィールと一致しません" },
        admin,
      );

      // Pushed live: no reload.
      const main = page.getByRole("main");
      await expect(main.getByText("却下されたよ", { exact: true })).toBeVisible({
        timeout: 20_000,
      });
      await expect(main.getByText("口座名義がプロフィールと一致しません")).toBeVisible();
      await expect(main.getByText("1,500コインは収益にもどったよ。")).toBeVisible();
      await expect(page.getByRole("button", { name: "申請を取り消す" })).toHaveCount(0);
    } finally {
      await withdraw(request, me, payout.id);
    }
  });
});

/**
 * A request in the review queue, read down to as staff do: the oldest come first, page by page, and a
 * new one stands behind all that wait.
 */
async function inQueue(page: Page, handle: string): Promise<Locator> {
  const rows = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { name: /@\w+ · / }) });
  const mine = rows.getByRole("button", { name: new RegExp(`${handle}\\b`) });
  await expect(rows.first()).toBeVisible();
  for (;;) {
    // Counted before it is looked for: what arrives after that makes the count grow.
    const shown = await rows.count();
    if ((await mine.count()) > 0) return mine;
    await rows.last().scrollIntoViewIfNeeded();
    await expect
      .poll(() => rows.count(), { message: `${handle} is not among the ${shown} that wait` })
      .toBeGreaterThan(shown);
  }
}

test.describe("staff", () => {
  test("a payout request is approved and then marked as paid", async ({ page, request }) => {
    const creator = await createAccount(request, "creator");
    await grantEarnings(request, creator, 3000);
    const payout = await requestPayout(request, creator, 2000);
    try {
      await signInAs(page, await adminAccount(request));
      // Straight to the request, as a link from a notification or a colleague would.
      await page.goto(`/admin/wallet?tab=payouts&payout=${payout.id}`);

      // Phones show the request in a sheet, wide screens beside the queue: either way it is the one place with these actions.
      const approve = page.getByRole("button", { name: "承認する" });
      await expect(page.getByText(`@${creator.handle}`).last()).toBeVisible();
      await expect(page.getByText(`${creator.handle}@paypal.example`)).toBeVisible();
      await approve.click();
      const approval = page.getByRole("dialog", { name: "この出金申請を承認する？" });
      await approval.getByLabel("申請者へのメッセージ（任意）").fill("おつかれさまです！");
      await approval.getByRole("button", { name: "承認する" }).click();
      await expect(page.getByText("承認したよ")).toBeVisible();
      await expect(page.getByText("承認済み").first()).toBeVisible();

      await page.getByRole("button", { name: "支払い済みにする" }).click();
      const paid = page.getByRole("dialog", { name: "支払い済みにする？" });
      await paid.getByLabel("支払いの控え（任意）").fill("TX-E2E-0001");
      await paid.getByRole("button", { name: "支払い済みにする" }).click();
      await expect(page.getByText("支払い済みにしたよ")).toBeVisible();
      await expect(page.getByText("TX-E2E-0001")).toBeVisible();
      await expect(page.getByRole("button", { name: "却下する" })).toHaveCount(0);

      const [settled] = await payoutsOf(request, creator);
      expect(settled).toMatchObject({
        status: "PAYOUT_STATUS_PAID",
        reviewNote: "おつかれさまです！",
        paymentReference: "TX-E2E-0001",
      });
      expect((await balanceOf(request, creator)).earnings).toBe("1000");
    } finally {
      await withdraw(request, creator, payout.id);
    }
  });

  test("a payout request is picked from the queue and rejected with a reason", async ({
    page,
    request,
  }) => {
    const creator = await createAccount(request, "creator");
    await grantEarnings(request, creator, 1200);
    const payout = await requestPayout(request, creator, 1200);
    try {
      await signInAs(page, await adminAccount(request));
      await page.goto("/admin/wallet");
      // The tab carries the number waiting for review.
      await expect(page.getByRole("tab", { name: /出金審査/ })).toContainText(/\d/);
      const waiting = await inQueue(page, `@${creator.handle}`);
      // As far down as it can be pressed: at the foot of a phone it lies under the bar.
      await waiting.click({ trial: true });
      const down = () =>
        page
          .locator('[data-scroll-restoration-id="page"]')
          .evaluate((element) => element.scrollTop);
      const readTo = await down();
      await waiting.click();

      await page.getByRole("button", { name: "却下する" }).click();
      // The queue is where it was read down to, beside the request or under it.
      expect(await down()).toBe(readTo);
      const dialog = page.getByRole("dialog", { name: "この出金申請を却下する？" });
      // No reason, no rejection.
      await dialog.getByRole("button", { name: "却下する" }).click();
      await expect(dialog.getByText("却下の理由を入力してね")).toBeVisible();
      await dialog.getByLabel("却下の理由").fill("本人確認が完了していません");
      await dialog.getByRole("button", { name: "却下する" }).click();
      await expect(page.getByText("却下したよ")).toBeVisible();
      await expect(
        page.getByRole("definition").filter({ hasText: "本人確認が完了していません" }),
      ).toBeVisible();

      const [rejected] = await payoutsOf(request, creator);
      expect(rejected).toMatchObject({
        status: "PAYOUT_STATUS_REJECTED",
        reviewNote: "本人確認が完了していません",
      });
      // The coins are back with the creator.
      expect((await balanceOf(request, creator)).earnings).toBe("1200");
    } finally {
      await withdraw(request, creator, payout.id);
    }
  });

  test("a user's wallet is found by search and corrected with a reason, which lands in the log", async ({
    page,
    request,
  }) => {
    const user = await createAccount(request, "holder");
    await rpc(request, `${WALLET}/ClaimDailyBonus`, {}, user);
    await signInAs(page, await adminAccount(request));
    await page.goto("/admin/wallet");
    await page.getByRole("tab", { name: "ユーザー" }).click();

    await page.getByRole("searchbox", { name: "ユーザーを検索" }).fill(user.handle);
    await page.getByRole("button", { name: new RegExp(`@${user.handle}`) }).click();
    await expect(page.getByText("購入したコイン（累計）")).toBeVisible();
    await expect(page.getByRole("button", { name: /ログインボーナス/ })).toBeVisible();

    await page.getByRole("button", { name: "残高を調整" }).click();
    const dialog = page.getByRole("dialog", { name: "残高の調整" });
    await dialog.getByLabel("コインの数").fill("500");
    // A correction without a reason does not get to the confirmation.
    await dialog.getByRole("button", { name: "内容を確認する" }).click();
    await expect(dialog.getByText("理由を入力してね")).toBeVisible();
    const reason = `e2e 補填 ${user.handle}`;
    await dialog.getByLabel("理由").fill(reason);
    await dialog.getByRole("button", { name: "内容を確認する" }).click();

    const review = page.getByRole("dialog", { name: "この内容で調整する？" });
    await expect(review.getByText(coins(500, true))).toBeVisible();
    await expect(review.getByText("10 → 510")).toBeVisible();
    await review.getByRole("button", { name: "調整を実行する" }).click();
    await expect(page.getByText("残高を調整したよ")).toBeVisible();

    // The wallet, its ledger and the user's own balance all show the correction.
    await expect(page.getByText(coins(510))).toBeVisible();
    await expect(page.getByRole("button", { name: /運営による残高の調整/ })).toBeVisible();
    expect((await balanceOf(request, user)).coins).toBe("510");

    await page.getByRole("tab", { name: "調整ログ" }).click();
    const entry = page.getByRole("listitem").filter({ hasText: reason });
    await expect(entry.getByText(`@${user.handle}`)).toBeVisible();
    await expect(entry.getByText(coins(500, true))).toBeVisible();
  });

  test("a coin package is created, sold in the shop, edited and retired", async ({
    page,
    request,
  }) => {
    const admin = await adminAccount(request);
    const sku = `e2e_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
    try {
      await signInAs(page, admin);
      await page.goto("/admin/wallet?tab=packages");
      await page.getByRole("button", { name: "新しいパック" }).click();
      const editor = page.getByRole("dialog", { name: "新しいコインパック" });
      // Nothing is saved while the form is incomplete.
      await editor.getByRole("button", { name: "保存する" }).click();
      await expect(editor.getByText("半角英小文字・数字・_ - . で3〜64文字にしてね")).toBeVisible();
      await editor.getByLabel("SKU").fill(sku);
      await editor.getByLabel("コイン", { exact: true }).fill("77");
      await editor.getByLabel("ボーナスコイン").fill("3");
      await editor.getByLabel("価格（通貨の最小単位）").fill("90");
      await expect(editor.getByText(/表示: [¥￥]90/)).toBeVisible();
      await editor.getByRole("button", { name: "保存する" }).click();
      await expect(page.getByText("パックを作成したよ")).toBeVisible();

      const row = page.getByRole("listitem").filter({ hasText: sku });
      await expect(row.getByText("販売中")).toBeVisible();

      // It is on the shelf for buyers.
      await page.goto("/wallet/buy");
      await expect(page.getByRole("button", { name: /^80コインのパック/ })).toBeVisible();

      await page.goto("/admin/wallet?tab=packages");
      await row.getByRole("button", { name: `${sku} を編集` }).click();
      const edit = page.getByRole("dialog", { name: "コインパックを編集" });
      await expect(edit.getByLabel("SKU")).toHaveValue(sku);
      await edit.getByLabel("ボーナスコイン").fill("13");
      await edit.getByRole("button", { name: "保存する" }).click();
      await expect(page.getByText("パックを保存したよ")).toBeVisible();
      await expect(row.getByText("+13")).toBeVisible();

      await row.getByRole("button", { name: `${sku} を販売終了にする` }).click();
      await page
        .getByRole("dialog", { name: `${sku} を販売終了にする？` })
        .getByRole("button", { name: "販売終了" })
        .click();
      await expect(page.getByText("販売終了にしたよ")).toBeVisible();
      await expect(row.getByRole("button", { name: `${sku} の販売を再開する` })).toBeVisible();

      // Buyers no longer get it (the shop's own view of this was checked above).
      const shop = await rpc<{ packages: { sku: string }[] }>(
        request,
        `${WALLET}/ListCoinPackages`,
        {},
        admin,
      );
      expect(shop.packages.map((pkg) => pkg.sku)).not.toContain(sku);
      expect(shop.packages.map((pkg) => pkg.sku)).toContain("coins_500");
    } finally {
      // Never leave a test package on sale in the shared shop.
      const all = await rpc<{ packages: { id: string; sku: string; active?: boolean }[] }>(
        request,
        `${WALLET_ADMIN}/ListAllCoinPackages`,
        {},
        admin,
      );
      const leftover = all.packages.find((pkg) => pkg.sku === sku && pkg.active);
      if (leftover)
        await rpc(
          request,
          `${WALLET_ADMIN}/SaveCoinPackage`,
          { package: { ...leftover, active: false } },
          admin,
        );
    }
  });

  test("a moderator reviews payouts and looks up wallets, but cannot adjust balances or edit the shop", async ({
    page,
    request,
  }) => {
    const admin = await adminAccount(request);
    const moderator = await createAccount(request, "moderator");
    await rpc(
      request,
      "tokuly.admin.v1.UserAdminService/SetUserRoles",
      { userId: moderator.userId, roles: ["moderator"], note: "e2e" },
      admin,
    );
    await signInAs(page, await refreshAccount(request, moderator));

    await page.goto("/admin/wallet");
    await expect(page.getByRole("tab", { name: /出金審査/ })).toBeVisible();
    await expect(page.getByRole("tab", { name: "ユーザー" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "調整ログ" })).toHaveCount(0);
    await expect(page.getByRole("tab", { name: "コインパック" })).toHaveCount(0);

    await page.goto(`/admin/wallet?tab=users&user=${admin.userId}`);
    await expect(page.getByText("購入したコイン（累計）")).toBeVisible();
    await expect(page.getByRole("button", { name: "残高を調整" })).toHaveCount(0);
  });
});
