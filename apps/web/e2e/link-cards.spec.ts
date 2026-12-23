import type { APIRequestContext, Page } from "@playwright/test";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  rpc,
  signInAs,
  test,
} from "./support";

// Links to this app's own things draw a card of the thing, as the one who looks may see it
// (`docs/domains/engagement.md`, "Links to things").

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const NOTES = "tokuly.notes.v1.NoteService";

async function post(
  request: APIRequestContext,
  as: Account,
  text: string,
  visibility: string,
): Promise<string> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, as);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, as);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility },
    as,
  );
  return note.id;
}

async function openConversation(page: Page, conversationId: string): Promise<void> {
  await page.goto(`/chat/${conversationId}`);
  await expect(
    page.locator('[data-testid="message-list"][data-ready], [data-testid="empty-conversation"]'),
  ).toBeVisible();
}

test("a link to a note in chat is its card for who may see it, and says nothing to who may not", async ({
  page,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const [alice, bob] = await Promise.all([
    createAccount(request, "linkalice"),
    createAccount(request, "linkbob"),
  ]);
  await befriend(request, alice, bob);
  const open = await post(request, alice, "みんなに見えるノートだよ！", "VISIBILITY_PUBLIC");
  const secret = await post(request, alice, "じぶんだけのメモ", "VISIBILITY_PRIVATE");
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  for (const text of [`これ見て ${origin}/notes/${open}`, `こっちは？ ${origin}/notes/${secret}`]) {
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, text, clientId: crypto.randomUUID() },
      alice,
    );
  }

  // The friend: the public note with its author, the private one as something they cannot see.
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const shown = page.locator('[data-testid="link-card"][data-status="available"]');
  await expect(shown).toHaveCount(1);
  await expect(shown).toHaveAttribute("data-kind", "note");
  await expect(shown).toContainText("みんなに見えるノートだよ！");
  await expect(shown).toContainText("linkalice");
  const hidden = page.locator('[data-testid="link-card"][data-status="unavailable"]');
  await expect(hidden).toHaveCount(1);
  await expect(hidden).toContainText("ここからは見られないよ");
  await expect(page.getByText("じぶんだけのメモ")).toHaveCount(0);

  // In the chat list the line names the thing, or says that it cannot be seen; never the address.
  await page.goto("/chat");
  const row = page.getByTestId("conversation-row").first();
  await expect(row).toContainText("こっちは？ 🫥 ここからは見られないよ");
  await expect(row).not.toContainText("/notes/");

  // A message that is nothing but the link is the card alone.
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `${origin}/notes/${open}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await expect(row).toContainText("📝 ノート: みんなに見えるノートだよ！");
  await openConversation(page, conversation.id);
  await expect(shown).toHaveCount(2);
  await expect(page.locator(`a[href$="/notes/${open}"]`)).toHaveCount(1);

  // A tap opens the note in the app.
  await shown.first().click();
  await expect(page).toHaveURL(new RegExp(`/notes/${open}$`));

  // The sender sees both.
  await signInAs(page, alice);
  await openConversation(page, conversation.id);
  await expect(page.locator('[data-testid="link-card"][data-status="available"]')).toHaveCount(3);
  await expect(page.getByTestId("link-card").nth(1)).toContainText("じぶんだけのメモ");
});

test("a notification says what the link in it names to its reader", async ({
  page,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const [alice, bob] = await Promise.all([
    createAccount(request, "noticealice"),
    createAccount(request, "noticebob"),
  ]);
  await befriend(request, alice, bob);
  const open = await post(request, alice, "みんなに見えるノートだよ！", "VISIBILITY_PUBLIC");
  const secret = await post(request, alice, "じぶんだけのメモ", "VISIBILITY_PRIVATE");
  for (const note of [open, secret])
    await post(request, alice, `@${bob.handle} これ ${origin}/notes/${note}`, "VISIBILITY_PUBLIC");

  await signInAs(page, bob);
  await page.goto("/notifications");
  const inbox = page.getByRole("main");
  await expect(inbox).toContainText("これ 📝 ノート: みんなに見えるノートだよ！");
  await expect(inbox).toContainText("これ 🫥 ここからは見られないよ");
  await expect(inbox).not.toContainText(origin);
  await expect(inbox).not.toContainText("じぶんだけのメモ");
});

test("the card of an audio room follows it from its announcement to its end, in one size", async ({
  page,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const [alice, bob] = await Promise.all([
    createAccount(request, "roomalice"),
    createAccount(request, "roombob"),
  ]);
  await befriend(request, alice, bob);
  const SPACES = "tokuly.spaces.v1.SpaceService";
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    `${SPACES}/CreateSpace`,
    {
      title: "よるの作業部屋",
      audience: "SPACE_AUDIENCE_FRIENDS",
      scheduledAt: new Date(Date.now() + 3_600_000).toISOString(),
    },
    alice,
  );
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `きてね ${origin}/spaces/${space.id}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );

  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const card = page.getByTestId("link-card");
  const state = page.getByTestId("link-card-state");
  await expect(card).toContainText("よるの作業部屋");
  await expect(state).toHaveText("これから");
  const height = (await card.boundingBox())?.height;

  // Without a reload: the room opens, then closes.
  await rpc(request, `${SPACES}/StartSpace`, { spaceId: space.id }, alice);
  await expect(state).toHaveText("いまやってるよ");
  expect((await card.boundingBox())?.height).toBe(height);
  await rpc(request, `${SPACES}/EndSpace`, { spaceId: space.id }, alice);
  await expect(state).toHaveText("終了");
  expect((await card.boundingBox())?.height).toBe(height);
});

test("a link to a page that cannot be read shows where it leads", async ({ page, request }) => {
  const [alice, bob] = await Promise.all([
    createAccount(request, "plainalice"),
    createAccount(request, "plainbob"),
  ]);
  await befriend(request, alice, bob);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: "ここ見て https://www.nothing-here.invalid/some/page",
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const plain = page.getByTestId("link-preview");
  await expect(plain).toHaveAttribute("href", "https://www.nothing-here.invalid/some/page");
  await expect(plain.getByText("nothing-here.invalid", { exact: true })).toBeVisible();
  await expect(plain.getByText("www.nothing-here.invalid/some/page")).toBeVisible();
});
