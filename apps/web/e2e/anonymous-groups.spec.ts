import type { Page } from "@playwright/test";
import { onWebSocket } from "./races";
import { expect as baseExpect, createAccount, rpc, signInAs, test } from "./support";

// Anonymous groups: made from "new chat", joined by a link with a few words to its owner, and talked
// in as personas on both sides, with nothing of an account in any answer the page got.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 50_000 });

const NOT_HIDDEN = "運営からは隠れないよ";

/** Everything a page got from the chat API and over the realtime connection, as it came. */
async function chatAnswers(page: Page): Promise<string[]> {
  await onWebSocket(page);
  const heard: string[] = [];
  page.on("response", async (response) => {
    if (!response.url().includes("/tokuly.chat.v1.")) return;
    heard.push((await response.body().catch(() => Buffer.of())).toString("utf8"));
  });
  page.on("websocket", (socket) => {
    socket.on("framereceived", ({ payload }) => void heard.push(payload.toString("utf8")));
  });
  return heard;
}

async function say(page: Page, text: string) {
  await page.getByLabel("メッセージを入力").fill(text);
  await page.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("message-list")).toContainText(text);
}

/** The name the viewer goes by, from the group's info. */
async function shownAs(page: Page): Promise<string> {
  const line = page.getByTestId("shown-as");
  await expect(line).toBeVisible();
  return /「(.+)」/.exec((await line.textContent()) ?? "")?.[1] ?? "";
}

test("an anonymous group is made, joined and talked in without either side seeing an account", async ({
  page,
  browser,
  request,
}, testInfo) => {
  // Names that no other text a page gets has in it, as "Welcome!" has "me".
  const maker = await createAccount(request, "Sakurako");
  await signInAs(page, maker);
  await page.goto("/chat");
  await page.getByRole("button", { name: "新しいチャット" }).first().click();
  await page.getByRole("button", { name: /匿名グループをつくる/ }).click();
  await expect(page.getByTestId("anonymous-notice")).toContainText(NOT_HIDDEN);
  await page.getByLabel("グループ名").fill("そうだん室");
  await page.getByRole("button", { name: "匿名グループをつくる" }).click();
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}/);
  const conversationId = /\/chat\/([0-9a-f-]{36})/.exec(page.url())![1]!;

  await page
    .getByRole("button", { name: /そうだん室/ })
    .first()
    .click();
  const owner = await shownAs(page);
  await page.getByRole("button", { name: "招待リンク" }).click();
  await page.getByRole("switch", { name: /参加を承認制にする/ }).click();
  await page.getByRole("button", { name: "リンクをつくる" }).click();
  const path = new URL((await page.getByTestId("invite-url").textContent()) ?? "").pathname;

  const guest = await createAccount(request, "Mizuhara");
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const theirs = await context.newPage();
  await signInAs(theirs, guest);
  const heard = await chatAnswers(theirs);
  await theirs.goto(path);
  await expect(theirs.getByTestId("anonymous-notice")).toContainText(NOT_HIDDEN);
  await theirs.getByLabel("オーナーと管理者へのひとこと").fill("1年のだれかです");
  await theirs.getByRole("button", { name: "参加をリクエスト" }).click();
  await expect(theirs.getByTestId("group-invite")).toContainText("リクエストを送ったよ");

  const answers = await chatAnswers(page);
  await page.goto(`/chat/${conversationId}`);
  await page
    .getByRole("button", { name: /そうだん室/ })
    .first()
    .click();
  await page.getByRole("button", { name: /参加リクエスト/ }).click();
  const waiting = page.getByTestId("join-requests");
  await expect(waiting).toContainText("1年のだれかです");
  await expect(waiting).not.toContainText(guest.displayName);
  await waiting.getByRole("button", { name: /の参加をOKする/ }).click();

  await theirs.reload();
  await theirs.getByRole("button", { name: "トークをひらく" }).click();
  await say(theirs, `@${owner} はじめて来たよ`);
  // A persona is nobody's page.
  await expect(theirs.locator('[data-testid="message"] a')).toHaveCount(0);

  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("message-list")).toContainText("はじめて来たよ");
  await say(page, "よく来たね");
  await expect(theirs.getByTestId("message-list")).toContainText("よく来たね");

  // What was read, not by whom; no call, and nobody to add.
  await expect(page.getByTestId("message-list")).toContainText("既読 1");
  await expect(theirs.getByRole("button", { name: "音声通話をかける" })).toHaveCount(0);
  await theirs
    .getByRole("button", { name: /そうだん室/ })
    .first()
    .click();
  await expect(theirs.getByTestId("member-list").getByTestId("member-row")).toHaveCount(2);
  await expect(theirs.getByTestId("member-list").getByRole("link")).toHaveCount(0);

  // What was heard has the talk in it, so what is missing from it means something.
  expect(heard.some((answer) => answer.includes("よく来たね"))).toBe(true);
  expect(answers.some((answer) => answer.includes("はじめて来たよ"))).toBe(true);
  for (const secret of [maker.userId, maker.handle, maker.displayName])
    expect(heard.some((answer) => answer.includes(secret))).toBe(false);
  for (const secret of [guest.userId, guest.handle, guest.displayName])
    expect(answers.some((answer) => answer.includes(secret))).toBe(false);
  await context.close();
});

test("a group where only managers post is read, without a field to write in or a list of members", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "Aoi");
  const chat = "tokuly.chat.v1";
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${chat}.ConversationService/CreateGroup`,
    { name: "おしらせ", anonymous: true },
    owner,
  );
  const conversationId = conversation.id;
  await rpc(
    request,
    `${chat}.ConversationService/UpdateGroup`,
    { conversationId, onlyManagersPost: true, membersHidden: true },
    owner,
  );
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    `${chat}.GroupInviteService/CreateGroupInvite`,
    { conversationId },
    owner,
  );
  await rpc(request, `${chat}.GroupInviteService/JoinGroupByInvite`, { code: invite.code }, me);
  await rpc(
    request,
    `${chat}.MessageService/SendMessage`,
    { conversationId, text: "あしたは休みだよ", clientId: crypto.randomUUID() },
    owner,
  );
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("message-list")).toContainText("あしたは休みだよ");
  await expect(page.getByText("送れるのは、オーナーと管理者だけだよ")).toBeVisible();
  await page
    .getByRole("button", { name: /おしらせ/ })
    .first()
    .click();
  await expect(page.getByTestId("members-hidden")).toBeVisible();
});
