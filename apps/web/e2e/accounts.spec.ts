import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import { identity } from "@tokuly/api";
import { answerSignOut, expect as baseExpect, createAccount, PASSWORD, test } from "./support";

// Switching reloads the app as the other account; give it room on a busy machine.
test.describe.configure({ timeout: 120_000 });
const expect = baseExpect.configure({ timeout: 25_000 });

test("a second account is added beside the first and the two switch back and forth", async ({
  page,
  me,
  request,
}) => {
  const second = await createAccount(request, "ura");
  await page.goto("/settings/accounts");
  await expect(page.getByTestId("device-account")).toHaveCount(1);

  // Add the second one: a full sign-in to it, the first stays.
  await page.getByRole("link", { name: "アカウントを追加" }).click();
  await expect(page.getByRole("heading", { name: "アカウントを追加" })).toBeVisible();
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");

  await page.goto("/settings/accounts");
  const rows = page.getByTestId("device-account");
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: "使用中" })).toContainText(`@${second.handle}`);

  // Back to the first, without a password.
  await rows
    .filter({ hasText: `@${me.handle}` })
    .getByRole("button", { name: "切り替え" })
    .click();
  await page.waitForURL("**/map");
  await page.goto("/settings/accounts");
  await expect(page.getByTestId("device-account").filter({ hasText: "使用中" })).toContainText(
    `@${me.handle}`,
  );

  // Signing the second out of this device leaves the first signed in.
  await page
    .getByTestId("device-account")
    .filter({ hasText: `@${second.handle}` })
    .getByRole("button", { name: /このデバイスからログアウト/ })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "ログアウト", exact: true }).click();
  await expect(page.getByTestId("device-account")).toHaveCount(1);
  await expect(page.getByTestId("device-account")).toContainText(`@${me.handle}`);
});

test("signing out of one account offers the others on the sign-in screen", async ({
  page,
  me,
  request,
}) => {
  const second = await createAccount(request, "creator");
  // The login page is server-rendered: let it become interactive before typing.
  await page.goto("/login?add=true", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "アカウントを追加" })).toBeVisible();
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");

  // Sign the active (second) account out from the settings.
  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  // Leaving before the server has heard of the sign-out would call the request off.
  await page.waitForURL(/\/(login)?(\?.*)?$/);
  await page.goto("/login", { waitUntil: "networkidle" });
  const offered = page.getByRole("region", { name: "このデバイスのアカウントで続ける" });
  await expect(offered).toContainText(`@${me.handle}`);
  await expect(offered).not.toContainText(`@${second.handle}`);
  await offered.getByRole("button", { name: new RegExp(me.handle) }).click();
  await page.waitForURL("**/map");
  await page.goto("/settings/accounts");
  await expect(page.getByTestId("device-account").filter({ hasText: "使用中" })).toContainText(
    `@${me.handle}`,
  );
});

test("a switch in one tab reloads the other tab as the new account", async ({
  page,
  me,
  context,
  request,
}) => {
  const second = await createAccount(request, "tab");
  await page.goto("/login?add=true", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "アカウントを追加" })).toBeVisible();
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");

  // A second tab of the same browser, on the accounts screen as the second account.
  const other = await context.newPage();
  await other.goto("/settings/accounts");
  const active = other.getByTestId("device-account").filter({ hasText: "使用中" });
  await expect(active).toContainText(`@${second.handle}`);

  // The first tab switches back to the main account.
  await page.goto("/settings/accounts");
  await page
    .getByTestId("device-account")
    .filter({ hasText: `@${me.handle}` })
    .getByRole("button", { name: "切り替え" })
    .click();
  await page.waitForURL("**/map");

  // The other tab starts over as the main account instead of acting as the old one.
  await expect(active).toContainText(`@${me.handle}`);
});

test.describe("without the service worker", () => {
  // It takes the page over some time after the start, and what the page asks of it in that moment passes by the
  // test's route: the browser would hear the answer that is to be lost.
  test.use({ serviceWorkers: "block" });

  test("a switch whose answer is lost leaves both accounts on the browser, the one before in use", async ({
    page,
    me,
    context,
    request,
  }) => {
    const second = await createAccount(request, "lost");
    await page.goto("/login?add=true", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "アカウントを追加" })).toBeVisible();
    await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
    await page.getByLabel("パスワード").fill(PASSWORD);
    await page.getByRole("button", { name: "ログイン", exact: true }).click();
    await page.waitForURL("**/map");

    // The server switches; the browser hears neither the answer nor its cookies.
    await page.goto("/settings/accounts");
    const rows = page.getByTestId("device-account");
    await expect(rows).toHaveCount(2);
    let lost = 0;
    await page.route("**/*.AuthService/SwitchAccount", async (route) => {
      const before = await context.cookies();
      const answer = await route.fetch();
      expect(answer.status()).toBe(200);
      await context.clearCookies();
      await context.addCookies(before);
      lost += 1;
      await route.abort("connectionreset");
    });
    await rows
      .filter({ hasText: `@${me.handle}` })
      .getByRole("button", { name: "切り替え" })
      .click();
    await expect.poll(() => lost).toBe(1);
    await page.unroute("**/*.AuthService/SwitchAccount");

    // The next refresh finds the account parked, and takes it back.
    const back = page.waitForResponse("**/*.AuthService/SwitchAccount");
    await page.reload();
    expect((await back).status()).toBe(200);
    await expect(rows).toHaveCount(2);
    await expect(rows.filter({ hasText: "使用中" })).toContainText(`@${second.handle}`);
    await expect(rows.filter({ hasText: `@${me.handle}` })).toBeVisible();
  });
});

test("signing every account out of a shared computer leaves none on it", async ({
  page,
  me,
  request,
}) => {
  const second = await createAccount(request, "shared");
  await page.goto("/login?add=true", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "アカウントを追加" })).toBeVisible();
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");

  await page.goto("/settings/data");
  await expect(page.getByText(/共用パソコン/)).toBeVisible();
  await page
    .getByRole("button", { name: "このブラウザのすべてのアカウントからログアウト" })
    .click();
  await answerSignOut(page);
  await page.waitForURL((url) => url.pathname === "/");
  await page.goto("/login", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "おかえりなさい！" })).toBeVisible();
  await expect(page.getByRole("region", { name: "このデバイスのアカウントで続ける" })).toHaveCount(
    0,
  );
  expect(me.handle).toBeTruthy();
});

/** The server's refusal of a connection that another account began. */
const beganElsewhere = {
  status: 403,
  contentType: "application/json",
  headers: { "x-tokuly-error": "CONNECTION_OF_ANOTHER_ACCOUNT" },
  body: JSON.stringify({ code: "permission_denied", message: "" }),
};
const proto = (body: Uint8Array) => ({
  contentType: "application/proto",
  body: Buffer.from(body),
});

test("a connection begun with another account waits for it: the callback offers to switch", async ({
  page,
  me,
  request,
}) => {
  const second = await createAccount(request, "other");
  await page.goto("/settings/accounts");
  // Another account is added, and is the one in use when the provider sends the person back.
  await page.getByRole("link", { name: "アカウントを追加" }).click();
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await expect(page).toHaveURL(/\/map$/);

  // No provider is set up here: its part of the server's answers stands in.
  let switched = false;
  let finished = 0;
  await page.route("**/FinishConnection", (route) => {
    if (!switched) return route.fulfill(beganElsewhere);
    finished++;
    const done = create(identity.FinishConnectionResponseSchema, {
      connection: { provider: "spotify", accountName: "mio" },
    });
    return route.fulfill(proto(toBinary(identity.FinishConnectionResponseSchema, done)));
  });
  await page.route("**/ListDeviceAccounts", async (route) => {
    const list = fromBinary(
      identity.ListDeviceAccountsResponseSchema,
      await (await route.fetch()).body(),
    );
    for (const account of list.accounts)
      account.beganConnection = account.user?.handle === me.handle;
    return route.fulfill(proto(toBinary(identity.ListDeviceAccountsResponseSchema, list)));
  });
  await page.goto("/settings/connections/callback/spotify?code=c1&state=s1");
  await expect(page.getByText("べつのアカウントで始めた連携だよ")).toBeVisible();
  await expect(page.getByText(`@${me.handle}で始めた連携だよ`)).toBeVisible();

  switched = true;
  await page.getByRole("button", { name: `@${me.handle}に切り替える` }).click();
  await page.waitForURL("**/settings/connections");
  expect(finished).toBe(1);
  await page.goto("/settings/accounts");
  await expect(page.getByTestId("device-account").filter({ hasText: "使用中" })).toContainText(
    `@${me.handle}`,
  );
});

test("a connection begun with an account that is not on this browser asks to sign in to it", async ({
  page,
  me: _me,
}) => {
  await page.route("**/FinishConnection", (route) => route.fulfill(beganElsewhere));
  await page.goto("/settings/connections/callback/spotify?code=c2&state=s2");
  await page.getByRole("link", { name: "ログインする" }).click();
  await expect(page).toHaveURL(/\/login\?add=true&redirect=.*callback/);
});
