import { createHash, createHmac, randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { create, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { consentTo, shopApplication } from "./app-payments";
import { outsideOrigin } from "./outside";
import {
  type Account,
  atRest,
  createAccount,
  expect,
  FIRST_LOAD,
  needsStandIn,
  PASSWORD,
  RpcError,
  rpc,
  takePolicyViolations,
  test,
} from "./support";

const TOKENS = "tokuly.dev.v1.TokenService";
const APPS = "tokuly.dev.v1.AppService";
const BOTS = "tokuly.dev.v1.BotService";
const WEBHOOKS = "tokuly.dev.v1.WebhookService";

/** Calls an RPC with an API token instead of a session; returns the status and the error reason. */
async function callWithToken(
  request: APIRequestContext,
  procedure: string,
  token: string,
  body: object = {},
) {
  const response = await request.post(`/api/${procedure}`, {
    data: body,
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
  });
  return {
    status: response.status(),
    reason: response.headers()["x-tokuly-error"] ?? "",
    scope: response.headers()["x-tokuly-scope"] ?? "",
    json: response.ok() ? ((await response.json()) as Record<string, unknown>) : {},
  };
}

/** The wording of a scope in the catalogue, as the screens show it (Japanese). */
async function scopeWording(request: APIRequestContext, scope: string): Promise<string> {
  const { scopes } = await rpc<{ scopes: { scope: string; description: { ja: string } }[] }>(
    request,
    `${TOKENS}/ListScopes`,
  );
  const found = scopes.find((entry) => entry.scope === scope);
  if (!found) throw new Error(`the scope catalogue has no ${scope}`);
  return found.description.ja;
}

/** Sets a domain of the scope picker to a level ("読む", "読む+書く"). */
async function chooseScope(page: Page, domain: string, level: string) {
  await page
    .getByRole("radiogroup", { name: domain, exact: true })
    .getByRole("radio", { name: level, exact: true })
    .click();
}

/** A webhook to a receiver inside the test, on this machine (`outside.ts`). */
async function ownWebhook<Made>(request: APIRequestContext, webhook: object, as: Account) {
  const made = await rpc<Made>(request, `${WEBHOOKS}/CreateWebhook`, webhook, as).catch(
    (error: unknown) => {
      if (error instanceof RpcError && error.reason === "WEBHOOK_URL_INVALID") return null;
      throw error;
    },
  );
  needsStandIn(made !== null, "TOKULY_DEV_WEBHOOK_ALLOW_PRIVATE=true");
  return made as Made;
}

/** Reads the secret from the dialog that shows it once, then closes the dialog. */
async function takeSecret(page: Page): Promise<string> {
  const field = page.getByLabel("シークレット", { exact: true });
  await expect(field).toBeVisible();
  const secret = await field.inputValue();
  await page.getByRole("button", { name: "保存したので閉じる" }).click();
  await expect(field).toBeHidden();
  return secret;
}

/** Everything this origin keeps in the browser's storage, as one string. */
const browserStorage = (page: Page) =>
  page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));

/** A PKCE pair: the verifier the application keeps and the challenge it sends. */
function pkce() {
  const verifier = randomBytes(32).toString("base64url");
  return { verifier, challenge: createHash("sha256").update(verifier).digest("base64url") };
}

/** Where a test application's authorization code is sent; the browser never really goes there. */
const CALLBACK = "http://127.0.0.1:53999/callback";

/** Answers the application's callback address inside the browser, so no server is needed for it. */
async function interceptCallback(page: Page) {
  await page.route(`${CALLBACK}**`, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<h1>callback</h1>" }),
  );
}

interface AppFixture {
  id: string;
  clientSecret: string;
}

/** Registers an OAuth application through the API. */
async function createApp(
  request: APIRequestContext,
  owner: Account,
  overrides: Record<string, unknown> = {},
): Promise<AppFixture & { name: string }> {
  const name = `E2E アプリ ${randomBytes(3).toString("hex")}`;
  const response = await rpc<{ app: { id: string }; clientSecret?: string }>(
    request,
    `${APPS}/CreateApp`,
    {
      name,
      description: "ブラウザテスト用のアプリ",
      redirectUris: [CALLBACK],
      scopes: ["identity:read", "notes:read"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
      ...overrides,
    },
    owner,
  );
  return { id: response.app.id, clientSecret: response.clientSecret ?? "", name };
}

/** The address an application sends the browser to. */
function authorizeUrl(clientId: string, challenge: string, extra: Record<string, string> = {}) {
  const query = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: CALLBACK,
    scope: "identity:read",
    code_challenge: challenge,
    code_challenge_method: "S256",
    ...extra,
  });
  return `/oauth/authorize?${query}`;
}

/** Counts the calls that would approve something, so a test can show there were none. */
function watchApprovals(page: Page): { count(): number } {
  let approvals = 0;
  page.on("request", (request) => {
    if (/AuthorizationService\/Approve(Authorization|Device)/.test(request.url())) approvals += 1;
  });
  return { count: () => approvals };
}

test("a token is created, shown once, limited to its scopes, and stops when revoked", async ({
  page,
  request,
  me: _me,
}) => {
  await page.goto("/developers/tokens");
  await expect(page.getByText("トークンはまだないよ")).toBeVisible();

  await page.getByRole("main").getByRole("button", { name: "つくる", exact: true }).first().click();
  await page.getByLabel("なまえ").fill("テスト用スクリプト");
  // Location sits on its own, with a warning.
  await expect(page.getByText("ほんとうに必要なときだけオンにしてね")).toBeVisible();
  await chooseScope(page, "identity", "読む");
  await page.getByRole("button", { name: "トークンをつくる" }).click();

  await expect(page.getByText("表示されるのは今だけ！")).toBeVisible();
  const secret = await takeSecret(page);
  expect(secret).toMatch(/^tkl_pat_/);

  // Shown once: gone from the page, and never written to the browser's storage.
  await expect(page.getByText("テスト用スクリプト", { exact: true })).toBeVisible();
  expect(await page.content()).not.toContain(secret);
  expect(await browserStorage(page)).not.toContain(secret);
  await expect(page.getByText("identity:read", { exact: true })).toBeVisible();

  // The token works for what it was given...
  const whoAmI = await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret);
  expect(whoAmI.status).toBe(200);
  expect(whoAmI.json.kind).toBe("CREDENTIAL_KIND_PERSONAL_TOKEN");
  expect(whoAmI.json.scopes).toEqual(["identity:read"]);
  const profile = await callWithToken(request, "tokuly.identity.v1.AccountService/GetMe", secret);
  expect(profile.status).toBe(200);
  // ...and is refused where it has no scope.
  const balance = await callWithToken(request, "tokuly.wallet.v1.WalletService/GetBalance", secret);
  expect(balance.status).toBe(403);
  expect(balance.reason).toBe("INSUFFICIENT_SCOPE");
  expect(balance.scope).toContain("wallet:read");

  await page.getByRole("button", { name: "無効にする" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "無効にする" }).click();
  await expect(page.getByText("トークンを無効にしたよ")).toBeVisible();
  await expect(page.getByText("トークンはまだないよ")).toBeVisible();
  const afterRevoke = await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret);
  expect(afterRevoke.status).toBe(401);
});

test("an OAuth app is registered and the PKCE flow leads through the consent screen to a token", async ({
  page,
  request,
  me,
}) => {
  // Register a confidential application in the UI: its secret is shown once.
  await page.goto("/developers/apps");
  await page.getByRole("button", { name: "登録する", exact: true }).first().click();
  await page.getByLabel("アプリ名").fill("おでかけログ");
  await page.getByRole("textbox", { name: "リダイレクトURI" }).fill(CALLBACK);
  await chooseScope(page, "identity", "読む");
  await page.getByRole("dialog").getByRole("button", { name: "登録する" }).click();
  const clientSecret = await takeSecret(page);
  expect(clientSecret).toMatch(/^tkl_cs_/);

  await expect(page).toHaveURL(/\/developers\/apps\/[0-9a-f-]+$/);
  const clientId = new URL(page.url()).pathname.split("/").pop() ?? "";
  await expect(page.getByText(clientId, { exact: true })).toBeVisible();
  expect(await page.content()).not.toContain(clientSecret);
  expect(await browserStorage(page)).not.toContain(clientSecret);

  // The application sends the browser to the consent page. A state that looks like a number
  // must come back exactly as it was sent.
  const { verifier, challenge } = pkce();
  const state = "1234e56";
  await interceptCallback(page);
  const approvals = watchApprovals(page);
  const response = await page.goto(authorizeUrl(clientId, challenge, { state }));
  // The page may not be framed by anyone.
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");

  // Who is asking, who made it, and every scope in the catalogue's words.
  await expect(page.getByRole("heading", { name: "アプリと連携する？" })).toBeVisible();
  await expect(page.getByText("おでかけログ")).toBeVisible();
  await expect(page.getByText(`@${me.handle}`, { exact: true })).toBeVisible();
  await expect(page.getByText(await scopeWording(request, "identity:read"))).toBeVisible();
  await expect(page.getByText("127.0.0.1 に移動するよ")).toBeVisible();
  expect(approvals.count()).toBe(0);

  await page.getByRole("button", { name: "許可する", exact: true }).click();
  await page.waitForURL(`${CALLBACK}**`);
  expect(approvals.count()).toBe(1);
  const callback = new URL(page.url());
  expect(callback.searchParams.get("state")).toBe(state);
  const code = callback.searchParams.get("code") ?? "";
  expect(code).not.toBe("");

  // The application exchanges the code for tokens and uses them.
  const tokens = await request.post("/api/oauth/token", {
    form: {
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
      redirect_uri: CALLBACK,
      client_id: clientId,
      client_secret: clientSecret,
    },
  });
  expect(tokens.ok(), await tokens.text()).toBeTruthy();
  const { access_token: accessToken } = (await tokens.json()) as { access_token: string };
  const whoAmI = await callWithToken(request, `${TOKENS}/GetCurrentToken`, accessToken);
  expect(whoAmI.json.kind).toBe("CREDENTIAL_KIND_APP");
  expect(whoAmI.json.scopes).toEqual(["identity:read"]);

  // The person finds the application among those with access and withdraws it.
  await page.goto("/developers/authorized");
  await expect(page.getByText("おでかけログ")).toBeVisible();
  await page.getByRole("button", { name: "連携を解除" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "連携を解除" }).click();
  await expect(page.getByText("連携しているアプリはないよ")).toBeVisible();
  expect((await callWithToken(request, `${TOKENS}/GetCurrentToken`, accessToken)).status).toBe(401);
});

test("the app form says what is wrong before sending, a native app's scheme only for a client on the device", async ({
  page,
  me: _me,
}) => {
  await page.goto("/developers/apps");
  await page.getByRole("button", { name: "登録する", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  const invalid = dialog.getByText("使えないリダイレクトURIがあるよ");

  // Nothing filled in: each rule speaks under its field.
  await dialog.getByRole("button", { name: "登録する" }).click();
  await expect(dialog.getByText("アプリ名は1〜60文字で入力してね")).toBeVisible();
  await expect(dialog.getByText("リダイレクトURIを1つ以上入力してね")).toBeVisible();
  await expect(dialog.getByText("できることを1つ以上えらんでね")).toBeVisible();

  // A server-side app may not use an app's own scheme; one on the device may.
  await dialog
    .getByRole("textbox", { name: "リダイレクトURI" })
    .fill("com.example.odekake:/callback");
  await expect(invalid).toBeVisible();
  await dialog.getByRole("combobox", { name: "アプリの種類" }).click();
  await page.getByRole("option", { name: /デバイスで動くアプリ/ }).click();
  await expect(invalid).toBeHidden();
});

test("the consent page never approves by itself and only leaves when a button is pressed", async ({
  page,
  request,
  me,
}) => {
  const app = await createApp(request, me);
  const { challenge } = pkce();
  await interceptCallback(page);
  const approvals = watchApprovals(page);

  // Parameters that try to skip the screen change nothing.
  await page.goto(
    authorizeUrl(app.id, challenge, {
      state: "s1",
      approve: "1",
      auto: "true",
      confirm: "yes",
      prompt: "none",
    }),
  );
  await expect(page.getByRole("button", { name: "許可する", exact: true })).toBeVisible(FIRST_LOAD);
  await page.waitForTimeout(1500);
  expect(approvals.count()).toBe(0);
  expect(new URL(page.url()).pathname).toBe("/oauth/authorize");

  // Refusing tells the application so, and nothing was approved.
  await page.getByRole("button", { name: "許可しない" }).click();
  await page.waitForURL(`${CALLBACK}**`);
  const denied = new URL(page.url());
  expect(denied.searchParams.get("error")).toBe("access_denied");
  expect(denied.searchParams.get("state")).toBe("s1");
  expect(denied.searchParams.get("code")).toBeNull();
  expect(approvals.count()).toBe(0);

  // Having agreed before does not skip the screen either: the person presses the button again.
  await page.goto(authorizeUrl(app.id, challenge, { state: "s2" }));
  await page.getByRole("button", { name: "許可する", exact: true }).click();
  await page.waitForURL(`${CALLBACK}**`);
  await page.goto(authorizeUrl(app.id, challenge, { state: "s3" }));
  await expect(page.getByText("前にも同じ内容を許可しているよ")).toBeVisible();
  await page.waitForTimeout(1000);
  expect(new URL(page.url()).pathname).toBe("/oauth/authorize");
  expect(approvals.count()).toBe(1);
});

test("a redirect address the app never registered is shown as an error, not followed", async ({
  page,
  request,
  me,
}) => {
  const app = await createApp(request, me);
  const { challenge } = pkce();
  let leftForElsewhere = false;
  await page.route("https://evil.example/**", (route) => {
    leftForElsewhere = true;
    return route.fulfill({ status: 200, body: "evil" });
  });

  await page.goto(
    authorizeUrl(app.id, challenge, { redirect_uri: "https://evil.example/steal", state: "x" }),
  );
  await expect(
    page.getByText("もどり先のアドレスが、アプリに登録されたものとちがうよ"),
  ).toBeVisible(FIRST_LOAD);
  await expect(page.getByRole("button", { name: "許可する", exact: true })).toHaveCount(0);
  expect(new URL(page.url()).pathname).toBe("/oauth/authorize");
  expect(leftForElsewhere).toBe(false);

  // An application that does not exist is an error on the page as well.
  await page.goto(authorizeUrl("00000000-0000-7000-8000-000000000000", challenge));
  await expect(page.getByText("このアプリは見つからないか、いまは使えないよ")).toBeVisible();
});

test("a visitor signs in first and comes back to the same consent request", async ({
  browser,
  request,
  baseURL,
}) => {
  const owner = await createAccount(request, "owner");
  const visitor = await createAccount(request, "visitor");
  const app = await createApp(request, owner);
  const { challenge } = pkce();

  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await interceptCallback(page);
  const approvals = watchApprovals(page);
  const state = "9e9";
  await page.goto(authorizeUrl(app.id, challenge, { state }));
  await expect(page.getByRole("heading", { name: "ログインして続ける" })).toBeVisible(FIRST_LOAD);
  await page.getByRole("link", { name: "ログイン", exact: true }).click();

  await page.getByLabel("メールアドレス または ハンドル").fill(visitor.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();

  // Back on the consent page, with the request intact; signing in approved nothing.
  await expect(page.getByRole("heading", { name: "アプリと連携する？" })).toBeVisible();
  await expect(page.getByText(app.name)).toBeVisible();
  await expect(page.getByText(`@${owner.handle}`, { exact: true })).toBeVisible();
  await expect(page.getByText(`@${visitor.handle} としてログイン中`)).toBeVisible();
  expect(approvals.count()).toBe(0);

  await page.getByRole("button", { name: "許可する", exact: true }).click();
  await page.waitForURL(`${CALLBACK}**`);
  expect(new URL(page.url()).searchParams.get("state")).toBe(state);
  await context.close();
});

test("the device flow: the code is typed, checked against the device, and approved", async ({
  page,
  request,
  me,
}) => {
  const app = await createApp(request, me, { deviceFlow: true });
  const started = await request.post("/api/oauth/device_authorization", {
    form: { client_id: app.id, scope: "identity:read" },
  });
  expect(started.ok(), await started.text()).toBeTruthy();
  const device = (await started.json()) as { device_code: string; user_code: string };
  const poll = () =>
    request.post("/api/oauth/token", {
      form: {
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        device_code: device.device_code,
        client_id: app.id,
      },
    });
  expect(((await (await poll()).json()) as { error: string }).error).toBe("authorization_pending");

  const approvals = watchApprovals(page);
  const response = await page.goto(`/oauth/device?user_code=${device.user_code}`);
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  // The code from the address only fills the field: nothing is looked up or approved yet.
  await expect(page.getByLabel("コード")).toHaveValue(device.user_code, FIRST_LOAD);
  await page.getByRole("button", { name: "確認する" }).click();

  await expect(page.getByText(app.name)).toBeVisible();
  await expect(
    page.getByText("だれかに送られてきたコードは、ぜったいに許可しないで！"),
  ).toBeVisible();
  await expect(page.getByText(await scopeWording(request, "identity:read"))).toBeVisible();
  expect(approvals.count()).toBe(0);
  await page.getByRole("button", { name: "許可する", exact: true }).click();
  await expect(page.getByText("連携できたよ！")).toBeVisible();

  // The waiting device gets its token, polling as RFC 8628 section 3.5 asks: every `interval`
  // seconds, five more after each `slow_down`.
  let accessToken = "";
  let intervalMs = 5_000;
  for (let attempt = 0; attempt < 6 && accessToken === ""; attempt++) {
    await page.waitForTimeout(intervalMs);
    const answer = (await (await poll()).json()) as { access_token?: string; error?: string };
    if (answer.error === "slow_down") intervalMs += 5_000;
    else if (answer.error) expect(answer.error).toBe("authorization_pending");
    accessToken = answer.access_token ?? "";
  }
  expect(accessToken).toBeTruthy();
  const whoAmI = await callWithToken(request, `${TOKENS}/GetCurrentToken`, accessToken);
  expect(whoAmI.json.kind).toBe("CREDENTIAL_KIND_APP");

  // A code nobody issued is refused.
  await page.goto("/oauth/device");
  await page.getByLabel("コード").fill("ZZZZ-ZZZZ");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("このコードは無効か、期限が切れているよ")).toBeVisible();
});

test("a bot gets an account and a token of its own, and can be switched off", async ({
  page,
  request,
  me,
}) => {
  const handle = `bot_${randomBytes(4).toString("hex")}`;
  await page.goto("/developers/bots");
  await page.getByRole("main").getByRole("button", { name: "つくる", exact: true }).first().click();
  await page.getByLabel("ハンドル").fill(handle);
  await page.getByLabel("なまえ").fill("おしらせBot");
  await page.getByRole("button", { name: "Botをつくる" }).click();

  await expect(page).toHaveURL(/\/developers\/bots\/[0-9a-f-]+$/);
  await expect(page.getByRole("link", { name: `@${handle}` })).toBeVisible();

  // A bot's token writes only what is the bot's own (identity, media, notify,
  // search, feed), never writes to people-facing domains, and never sees the wallet.
  await page.getByRole("button", { name: "トークンをつくる" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("なまえ").fill("本番");
  await expect(
    form
      .getByRole("radiogroup", { name: "identity", exact: true })
      .getByRole("radio", { name: "読む+書く", exact: true }),
  ).toBeVisible();
  await expect(
    form
      .getByRole("radiogroup", { name: "media", exact: true })
      .getByRole("radio", { name: "読む+書く", exact: true }),
  ).toBeVisible();
  // A bot writes where people write (shorts, notes, chat…), but never where it
  // would act on a place or a school, nor on money.
  for (const domain of ["shorts", "notes", "chat"]) {
    await expect(
      form
        .getByRole("radiogroup", { name: domain, exact: true })
        .getByRole("radio", { name: "読む+書く", exact: true }),
    ).toBeVisible();
  }
  for (const domain of ["geo", "school"]) {
    await expect(
      form
        .getByRole("radiogroup", { name: domain, exact: true })
        .getByRole("radio", { name: "読む+書く", exact: true }),
    ).toHaveCount(0);
  }
  await expect(form.getByRole("radiogroup", { name: "wallet", exact: true })).toHaveCount(0);
  await chooseScope(page, "notes", "読む");
  await form.getByRole("button", { name: "トークンをつくる" }).click();
  const secret = await takeSecret(page);
  expect(secret).toMatch(/^tkl_bot_/);
  expect(await browserStorage(page)).not.toContain(secret);

  const whoAmI = await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret);
  expect(whoAmI.json.kind).toBe("CREDENTIAL_KIND_BOT");
  expect((whoAmI.json.user as { handle: string }).handle).toBe(handle);

  // Switched off, its token is refused; switched on again, it works.
  await page.getByRole("switch").click();
  await expect(page.getByText("オフ", { exact: true })).toBeVisible();
  expect((await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret)).status).not.toBe(200);
  await page.getByRole("switch").click();
  await expect(page.getByText("オフ", { exact: true })).toBeHidden();
  expect((await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret)).status).toBe(200);

  // Deleting the bot takes its tokens with it.
  await page.getByRole("button", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page).toHaveURL(/\/developers\/bots$/);
  await expect(page.getByText("Botはまだいないよ")).toBeVisible();
  expect((await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret)).status).not.toBe(200);
  const { bots } = await rpc<{ bots?: unknown[] }>(request, `${BOTS}/ListBots`, {}, me);
  expect(bots ?? []).toHaveLength(0);
});

test("a bot offered to me is taken over, and offered on to someone else", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "owner");
  const handle = `gift_${randomBytes(4).toString("hex")}`;
  const { bot } = await rpc<{ bot: { user: { id: string } } }>(
    request,
    `${BOTS}/CreateBot`,
    { handle, displayName: "おさがりBot" },
    owner,
  );
  const { secret } = await rpc<{ secret: string }>(
    request,
    `${BOTS}/CreateBotToken`,
    { botId: bot.user.id, name: "前の持ち主", scopes: ["notes:read"] },
    owner,
  );
  await rpc(request, `${BOTS}/OfferBotTransfer`, { botId: bot.user.id, userId: me.userId }, owner);

  await page.goto("/developers/bots");
  const offer = page.getByTestId("bot-transfer");
  await expect(offer).toContainText("おさがりBot");
  await offer.getByRole("button", { name: "受け取る" }).click();
  // The offer's own row says it as well, until the bot's page is there.
  await expect(
    page.locator("[data-sonner-toast]").filter({ hasText: "Botを受け取ったよ！" }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/developers/bots/${bot.user.id}$`));
  await expect(page.getByRole("link", { name: `@${handle}` })).toBeVisible();
  // The previous owner's token does not come along.
  expect((await callWithToken(request, `${TOKENS}/GetCurrentToken`, secret)).status).not.toBe(200);
  await expect(
    page.getByText("トークンをつくると、Botとして APIを呼べるようになるよ。"),
  ).toBeVisible();

  // And on to someone else, who has to say yes first.
  await page.getByLabel("相手のハンドル").fill(`@${owner.handle}`);
  await page.getByRole("button", { name: "引き継ぎをお願いする" }).click();
  await expect(page.getByText("引き継ぎをお願いしたよ！ 相手の返事を待とう")).toBeVisible();
  await expect(page.getByTestId("bot-transfer-pending")).toBeVisible();
  const { incoming } = await rpc<{ incoming?: { id: string }[] }>(
    request,
    `${BOTS}/ListBotTransfers`,
    {},
    owner,
  );
  expect(incoming ?? []).toHaveLength(1);
  await page.getByTestId("bot-transfer-pending").getByRole("button", { name: "取り消す" }).click();
  await expect(page.getByLabel("相手のハンドル")).toBeVisible();
});

test("a webhook is added, a test delivery shows in the log with its payload, and replay sends it again", async ({
  page,
  me: _me,
}) => {
  await page.goto("/developers/webhooks");
  await page.getByRole("button", { name: "追加", exact: true }).first().click();
  // A name that does not resolve: the delivery fails, which the log must show just as well.
  await page.getByLabel("送り先のURL").fill("https://hooks.tokuly-e2e.example.com/in");
  await page.getByLabel("メモ").fill("本番サーバー");
  await page.getByRole("checkbox", { name: /friend\.added/ }).check();
  await page.getByRole("dialog").getByRole("button", { name: "追加する" }).click();
  const secret = await takeSecret(page);
  expect(secret).toMatch(/^whsec_/);
  expect(await browserStorage(page)).not.toContain(secret);

  await expect(page).toHaveURL(/\/developers\/webhooks\/[0-9a-f-]+$/);
  await expect(page.getByText("動作中")).toBeVisible();
  await expect(page.getByText("まだなにも送られていないよ")).toBeVisible();

  // A test delivery: the dialog shows what was sent and how the endpoint answered.
  await page.getByRole("button", { name: "テスト送信" }).click();
  const detail = page.getByRole("dialog");
  await expect(detail.getByRole("heading", { name: "配信の詳細" })).toBeVisible();
  await expect(detail.getByText('"type": "ping"')).toBeVisible();
  await expect(detail.getByText("試行(1回)")).toBeVisible();
  await expect(detail.getByText("失敗", { exact: true })).toBeVisible();

  // Replay sends the same event again as a new delivery.
  await detail.getByRole("button", { name: "もう一度送る" }).click();
  await expect(page.getByText("もう一度送ったよ！")).toBeVisible();
  await expect(detail.getByText("再送", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "閉じる", exact: true }).click();

  const log = page.getByRole("list", { name: "配信ログ" });
  await expect(log.getByRole("listitem")).toHaveCount(2);
  await expect(log.getByText("再送")).toHaveCount(1);
  // The log filters by outcome.
  await page.getByRole("radio", { name: "成功" }).click();
  await expect(page.getByText("まだなにも送られていないよ")).toBeVisible();
  await page.getByRole("radio", { name: "失敗" }).click();
  await expect(log.getByRole("listitem")).toHaveCount(2);

  // Pausing stops deliveries; a paused webhook cannot be replayed to.
  await page.getByRole("switch").click();
  await expect(page.getByText("一時停止", { exact: true })).toBeVisible();
});

test("what an application has sent on is seen where it was allowed, and ends when it is withdrawn", async ({
  page,
  request,
  me,
}) => {
  const scopes = ["dev:write", "social:read"];
  const shop = await shopApplication(request, await createAccount(request, "maker"), scopes);
  const token = await consentTo(request, shop, me, scopes);
  const hook = (eventTypes: string[]) =>
    callWithToken(request, `${WEBHOOKS}/CreateWebhook`, token, {
      url: "https://hooks.tokuly-e2e.example.com/in",
      eventTypes,
    });
  // Only what it may see itself.
  expect((await hook(["chat.message_received"])).reason).toBe("INSUFFICIENT_SCOPE");
  expect((await hook(["friend.added"])).status).toBe(200);

  await page.goto("/developers/authorized");
  const card = page.getByRole("listitem").filter({ hasText: "ねこのおみせ" }).first();
  await expect(card.getByText("hooks.tokuly-e2e.example.com")).toBeVisible();
  await card.getByText("送られること(1)").click();
  await expect(card.getByText("ともだちになった")).toBeVisible();
  // It is not among the person's own.
  await page.goto("/developers/webhooks");
  await expect(page.getByText("Webhookはまだないよ")).toBeVisible();

  await page.goto("/developers/authorized");
  await page.getByRole("button", { name: "連携を解除" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "連携を解除" }).click();
  await expect(page.getByText("連携しているアプリはないよ")).toBeVisible();
  // Allowed again, the application starts with none.
  const again = await consentTo(request, shop, me, scopes);
  const left = await callWithToken(request, `${WEBHOOKS}/ListWebhooks`, again);
  expect(left.json.webhooks ?? []).toEqual([]);
});

test("a webhook receives a signed delivery, the log shows it, and replay delivers it again @stand-in", async ({
  page,
  request,
  me,
}) => {
  // A tiny receiver inside the test. The API must be able to reach this machine's loopback
  // address for it, which only a development API allows.
  const received: { signature: string; id: string; timestamp: string; body: string }[] = [];
  const server: Server = createServer((incoming, outgoing) => {
    let body = "";
    incoming.on("data", (chunk) => {
      body += chunk;
    });
    incoming.on("end", () => {
      received.push({
        signature: String(incoming.headers["webhook-signature"] ?? ""),
        id: String(incoming.headers["webhook-id"] ?? ""),
        timestamp: String(incoming.headers["webhook-timestamp"] ?? ""),
        body,
      });
      outgoing.writeHead(200, { "content-type": "text/plain" }).end("thanks");
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  try {
    const webhook = await ownWebhook<{ webhook: { id: string }; secret: string }>(
      request,
      { url: `${outsideOrigin(`http://127.0.0.1:${port}`)}/hook`, eventTypes: ["friend.added"] },
      me,
    );

    await page.goto(`/developers/webhooks/${webhook.webhook.id}`);
    await page.getByRole("button", { name: "テスト送信" }).click();
    const detail = page.getByRole("dialog");
    await expect(detail.getByText("成功", { exact: true })).toBeVisible();
    await expect(detail.getByText("HTTP 200")).toBeVisible();
    await expect(detail.getByText("thanks")).toBeVisible();

    // Signed as Standard Webhooks says, written out here: base64(HMAC-SHA256(key, "<id>.<timestamp>.<body>")).
    expect(received).toHaveLength(1);
    const first = received[0];
    if (!first) throw new Error("no delivery arrived");
    expect(JSON.parse(first.body).type).toBe("ping");
    const expected = createHmac(
      "sha256",
      Buffer.from(webhook.secret.replace(/^whsec_/, ""), "base64"),
    )
      .update(`${first.id}.${first.timestamp}.${first.body}`)
      .digest("base64");
    expect(first.signature).toBe(`v1,${expected}`);

    await detail.getByRole("button", { name: "もう一度送る" }).click();
    await expect(page.getByText("もう一度送ったよ！")).toBeVisible();
    await expect.poll(() => received.length).toBe(2);
    expect(received[1]?.id, "the same message to who receives it").toBe(first.id);
  } finally {
    server.close();
  }
});

test("the API reference lists the API, links deep, and its try-it panel returns a real answer", async ({
  page,
  request,
  me,
}) => {
  const { secret } = await rpc<{ secret: string }>(
    request,
    `${TOKENS}/CreateToken`,
    { name: "reference", scopes: ["identity:read"] },
    me,
  );

  // A deep link opens a method with what it needs and how to call it.
  await page.goto("/docs/api/tokuly.notes.v1.NoteService/CreateNote");
  await expect(page.getByRole("heading", { name: "CreateNote", level: 1 })).toBeVisible();
  await expect(page.getByRole("main").getByText("notes:write").first()).toBeVisible();
  await expect(page.getByText(await scopeWording(request, "notes:write"))).toBeVisible();
  await expect(
    page.getByText("/tokuly.notes.v1.NoteService/CreateNote", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/curl http.*\/api\/tokuly\.notes\.v1\.NoteService\/CreateNote/),
  ).toBeVisible();

  // Search finds a method by name.
  await page.goto("/docs/api");
  const services = page.getByRole("navigation", { name: "サービス一覧" }).filter({ visible: true });
  await expect(services.getByText("NoteService", { exact: true })).toBeVisible();
  await services.getByRole("searchbox", { name: "メソッドをさがす" }).fill("GetCurrentToken");
  await services.getByRole("link", { name: /GetCurrentToken/ }).click();
  await expect(page).toHaveURL(/\/docs\/api\/tokuly\.dev\.v1\.TokenService\/GetCurrentToken$/);
  await expect(page.getByRole("heading", { name: "GetCurrentToken", level: 1 })).toBeVisible();
  await expect(page.getByText("どのトークンでもOK")).toBeVisible();

  // Try it: a real call with the token, answered by the real API.
  const panel = page.getByRole("region", { name: "ためす" });
  await panel.getByLabel("トークン").fill(secret);
  await panel.getByRole("button", { name: "送信" }).click();
  const answer = panel.getByRole("region", { name: "レスポンス" });
  await expect(answer.getByText("200")).toBeVisible();
  await expect(answer.getByText('"CREDENTIAL_KIND_PERSONAL_TOKEN"')).toBeVisible();
  await expect(answer.getByText(`"${me.handle}"`)).toBeVisible();
  // The pasted token stays in memory only.
  expect(await browserStorage(page)).not.toContain(secret);

  // Without a token the same call is refused, and the panel shows why.
  await panel.getByLabel("トークン").fill("");
  await panel.getByRole("button", { name: "送信" }).click();
  await expect(answer.getByText("401")).toBeVisible();
});

test("the settings lead to the developer pages", async ({ page, me: _me }) => {
  await page.goto("/settings/group/about");
  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: /デベロッパー/ })
      .last(),
  ).toHaveAttribute("href", "/developers");
  await page.goto("/developers");
  for (const [label, path] of [
    ["アクセストークン", "/developers/tokens"],
    ["OAuthアプリ", "/developers/apps"],
    ["Bot", "/developers/bots"],
    ["Webhook", "/developers/webhooks"],
    ["連携アプリ", "/developers/authorized"],
    ["APIリファレンス", "/docs/api"],
  ] as const) {
    await expect(page.getByRole("main").getByRole("link", { name: label })).toHaveAttribute(
      "href",
      path,
    );
  }
  await page.goto("/settings/group/connections");
  await expect(page.getByRole("link", { name: /^連携アプリ/ }).last()).toHaveAttribute(
    "href",
    "/developers/authorized",
  );
});

test("allow works only after the consent page has been in front for a moment, again after losing focus", async ({
  page,
  request,
  me,
}) => {
  // A hostile page asking for a double click must not get its second click onto "allow".
  const app = await createApp(request, me);
  const { challenge } = pkce();
  await page.clock.install();
  await page.goto(authorizeUrl(app.id, challenge, { state: "armed" }));
  const allow = page.getByRole("button", { name: "許可する", exact: true });
  await expect(allow).toBeVisible(FIRST_LOAD);
  await expect(allow).toBeDisabled();
  // Refusing is never held back.
  await expect(page.getByRole("button", { name: "許可しない" })).toBeEnabled();

  await page.clock.runFor(700);
  await expect(allow).toBeEnabled();

  // Losing focus disarms it; coming back starts the wait again.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(allow).toBeDisabled();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.clock.runFor(300);
  await expect(allow).toBeDisabled();
  await page.clock.runFor(400);
  await expect(allow).toBeEnabled();
});

test("no page of the app can be framed by another site", async ({ page, request, baseURL }) => {
  for (const path of ["/", "/login", "/developers/authorized", "/docs/api", "/oauth/authorize"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.headers()["x-frame-options"], path).toBe("DENY");
    expect(response.headers()["content-security-policy"], path).toContain("frame-ancestors 'none'");
  }

  // A page on another origin that puts the login page in a frame gets nothing.
  await page.route("http://framer.test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<iframe name="victim" src="${baseURL}/login"></iframe>`,
    }),
  );
  await page.goto("http://framer.test/");
  await page.waitForTimeout(1500);
  const victim = page.frame({ name: "victim" });
  const framedText = victim
    ? await victim.evaluate(() => document.body?.textContent ?? "").catch(() => "")
    : "";
  expect(framedText).not.toContain("ログイン");
  // WebKit names the frame it refused in the console, as the fixture has of every page.
  takePolicyViolations(/^http:\/\/framer\.test\/.*frame-ancestors/);
});

test("a host is confirmed with the answer to a challenge, for a webhook and for a whole app, and nothing moves @stand-in", async ({
  page,
  server: tokuly,
  request,
  me,
}) => {
  // Answers like an endpoint that knows nothing of challenges until it holds a secret.
  let secret = "";
  let status = 204;
  /** Whether the server has a budget per host (`TOKULY_DEV_WEBHOOK_HOST_RATE_PER_MINUTE`; none by default). */
  let limited = false;
  const server: Server = createServer((incoming, outgoing) => {
    incoming.resume();
    const challenge = String(incoming.headers["webhook-challenge"] ?? "");
    const headers: Record<string, string> = {};
    if (challenge && secret) {
      // As the endpoint verification of Standard Webhooks says, written out here.
      const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
      const derived = createHmac("sha256", key).update("wev-v1").digest();
      headers["webhook-challenge-response"] =
        `v1,${createHmac("sha256", derived).update(challenge).digest("base64")}`;
    }
    outgoing.writeHead(status, headers).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const url = `${outsideOrigin(`http://127.0.0.1:${port}`)}/hook`;

  /** Presses the check of `where` with an endpoint that fails in two ways, and then answers. */
  const confirm = async (
    where: Locator,
    below: Locator,
    itsSecret: string,
    { ofAnApp }: { ofAnApp: boolean },
  ) => {
    // Only where the server limits what goes to unproved hosts is there anything to say about one.
    await expect(where.getByText("未確認", { exact: true })).toBeVisible({ visible: limited });
    await expect(where.getByText("確認しなくても、Webhookはちゃんと届くよ。")).toBeVisible({
      visible: !limited,
    });
    await below.scrollIntoViewIfNeeded();
    // Seen from its section: to press a button under a toast, Playwright scrolls the page.
    const place = async () => {
      const [section, heading] = [await where.boundingBox(), await below.boundingBox()];
      return section && heading && { ...heading, y: heading.y - section.y };
    };
    const before = await place();
    const check = where.getByRole("button", { name: "確認する" });
    const dialog = page.getByRole("dialog");
    const again = dialog.getByRole("button", { name: "もう一度確認する" });
    await check.click();
    await expect(dialog.getByText("まだ確認できなかったよ")).toBeVisible();
    await expect(dialog.getByText(/ヘッダーがひとつだけ必要/)).toBeVisible();
    const example = dialog.getByText("endpointVerificationResponse");
    await expect(example).toBeVisible();
    // An app's host may be asked through somebody else's webhook: only there is the way out of that said.
    await expect(dialog.getByText(/自分でもアプリを許可して/)).toBeVisible({ visible: ofAnApp });
    await atRest(dialog);
    const shown = await example.boundingBox();
    status = 500;
    await again.click();
    await expect(dialog.getByText("HTTP 500")).toBeVisible();
    expect(await example.boundingBox(), "another failure moves nothing").toEqual(shown);
    status = 204;
    secret = itsSecret;
    await again.click();
    await expect(dialog.getByText("確認できたよ！")).toBeVisible();
    await expect(dialog.getByText(/小さな上限/)).toBeVisible({ visible: limited });
    await dialog.getByRole("button", { name: "閉じる" }).last().click();
    await expect(dialog).toBeHidden();
    await expect(where.getByText("確認ずみ", { exact: true })).toBeVisible();
    expect(await place(), "what is below stays where it was").toEqual(before);
    secret = "";
  };

  try {
    const made = await ownWebhook<{
      webhook: { id: string; unprovedHostsLimited?: boolean };
      secret: string;
    }>(request, { url, eventTypes: ["friend.added"] }, me);
    limited = made.webhook.unprovedHostsLimited ?? false;
    const section = (title: string) =>
      page.locator("section", { has: page.getByRole("heading", { name: title, exact: true }) });
    await page.goto(`/developers/webhooks/${made.webhook.id}`);
    await confirm(
      section("届け先の確認"),
      page.getByRole("heading", { name: "配信ログ", exact: true }),
      made.secret,
      { ofAnApp: false },
    );

    // The owner of an application, for everybody who allowed it.
    const shop = await shopApplication(request, me, ["dev:write", "social:read"]);
    const customer = await createAccount(request, "customer");
    const token = await consentTo(request, shop, customer, ["dev:write", "social:read"]);
    const theirs = await callWithToken(request, `${WEBHOOKS}/CreateWebhook`, token, {
      url,
      eventTypes: ["friend.added"],
    });
    await page.goto(`/developers/apps/${shop}`);
    await confirm(
      section("届け先の確認"),
      page.getByRole("heading", { name: "コインの支払い", exact: true }),
      String(theirs.json.secret),
      { ofAnApp: true },
    );
    // Servers for these tests refuse nothing for being too much: the answer of one that does stands in.
    await tokuly.route("**/ProveAppWebhookHost", (route) => {
      const refused = create(dev.ProveAppWebhookHostResponseSchema, {
        result: dev.WebhookChallengeResult.OVER_BUDGET,
        attempt: { overBudget: dev.WebhookBudget.PERSON },
        retryAt: { seconds: BigInt(Math.floor(Date.now() / 1000) + 1800) },
      });
      return route.fulfill({
        contentType: "application/proto",
        body: Buffer.from(toBinary(dev.ProveAppWebhookHostResponseSchema, refused)),
      });
    });
    await section("届け先の確認").getByRole("button", { name: "確認する" }).click();
    const refusal = page.getByRole("dialog");
    await expect(refusal.getByText(/1時間に3回まで.*\d:\d\d からまた確認できるよ/)).toBeVisible();
    await expect(refusal.getByRole("button", { name: "もう一度確認する" })).toBeHidden();
    await refusal.getByRole("button", { name: "閉じる" }).last().click();
    const now = await callWithToken(request, `${WEBHOOKS}/ListWebhooks`, token);
    expect(now.json.webhooks).toMatchObject([{ hostProvedAt: expect.any(String) }]);
  } finally {
    server.close();
  }
});
