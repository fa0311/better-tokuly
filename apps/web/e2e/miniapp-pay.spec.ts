import { type SampleServer, serveSample } from "../../miniapp-sample/serve";
import { grantCoins } from "./coins";
import { approvedMiniApp, asSeen, frameOf, frameTakesInput } from "./mini-apps";
import { type Account, createAccount, expect, rpc, signInAs, test } from "./support";

const WALLET = "tokuly.wallet.v1.WalletService";
const PAYMENTS = "tokuly.dev.v1.AppPaymentService";

const coinsOf = async (request: Parameters<typeof rpc>[0], who: Account) => {
  const { balance } = await rpc<{ balance: { coins?: string } }>(
    request,
    `${WALLET}/GetBalance`,
    {},
    who,
  );
  return Number(balance.coins ?? 0);
};

test.describe("paying in a mini app", () => {
  let sample: SampleServer;
  test.beforeEach(async ({ baseURL }) => {
    sample = asSeen(await serveSample({ hostOrigins: [new URL(baseURL ?? "").origin] }));
  });
  test.afterEach(async () => {
    await sample.close();
  });

  test("a person pays, finds it in their history, and gets the coins back from the developer @stand-in", async ({
    page,
    server,
    request,
    me,
  }, testInfo) => {
    const developer = await createAccount(request, "maker");
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["wallet:write"],
      developer,
    });
    await grantCoins(request, me);
    const before = await coinsOf(request, me);
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    await frameTakesInput(page);
    const treat = frameOf(page).getByRole("button", { name: /ジュースをおごる/ });
    const status = frameOf(page).locator("#status");

    // Asked for once, as every other scope; the payment goes on from there.
    await treat.click();
    await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
    const sheet = page.getByRole("dialog").filter({ hasText: "コインで支払う？" });
    await expect(sheet.getByTestId("mini-app-payment-title")).toHaveText("ジュースをおごる");
    await expect(sheet.getByTestId("mini-app-payment-amount")).toContainText("50");
    await expect(sheet.getByTestId("mini-app-payment-balance")).toContainText(String(before));
    await expect(sheet.getByTestId("mini-app-payment-after")).toContainText(String(before - 50));
    await page.screenshot({ path: testInfo.outputPath("pay.png") });

    // The yes is on its way: nothing closes the sheet, and a second press pays nothing more.
    let confirms = 0;
    let goes: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      goes = resolve;
    });
    await server.route(`**/${PAYMENTS}/ConfirmAppPayment`, async (route) => {
      confirms += 1;
      await held;
      await route.continue();
    });
    await sheet.getByRole("button", { name: "50コインを支払う" }).dblclick();
    await expect.poll(() => confirms).toBe(1);
    await page.keyboard.press("Escape");
    await expect(sheet.getByRole("button", { name: "やめる" })).toBeDisabled();
    await page.screenshot({ path: testInfo.outputPath("paying.png") });
    goes();
    await expect(status).toHaveText("ごちそうさま！ありがとう！");
    await expect(sheet).toHaveCount(0);
    expect(confirms).toBe(1);
    expect(await coinsOf(request, me)).toBe(before - 50);

    // In the history: what it was for, in which app.
    await page.goto("/wallet/history");
    await page.getByRole("button", { name: /アプリで支払ったよ/ }).click();
    await expect(page.getByRole("dialog")).toContainText("ジュースをおごる");
    await expect(page.getByRole("dialog")).toContainText("割り勘");
    await page.screenshot({ path: testInfo.outputPath("history.png") });

    // The developer sees the payment, not who paid, and gives it back.
    await signInAs(page, developer);
    await page.goto(`/developers/apps/${appId}`);
    const payments = page.getByTestId("app-payments");
    await expect(payments).toContainText("ジュースをおごる");
    await expect(payments).toContainText("juice");
    await expect(payments).toContainText("支払いずみ");
    await expect(payments).not.toContainText(me.handle);
    await expect(payments).not.toContainText(me.displayName);
    // Nor is the list of who uses it: the ID there is the payment's.
    const people = page.getByTestId("app-users");
    await expect(people.getByRole("listitem")).toHaveCount(1);
    await expect(people).not.toContainText(me.handle);
    await expect(people).not.toContainText(me.displayName);
    const known = await people.getByTestId("app-user").innerText();
    await expect(payments).toContainText(known);
    await people.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("people.png") });
    await payments.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("console.png") });
    await payments.getByRole("button", { name: "返金する" }).click();
    const question = page.getByRole("dialog");
    await expect(question).toContainText("支払った人にコインが全額もどるよ。");
    await page.screenshot({ path: testInfo.outputPath("refund.png") });
    await question.getByRole("button", { name: "返金する" }).click();
    await expect(payments).toContainText("返金ずみ");
    await expect(payments.getByRole("button", { name: "返金する" })).toHaveCount(0);
    expect(await coinsOf(request, me)).toBe(before);

    await signInAs(page, me);
    await page.goto("/wallet/history");
    const refund = page.getByRole("button", { name: /返金されたよ/ });
    await expect(refund).toContainText("+50");
    // It reads as the payment did.
    await refund.click();
    await expect(page.getByRole("dialog")).toContainText("ジュースをおごる");
    await expect(page.getByRole("dialog")).toContainText("割り勘");
    await page.screenshot({ path: testInfo.outputPath("history-refunded.png") });
  });

  test("a developer tries a payment in their own draft, and no coins move @stand-in", async ({
    page,
    request,
  }, testInfo) => {
    const developer = await createAccount(request, "maker");
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["wallet:write"],
      developer,
    });
    await rpc(request, "tokuly.dev.v1.MiniAppService/SetDeveloperMode", { on: true }, developer);
    await signInAs(page, developer);
    await page.goto(`/miniapps/${appId}?draft=1&o=${encodeURIComponent(sample.origin)}`);
    await frameTakesInput(page);
    await frameOf(page)
      .getByRole("button", { name: /ジュースをおごる/ })
      .click();
    await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
    // With no coins at all: nothing is short, and what is left is what there was.
    const sheet = page.getByRole("dialog").filter({ hasText: "おためしで支払う？" });
    await expect(sheet).toContainText("コインは動かないよ！");
    await expect(sheet.getByTestId("mini-app-payment-after")).toHaveText(/^\D*0$/);
    await expect(sheet.getByRole("button", { name: "おためしで50コイン支払う" })).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath("trial.png") });
    await sheet.getByRole("button", { name: "おためしで50コイン支払う" }).click();
    await expect(frameOf(page).locator("#status")).toHaveText("ごちそうさま！ありがとう！");
    expect(await coinsOf(request, developer)).toBe(0);

    await page.goto(`/developers/apps/${appId}`);
    const payments = page.getByTestId("app-payments");
    await expect(payments).toContainText("おためし");
    await payments.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("trial-console.png") });
    await payments.getByRole("button", { name: "返金する" }).click();
    const question = page.getByRole("dialog");
    await expect(question).toContainText("おためしの支払いだから、コインは動かないよ。");
    await question.getByRole("button", { name: "返金する" }).click();
    await expect(payments).toContainText("返金ずみ");
    expect(await coinsOf(request, developer)).toBe(0);
    await page.goto("/wallet/history");
    await expect(page.getByText("まだ履歴がないよ")).toBeVisible();
  });

  test("nothing is paid by a no, with too few coins, over the person's limit, or once the page is gone @stand-in", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const appId = await approvedMiniApp(request, sample, { path: "/", scopes: ["wallet:write"] });
    await rpc(
      request,
      "tokuly.dev.v1.MiniAppService/GrantMiniApp",
      { appId, scopes: ["wallet:write"] },
      me,
    );
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    await frameTakesInput(page);
    const treat = frameOf(page).getByRole("button", { name: /ジュースをおごる/ });
    const status = frameOf(page).locator("#status");
    const sheet = page.getByRole("dialog");
    const pay = sheet.getByRole("button", { name: "50コインを支払う" });
    /** No sheet opens for a moment after a "no" (`QUIET_AFTER_NO_MS`). */
    const quiet = () => page.waitForTimeout(3_100);

    // No coins: it says so, with the way to buy some, and the button stays where it is.
    await treat.click();
    await expect(sheet).toContainText("コインがあと50たりないよ！");
    await expect(sheet.getByRole("link", { name: "コインを買う" })).toHaveAttribute(
      "href",
      "/wallet/buy",
    );
    await page.waitForTimeout(1_000);
    await expect(pay).toBeDisabled();
    await page.screenshot({ path: testInfo.outputPath("short.png") });
    const height = (await sheet.boundingBox())?.height;
    await sheet.getByRole("button", { name: "やめる" }).click();
    await expect(status).toHaveText("コインがたりなかったよ");

    // Coins there, and a no.
    await grantCoins(request, me);
    await quiet();
    await treat.click();
    await expect(sheet.getByTestId("mini-app-payment-after")).toContainText("50");
    await expect(pay).toBeEnabled();
    // As tall as with too few coins.
    await expect.poll(async () => (await sheet.boundingBox())?.height).toBe(height);
    await page.keyboard.press("Escape");
    await expect(status).toHaveText("またこんどね！");

    // Over the limit the person set: in words, with the way to it, and the mini app hears no number.
    await rpc(request, `${WALLET}/SetSpendingLimit`, { limitYen: "0" }, me);
    await quiet();
    await treat.click();
    await pay.click();
    await expect(sheet).toContainText("今月使えるのはここまで！");
    await expect(sheet.getByRole("link", { name: "上限を見る" })).toHaveAttribute(
      "href",
      "/wallet/limit",
    );
    await expect.poll(async () => (await sheet.boundingBox())?.height).toBe(height);
    await page.screenshot({ path: testInfo.outputPath("limit.png") });
    await sheet.getByRole("button", { name: "やめる" }).click();
    await expect(status).toHaveText("いまは支払えないみたい");

    // Back closes the sheet, and is a no like any other.
    await quiet();
    await treat.click();
    await expect(pay).toBeVisible();
    await page.goBack();
    await expect(status).toHaveText("またこんどね！");
    await expect(sheet).toHaveCount(0);

    // Another page in the frame, then another page altogether, with the sheet open: what was asked is
    // declined, not left behind.
    const stateOf = async (id: string) =>
      (await rpc<{ payment: { state: string } }>(request, `${PAYMENTS}/GetAppPayment`, { id }, me))
        .payment.state;
    for (const leave of [
      () =>
        page.evaluate(() => {
          const frame = document.querySelector<HTMLIFrameElement>('[data-testid="mini-app-frame"]');
          if (frame) frame.src = `${frame.src}?again`;
        }),
      () => page.goto("/wallet"),
    ]) {
      await quiet();
      const asked = page.waitForResponse(`**/${PAYMENTS}/RequestAppPayment`);
      await treat.click();
      await expect(pay).toBeVisible();
      const [id = ""] = /[0-9a-f-]{36}/.exec((await (await asked).body()).toString("latin1")) ?? [];
      expect(await stateOf(id)).toBe("APP_PAYMENT_STATE_REQUESTED");
      await leave();
      await expect(sheet).toHaveCount(0);
      await expect.poll(() => stateOf(id)).toBe("APP_PAYMENT_STATE_DECLINED");
    }
    expect(await coinsOf(request, me)).toBe(100);
  });
});
