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
