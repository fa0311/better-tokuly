import type { APIRequestContext, Page } from "@playwright/test";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  PASSWORD,
  rpc,
  signInAs,
  test,
} from "./support";

// Invites to a group chat: making a link in the group's settings, joining by it from outside
// (also through sign-up), the approval of joiners, and ending a link.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

async function groupOf(request: APIRequestContext, owner: Account): Promise<string> {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, owner, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "放課後メンバー", memberIds: [friend.userId] },
    owner,
  );
  return conversation.id;
}

const inviteOf = async (request: APIRequestContext, owner: Account, conversationId: string) =>
  (
    await rpc<{ invite: { id: string; code: string } }>(
      request,
      "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
      { conversationId },
      owner,
    )
  ).invite;

/** Fills in the sign-up form the page shows. */
async function signUp(page: Page, name: string) {
  const handle = `${name.toLowerCase()}_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;
  await page.getByLabel("なまえ").fill(name);
  await page.getByLabel("ハンドル").fill(handle);
  await expect(page.getByText("このハンドルは使えるよ！")).toBeVisible();
  await page.getByLabel("メールアドレス").fill(`${handle}@e2e.tokuly.test`);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByLabel("誕生日").fill("2000-04-02");
  await page.getByRole("checkbox").check();
  await page.locator('form button[type="submit"]').click();
}

/** Opens the group's info beside (or over) the conversation. */
async function openInfo(page: Page, conversationId: string) {
  await page.goto(`/chat/${conversationId}`);
  await expect(page.locator('[data-testid="message-list"][data-ready]')).toBeVisible();
  await page.getByRole("button", { name: "放課後メンバーのトーク情報" }).click();
  await expect(page.getByTestId("group-door")).toBeVisible();
}

test("a link made in the group's settings lets someone without an account in through sign-up, and stops once ended", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const conversationId = await groupOf(request, me);
  await openInfo(page, conversationId);
  await page.getByRole("button", { name: "招待リンク" }).click();
  await page.getByRole("button", { name: "リンクをつくる" }).click();
  const link = page.getByTestId("invite-url");
  await expect(link).toContainText("/join/group/");
  const path = new URL((await link.textContent()) ?? "").pathname;
  await expect(page.getByRole("img", { name: "招待のQRコード" })).toBeVisible();

  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const visitor = await context.newPage();
  await visitor.goto(path);
  const card = visitor.getByTestId("invitation");
  await expect(card.getByRole("heading", { name: "放課後メンバー" })).toBeVisible();
  await expect(card).toContainText("メンバー 2人");
  // Who is in it is not a stranger's to see.
  await expect(card).not.toContainText("Aoi");
  await visitor.getByRole("link", { name: "アカウントをつくって参加" }).click();
  await signUp(visitor, "Mio");
  await visitor.getByRole("button", { name: "参加する！" }).click();
  await expect(visitor).toHaveURL(new RegExp(`/chat/${conversationId}`));
  // A new account's first run comes first, and leaves them in the conversation.
  await visitor.getByRole("button", { name: "あとでぜんぶ設定する" }).click();
  await expect(visitor.getByTestId("message-list")).toContainText("招待リンクで参加したよ");

  // The owner sees who came by the link, then ends it.
  await page.reload();
  await openInfo(page, conversationId);
  await page.getByRole("button", { name: "招待リンク" }).click();
  await page
    .getByTestId("invite-links")
    .getByRole("button", { name: /1人が使用/ })
    .click();
  await expect(page.getByTestId("invite-joined")).toContainText("Mio");
  await page.getByRole("button", { name: "リンクを無効にする" }).click();
  await page.getByRole("button", { name: "無効にする", exact: true }).click();
  await expect(page.getByText("リンクを無効にしたよ")).toBeVisible();
  await expect(page.getByTestId("invite-links")).toContainText("もう使えないよ");

  const late = await createAccount(request, "Ren");
  await signInAs(visitor, late);
  await visitor.goto(path);
  await expect(visitor.getByText("この招待は使えないみたい")).toBeVisible();
  await context.close();
});

test("where joiners are approved, asking waits for a manager; someone removed cannot come back by the link", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const conversationId = await groupOf(request, me);
  const { code } = await inviteOf(request, me, conversationId);
  await openInfo(page, conversationId);
  await page.getByRole("button", { name: "招待リンク" }).click();
  await page.getByRole("switch", { name: /参加を承認制にする/ }).click();
  await expect(page.getByRole("switch", { name: /参加を承認制にする/ })).toBeChecked();

  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const visitor = await context.newPage();
  const mio = await createAccount(request, "Mio");
  await signInAs(visitor, mio);
  await visitor.goto(`/join/group/${code}`);
  await visitor.getByRole("button", { name: "参加をリクエスト" }).click();
  await expect(visitor.getByTestId("invitation")).toContainText("OKされるまで待っててね");

  await page.reload();
  await openInfo(page, conversationId);
  await page.getByRole("button", { name: "参加リクエスト" }).click();
  await page.getByRole("button", { name: "Mioの参加をOKする" }).click();
  await expect(page.getByText("Mioが参加したよ！")).toBeVisible();
  await expect(page.getByTestId("join-requests").getByTestId("decided")).toHaveText("OKした");
  await visitor.reload();
  await expect(visitor.getByRole("button", { name: "トークをひらく" })).toBeVisible();

  await rpc(request, `${CONVERSATIONS}/RemoveMember`, { conversationId, userId: mio.userId }, me);
  await visitor.reload();
  await expect(visitor.getByText("このグループから外されているよ")).toBeVisible();

  // Until a manager takes the removal back.
  await page.reload();
  await openInfo(page, conversationId);
  await page.getByRole("button", { name: "退出させた人" }).click();
  await page.getByRole("button", { name: "リンクで入れるようにする" }).click();
  await expect(page.getByTestId("removed-members").getByTestId("decided")).toHaveText(
    "入れるようにした",
  );
  await visitor.reload();
  await expect(visitor.getByRole("button", { name: "参加をリクエスト" })).toBeVisible();
  await context.close();
});
