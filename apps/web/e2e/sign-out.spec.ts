import type { APIRequestContext, BrowserContext, Page } from "@playwright/test";
import { type Server, withoutPongs } from "./server";
import {
  type Account,
  answerSignOut,
  createAccount,
  expect,
  OF_THE_WEB,
  PASSWORD,
  rpc,
  signInOnce,
  test,
} from "./support";

/**
 * Signing out ends the session on the server, not only on the screen: long after the access token
 * ran out, and later when the server cannot be reached.
 */
const AUTH = "tokuly.identity.v1.AuthService";
const ACCOUNT = "tokuly.identity.v1.AccountService";

const COOKIE = "tokuly_rt";
const refreshCookie = async (context: BrowserContext) =>
  (await context.cookies()).find((cookie) => cookie.name === COOKIE)?.value ?? "";

/** What the server answers whoever goes on with the browser's `cookie`. */
async function refreshStatus(page: Page, cookie: string): Promise<number> {
  const answer = await fetch(new URL(`/api/${AUTH}/RefreshToken`, page.url()), {
    method: "POST",
    headers: { ...OF_THE_WEB, cookie: `${COOKIE}=${cookie}` },
    body: "{}",
  });
  return answer.status;
}

/** The browser has been signed in as `me` for longer than an access token lasts, and got no other. */
async function signedInForLong(
  server: Server,
  context: BrowserContext,
  me: Account,
): Promise<string> {
  const { page } = server;
  await withoutPongs(page);
  await signInOnce(page, me);
  // Before the page has its session there is nobody to sign out: a quiet network does not say so, since
  // a slow machine is still reading the page's code then.
  const session = page.waitForResponse("**/RefreshToken");
  await page.goto("/settings/data");
  expect((await session).ok()).toBe(true);
  await expect(page.getByRole("button", { name: "このデバイスからログアウト" })).toBeVisible();
  await server.route("**/RefreshToken", (route) => route.abort());
  await page.clock.setSystemTime(Date.now() + 60 * 60_000);
  const cookie = await refreshCookie(context);
  expect(cookie).not.toBe("");
  return cookie;
}

const sessions = async (request: APIRequestContext, me: Account) =>
  (await rpc<{ sessions: unknown[] }>(request, `${ACCOUNT}/ListSessions`, {}, me)).sessions.length;

const securityLog = async (request: APIRequestContext, me: Account) =>
  (
    await rpc<{ events: { type: string }[] }>(request, `${ACCOUNT}/ListSecurityEvents`, {}, me)
  ).events.map((event) => event.type);

const answered = (page: Page) =>
  page.waitForResponse((response) => response.url().endsWith("/SignOut"));

test("signing out after the access token ran out ends the session on the server", async ({
  page,
  server,
  context,
  request,
}) => {
  const me = await createAccount(request, "long");
  const cookie = await signedInForLong(server, context, me);
  const before = await sessions(request, me);
  const told = answered(page);
  await page.getByRole("button", { name: "このデバイスからログアウト" }).click();
  await answerSignOut(page);
  expect((await told).ok()).toBe(true);
  await expect(page).toHaveURL(/\/$/);

  expect(await sessions(request, me)).toBe(before - 1);
  expect(await refreshStatus(page, cookie)).toBe(401);
  expect(await refreshCookie(context)).toBe("");
  // Left by its owner, not stolen.
  const log = await securityLog(request, me);
  expect(log).toContain("SIGN_OUT");
  expect(log).not.toContain("REFRESH_TOKEN_REUSE");
});

test("every device is signed out later when the server cannot be reached, which is said", async ({
  page,
  server,
  context,
  request,
}) => {
  const me = await createAccount(request, "away");
  const cookie = await signedInForLong(server, context, me);
  await server.route("**/SignOut", (route) => route.abort());
  await page.getByRole("button", { name: "すべてのデバイスからログアウト" }).click();
  await page
    .getByRole("dialog", { name: "すべてのデバイスからログアウトする？" })
    .getByRole("button", { name: "すべてログアウト" })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("サーバーにつながらなかったので")).toBeVisible();
  expect(await refreshCookie(context), "a page cannot delete it").toBe(cookie);
  expect(await sessions(request, me)).toBeGreaterThan(0);

  // Another tab, or the next visit: the account does not come back, and is ended everywhere.
  await server.unroute("**/SignOut");
  const told = answered(page);
  await page.goto("/settings");
  expect((await told).ok()).toBe(true);
  await expect(page).toHaveURL(/\/login\?redirect=/);
  expect(await refreshStatus(page, cookie)).toBe(401);
  await expect(rpc(request, `${ACCOUNT}/ListSessions`, {}, me)).rejects.toThrow(/SESSION_REVOKED/);
  const again = await rpc<{ accessToken: string }>(request, `${AUTH}/SignIn`, {
    identifier: me.handle,
    password: PASSWORD,
  });
  const log = await securityLog(request, { ...me, accessToken: again.accessToken });
  expect(log).toContain("SIGN_OUT");
  expect(log).not.toContain("REFRESH_TOKEN_REUSE");
});

test("a sign-in after such a sign-out ends the session before, and stays", async ({
  page,
  server,
  context,
  request,
}) => {
  const me = await createAccount(request, "before");
  const next = await createAccount(request, "next");
  const cookie = await signedInForLong(server, context, me);
  await server.route("**/SignOut", (route) => route.abort());
  await page.getByRole("button", { name: "このデバイスからログアウト" }).click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);

  await server.unroute("**/SignOut");
  await server.unroute("**/RefreshToken");
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByLabel("メールアドレス または ハンドル").fill(next.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await expect(page).toHaveURL(/\/map/);
  expect(await refreshStatus(page, cookie)).toBe(401);
  await page.goto("/settings");
  await expect(page.getByText(`@${next.handle}`).filter({ visible: true }).first()).toBeVisible();
});
