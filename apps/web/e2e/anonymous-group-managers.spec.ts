import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, expect as baseExpect, createAccount, rpc, signInAs, test } from "./support";

// What the managers of an anonymous group have: posting as the group, its settings, silencing a
// member. And what a member sees of it: neither who posted, nor who silenced them.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 60_000 });

const SERVICE = "tokuly.chat.v1.ConversationService";

/** A group of `owner`'s that `member` has joined. */
async function groupOf(request: APIRequestContext, owner: Account, member: Account) {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${SERVICE}/CreateGroup`,
    { name: "そうだん室", anonymous: true },
    owner,
  );
  const conversationId = conversation.id;
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
    { conversationId },
    owner,
  );
  const joined = await rpc<{ conversation: { viewer: { shownAs: { displayName: string } } } }>(
    request,
    "tokuly.chat.v1.GroupInviteService/JoinGroupByInvite",
    { code: invite.code },
    member,
  );
  return { conversationId, persona: joined.conversation.viewer.shownAs.displayName };
}

const openInfo = (page: Page) =>
  page
    .getByRole("button", { name: /そうだん室/ })
    .first()
    .click();

async function say(page: Page, text: string) {
  await page.getByLabel("メッセージを入力").fill(text);
  await page.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("message-list")).toContainText(text);
}

test("the owner posts as the group, and silences a member who is told only that", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const member = await createAccount(request, "Mio");
  const { conversationId, persona } = await groupOf(request, me, member);
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const theirs = await context.newPage();
  await signInAs(theirs, member);
  await theirs.goto(`/chat/${conversationId}`);

  await page.goto(`/chat/${conversationId}`);
  await page.getByTestId("post-as").click();
  await page.getByText("そうだん室として送る").click();
  await say(page, "あしたは休みだよ");
  await expect(page.getByTestId("posted-as-group")).toBeVisible();
  const heard = theirs.getByTestId("message").filter({ hasText: "あしたは休みだよ" });
  await expect(heard).toContainText("そうだん室");
  await expect(heard.getByRole("link")).toHaveCount(0);

  await openInfo(page);
  await page.getByRole("button", { name: new RegExp(`${persona}`) }).click();
  await page.getByText("メッセージを止める", { exact: true }).click();
  await page.getByText("1時間", { exact: true }).click();
  await expect(page.getByTestId("member-row").filter({ hasText: persona })).toContainText("停止中");
  await expect(
    theirs.getByText(/止められているから、.*まではメッセージを送れないよ/),
  ).toBeVisible();

  await page.getByRole("button", { name: new RegExp(`${persona}`) }).click();
  await page.getByText("また送れるようにする", { exact: true }).click();
  await say(theirs, "ただいま");
  await context.close();
});

test("slow mode holds a member's next message in the field", async ({ page, request, me }) => {
  const owner = await createAccount(request, "Aoi");
  const { conversationId } = await groupOf(request, owner, me);
  await rpc(request, `${SERVICE}/UpdateGroup`, { conversationId, slowModeSeconds: 10 }, owner);
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("slow-mode")).toContainText("10秒");
  await say(page, "ひとつめ");
  await expect(page.getByTestId("slow-mode-wait")).toHaveAccessibleName(/^あと0:\d\dで送れるよ$/);
  await page.getByLabel("メッセージを入力").fill("ふたつめ");
  await page.getByLabel("メッセージを入力").press("Enter");
  await expect(page.getByTestId("message-list")).not.toContainText("ふたつめ");
  await page.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("message-list")).toContainText("ふたつめ");
});

test("the group's settings and one's own persona are changed from its info", async ({
  page,
  request,
  me,
}) => {
  const member = await createAccount(request, "Mio");
  const { conversationId, persona } = await groupOf(request, me, member);
  await page.goto(`/chat/${conversationId}`);
  await openInfo(page);
  const only = page.getByRole("switch", { name: /送れるのはオーナーと管理者だけ/ });
  await only.click();
  await expect(only).toBeChecked();
  const hide = page.getByRole("switch", { name: /メンバーの一覧をかくす/ });
  await hide.click();
  await expect(hide).toBeChecked();

  await page.getByTestId("shown-as").click();
  const dialog = page.getByRole("dialog", { name: "ここでの名前を変える" });
  await dialog.getByLabel("名前", { exact: true }).fill(persona);
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(dialog).toContainText("もう使われてるよ");
  await dialog.getByLabel("名前", { exact: true }).fill("ねむいクマ");
  await dialog.getByRole("radio", { name: "色 12" }).click();
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(page.getByTestId("shown-as")).toContainText("ねむいクマ");
});
