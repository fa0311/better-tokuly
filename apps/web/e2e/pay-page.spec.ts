import { createHash, randomBytes } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";
import { grantCoins } from "./stamp-packs";
import { type Account, createAccount, expect, rpc, signInAs, test } from "./support";

const PAYMENTS = "tokuly.dev.v1.AppPaymentService";
/** Where the application gets its people back; answered inside the browser. */
const BACK = "https://shop.example/paid?lang=ja";

/** An OAuth application that is no mini app, and `person`'s token of it, given on the consent screen. */
async function application(request: APIRequestContext, owner: Account, person: Account) {
  const { app } = await rpc<{ app: { id: string } }>(
    request,
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "ねこのおみせ",
      redirectUris: [BACK],
      scopes: ["wallet:write"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    owner,
  );
  const verifier = randomBytes(32).toString("base64url");
  const { redirectUrl } = await rpc<{ redirectUrl: string }>(
    request,
    "tokuly.dev.v1.AuthorizationService/ApproveAuthorization",
    {
      request: {
        clientId: app.id,
        redirectUri: BACK,
        responseType: "code",
        scope: "wallet:write",
        codeChallenge: createHash("sha256").update(verifier).digest("base64url"),
        codeChallengeMethod: "S256",
      },
    },
    person,
  );
  const answer = await request.post("/api/oauth/token", {
    form: {
      grant_type: "authorization_code",
      client_id: app.id,
      code: new URL(redirectUrl).searchParams.get("code") ?? "",
      code_verifier: verifier,
      redirect_uri: BACK,
    },
  });
  const token = (await answer.json()).access_token as string;
  return async (key: string, more: object = {}) => {
    const asked = await request.post(`/api/${PAYMENTS}/RequestAppPayment`, {
      data: { amount: 50, title: "ねこのおやつ", idempotencyKey: key, redirectUri: BACK, ...more },
      headers: { authorization: `Bearer ${token}` },
    });
    return asked.json() as Promise<{ payment: { id: string }; confirmUrl: string }>;
  };
}

test("a website sends a person to pay, and gets them back with the outcome", async ({
  page,
  request,
  me,
}, testInfo) => {
  const ask = await application(request, await createAccount(request, "maker"), me);
  await page.route("https://shop.example/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<h1>shop</h1>" }),
  );
  const pageOf = (asked: { confirmUrl: string }) => new URL(asked.confirmUrl).pathname;

  // Too few coins: the way to more, and nothing to press.
  await page.setViewportSize({ width: 360, height: 780 });
  const first = await ask("order-0001", { amount: 9000 });
  await page.goto(pageOf(first));
  await expect(page.getByText(/コインがあと.*たりないよ/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("mini-app-pay")).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath("short.png"), fullPage: true });

  await grantCoins(request, me);
  const second = await ask("order-0002");
  await page.goto(pageOf(second));
  await expect(page.getByTestId("mini-app-payment")).toContainText("ねこのおみせ");
  await expect(page.getByTestId("mini-app-payment")).toContainText("がつくったアプリ");
  // A long name of its maker is cut short, not the card.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(page.getByText("答えたあとは shop.example に移動するよ。")).toBeVisible();
  const pay = page.getByRole("button", { name: "50コインを支払う" });
  await expect(pay).toBeEnabled();
  await page.screenshot({ path: testInfo.outputPath("pay.png"), fullPage: true });
  await pay.click();
  await page.waitForURL(`${BACK}&payment_id=${second.payment.id}&payment_state=paid`);
  // Opened again it says how it ended, and leaves only when asked to.
  await page.goto(pageOf(second));
  await expect(page.getByTestId("pay-paid")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("paid.png"), fullPage: true });
  await page.getByRole("button", { name: "アプリにもどる" }).click();
  await page.waitForURL(/payment_state=paid/);

  const third = await ask("order-0003");
  await page.goto(pageOf(third));
  await page.getByRole("button", { name: "やめる" }).click();
  await page.waitForURL(`${BACK}&payment_id=${third.payment.id}&payment_state=declined`);

  // Without an address it leads nowhere and says so.
  await page.goto(pageOf(await ask("order-0004", { redirectUri: "" })));
  await page.getByRole("button", { name: "50コインを支払う" }).click();
  await expect(page.getByTestId("pay-paid")).toContainText("アプリにもどってね");
  await page.screenshot({ path: testInfo.outputPath("nowhere.png"), fullPage: true });

  // It is nobody else's.
  await signInAs(page, await createAccount(request, "other"));
  await page.goto(pageOf(third));
  await expect(page.getByText("この支払いは見つからないよ")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("other.png"), fullPage: true });
});

test("a payment's page is never shown in a frame, and a visitor signs in first", async ({
  browser,
  request,
  me,
  baseURL,
}) => {
  const ask = await application(request, await createAccount(request, "maker"), me);
  const { confirmUrl } = await ask("order-0001");
  const path = new URL(confirmUrl).pathname;
  const headers = (await request.get(path)).headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["content-security-policy"] ?? "").toContain("frame-ancestors");

  const context = await browser.newContext({ baseURL, locale: "ja-JP" });
  const page = await context.newPage();
  await page.goto(path);
  await expect(page.getByText(/アプリへの支払いには、Tokulyへのログインが必要だよ/)).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole("link", { name: "ログイン" })).toHaveAttribute(
    "href",
    new RegExp(encodeURIComponent(path)),
  );
  await context.close();
});
