import { tagsOf } from "./page-tags";
import {
  expect as baseExpect,
  befriend,
  createAccount,
  mailedLink,
  needsMailpit,
  needsStandIn,
  PASSWORD,
  rpc,
  signInAs,
  test,
} from "./support";

// Tokuly under a name in another alphabet (`とくりー.ゆき.com`): what a person types and reads is that
// name, what travels is its `xn--` form, and both are this server. Run against a stack opened as
// `とくりー.ゆき.localhost` (docs/develop/testing.md, "Under a Japanese name").

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const { host = "", port = "" } = process.env.TOKULY_WEB_URL
  ? {
      host: new URL(process.env.TOKULY_WEB_URL).hostname,
      port: new URL(process.env.TOKULY_WEB_URL).port,
    }
  : {};
const WIRE = `http://${host}:${port}`;
const NAME = "とくりー.ゆき.localhost";
const TYPED = `http://${NAME}:${port}`;

test.beforeEach(() =>
  needsStandIn(host === new URL(`http://${NAME}`).hostname, `TOKULY_DEV_HOST=${NAME}`),
);

const NOTES = "tokuly.notes.v1.NoteService";

test("a page's card and its oEmbed answer are had by either spelling of the name @stand-in", async ({
  request,
  me,
}) => {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: "日本語の名前のサーバーから", visibility: "VISIBILITY_PUBLIC" },
    me,
  );
  const path = `/notes/${note.id}`;
  const tags = await tagsOf(request, path);
  expect(tags["og:title"]).toContain("日本語の名前のサーバーから");
  expect(new URL(tags["og:url"] ?? "").origin).toBe(WIRE);
  for (const origin of [WIRE, TYPED, `http://${host}.:${port}`]) {
    const answer = await request.get(`/oembed?url=${encodeURIComponent(origin + path)}`);
    expect(answer.status(), origin).toBe(200);
    expect(((await answer.json()) as { provider_url: string }).provider_url).toContain(WIRE);
  }
  const elsewhere = encodeURIComponent(`http://ゆき.localhost:${port}${path}`);
  expect((await request.get(`/oembed?url=${elsewhere}`)).status()).toBe(404);
});

test("a link typed with the name, or pasted in its wire form, is this server's in a chat @stand-in", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "namefriend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  const composer = page.getByRole("textbox", { name: "メッセージを入力" });
  for (const origin of [TYPED, WIRE]) {
    await composer.fill(`見て${origin}/u/${friend.handle}ね`);
    await page.getByRole("button", { name: "送信", exact: true }).click();
  }
  const cards = page.locator('[data-testid="link-card"][data-status="available"]');
  await expect(cards).toHaveCount(2);
  const links = page.getByRole("link", { name: `${TYPED}/u/${friend.handle}`, exact: true });
  await expect(links).toHaveCount(2);
  await expect(page.getByText("xn--")).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("chat.png") });
  await cards.first().click();
  await expect(page).toHaveURL(`${WIRE}/u/${friend.handle}`);
});

test("someone follows an invitation, signs up and opens the mail's link @stand-in", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  await needsMailpit(request);
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [friend.userId] },
    me,
  );
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
    { conversationId: conversation.id },
    me,
  );
  const visitor = await (
    await browser.newContext({ locale: "ja-JP", viewport: testInfo.project.use.viewport })
  ).newPage();
  await visitor.goto(`${TYPED}/join/group/${invite.code}`);
  await visitor.getByRole("link", { name: "アカウントをつくって参加" }).click();
  const handle = `name_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;
  // The mailbox is under a Japanese name too: mail goes to its wire form.
  const typedEmail = `${handle}@メール.ゆき.example`;
  const email = `${handle}@${new URL("http://メール.ゆき.example").hostname}`;
  await visitor.getByLabel("なまえ").fill("Mio");
  await visitor.getByLabel("ハンドル").fill(handle);
  await expect(visitor.getByText("このハンドルは使えるよ！")).toBeVisible();
  await visitor.getByLabel("メールアドレス").fill(typedEmail);
  await visitor.getByLabel("パスワード").fill(PASSWORD);
  await visitor.getByLabel("誕生日").fill("2000-04-02");
  await visitor.getByRole("checkbox").check();
  await visitor.locator('form button[type="submit"]').click();
  await visitor.getByRole("button", { name: "参加する！" }).click();
  await expect(visitor).toHaveURL(`${WIRE}/chat/${conversation.id}`);

  const link = await mailedLink(request, email);
  expect(new URL(link).origin).toBe(WIRE);
  await visitor.goto(link);
  await visitor.getByRole("button", { name: "メールアドレスを確認する" }).click();
  await expect(visitor.getByText("メールアドレスを確認したよ")).toBeVisible();
  await visitor.context().close();
  // Signed in again with the address as it is written.
  const back = await (
    await browser.newContext({ locale: "ja-JP", viewport: testInfo.project.use.viewport })
  ).newPage();
  await back.goto(`${TYPED}/login`, { waitUntil: "networkidle" });
  await back.getByLabel("メールアドレス または ハンドル").fill(typedEmail);
  await back.getByLabel("パスワード").fill(PASSWORD);
  await back.getByRole("button", { name: "ログイン", exact: true }).click();
  await expect(back).not.toHaveURL(/login/);
  await back.context().close();
  // The one who invited sees them in the conversation, live.
  await signInAs(page, me);
  await page.goto(`/chat/${conversation.id}`);
  await expect(page.getByTestId("message-list")).toContainText("招待リンクで参加したよ");
});

test("a person reads the server's name as it is written, and an account elsewhere too @stand-in", async ({
  page,
  me,
}) => {
  await page.goto("/friends?tab=invite");
  await expect(page.getByText(`${TYPED}/`).first()).toBeVisible();
  await expect(page.getByText("xn--")).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("invite.png") });
  await page.goto("/settings/profile");
  await expect(page.getByText(`${TYPED}/u/${me.handle}`)).toBeVisible();
  // An account elsewhere, typed in Japanese, is asked for by its `xn--` name.
  await page.goto(`/search?q=${encodeURIComponent("@yuki@ゆき.example")}`);
  const elsewhere = page.getByTestId("remote-address-link");
  await expect(elsewhere).toContainText("@yuki@ゆき.example");
  await expect(elsewhere).toHaveAttribute("href", /xn--w8j2f\.example/);
});
