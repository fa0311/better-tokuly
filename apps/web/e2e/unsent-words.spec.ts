import type { Locator, Page } from "@playwright/test";
import { befriend, createAccount, expect, make, rpc, test } from "./support";

// What the person closes over words they typed, or work they made, asks before it is lost, in the one place
// a followed link asks too (`src/lib/unsent.ts`).

const question = (page: Page) => page.getByRole("dialog", { name: "とちゅうのまま閉じる？" });
const keep = (page: Page) => question(page).getByRole("button", { name: "つづける" });
const discard = (page: Page) => question(page).getByRole("button", { name: "消して閉じる" });

const WAYS: Record<string, (page: Page, dialog: Locator) => Promise<unknown>> = {
  Escape: (page) => page.keyboard.press("Escape"),
  "the X": (_page, dialog) => dialog.getByRole("button", { name: "閉じる" }).click(),
  "a press outside": (page) => page.mouse.click(8, 8),
  "the back button": (page) => page.goBack(),
};

for (const [way, close] of Object.entries(WAYS))
  test(`${way} closes an empty dialog at once, and asks over typed words`, async ({
    page,
    me: _,
  }) => {
    await page.goto("/circles");
    const editor = page.getByRole("dialog", { name: "シェア先をつくる" });
    const open = async () => {
      await page.getByRole("main").getByRole("button", { name: "つくる" }).first().click();
      await expect(editor).toBeVisible();
      // Slid in: a press outside is one.
      await editor.evaluate((element) =>
        Promise.all(element.getAnimations().map((animation) => animation.finished)),
      );
    };
    const name = editor.getByRole("textbox").first();

    await open();
    await close(page, editor);
    await expect(editor).toBeHidden();
    await expect(question(page)).toHaveCount(0);

    await open();
    await name.fill("部活");
    await close(page, editor);
    await expect(question(page)).toBeVisible();
    await keep(page).click();
    await expect(question(page)).toBeHidden();
    await expect(name).toHaveValue("部活");

    // The same way out of the question is a no as well.
    await close(page, editor);
    await expect(question(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(question(page)).toBeHidden();
    await expect(name).toHaveValue("部活");

    await close(page, editor);
    await discard(page).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/circles$/);
  });

test("a place that was looked for is work too: closing over it asks, a map only opened does not", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [friend.userId] },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  const place = page.getByRole("dialog", { name: "位置情報を送る" });
  const open = async () => {
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "位置情報" }).click();
    await expect(place).toBeVisible();
  };
  await open();
  await page.keyboard.press("Escape");
  await expect(place).toBeHidden();

  await open();
  await place.getByRole("button", { name: "場所をさがす" }).click();
  const finder = page.getByTestId("place-finder");
  await finder.getByRole("searchbox").fill("札幌");
  await finder
    .getByRole("listitem")
    .filter({ hasText: "札幌" })
    .first()
    .getByRole("button")
    .first()
    .click();
  await expect(finder).toHaveCount(0);
  await place.getByRole("button", { name: "閉じる" }).click();
  await keep(page).click();
  await expect(page.getByLabel("場所のなまえ")).toHaveValue(/札幌/);
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the note composer keeps words with what was set for them, and asks over the rest", async ({
  page,
  request,
  me,
}) => {
  const { version } = await rpc<{ version: number }>(
    request,
    "tokuly.notes.v1.NoteService/GetNoteRules",
    {},
    me,
  );
  await rpc(request, "tokuly.notes.v1.NoteService/AgreeToNoteRules", { version }, me);
  await page.goto("/notes");
  const composer = page.getByRole("dialog", { name: "ノートを書く" });
  const words = composer.getByRole("textbox").first();
  const warning = composer.getByRole("textbox", { name: "注意書き" });
  const tool = (name: string) => composer.getByRole("button", { name });

  await make(page, "ノートを書く");
  await words.fill("あとで書く");
  await tool("センシティブな内容としてかくす").click();
  await warning.fill("ネタバレ");
  await page.keyboard.press("Escape");
  await expect(composer).toBeHidden();
  await expect(question(page)).toHaveCount(0);
  await expect(page.getByText("下書きに保存したよ", { exact: true })).toBeVisible();

  await make(page, "ノートを書く");
  await expect(words).toHaveValue("あとで書く");
  await expect(warning).toHaveValue("ネタバレ");
  // Thrown away, what was set for them goes with them.
  await tool("すてる").click();
  await expect(words).toHaveValue("");
  await expect(warning).toHaveCount(0);

  await words.fill("どっち？");
  await composer.getByRole("button", { name: "アンケート", exact: true }).click();
  await page.keyboard.press("Escape");
  await keep(page).click();
  await expect(composer.getByRole("button", { name: "アンケートをはずす" })).toBeVisible();

  // Kept on the server, with the poll.
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "下書き" }).click();
  await expect(composer).toBeHidden();
  const { drafts } = await rpc<{ drafts: { content: { text: string; poll?: object } }[] }>(
    request,
    "tokuly.notes.v1.NoteDraftService/ListDrafts",
    {},
    me,
  );
  expect(drafts).toEqual([
    expect.objectContaining({
      content: expect.objectContaining({ text: "どっち？", poll: expect.anything() }),
    }),
  ]);

  await make(page, "ノートを書く");
  await expect(words).toHaveValue("");
  await words.fill("やめる");
  await composer.getByRole("button", { name: "アンケート", exact: true }).click();
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(composer).toBeHidden();
  await make(page, "ノートを書く");
  await expect(words).toHaveValue("");
});

test("what is left at a place keeps its words with what they become, and asks over the rest", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await page.goto("/map");
  const form = page.getByTestId("here-form");
  const words = form.getByRole("textbox", { name: "ひとこと" });
  const kind = (name: string) => form.getByRole("button", { name, exact: true });

  // The rules of notes are not agreed to: the words wait for the next opening all the same.
  await make(page, "チェックイン");
  await kind("ノート").click();
  await words.fill("ベンチの裏");
  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();
  await expect(question(page)).toHaveCount(0);

  await make(page, "チェックイン");
  await expect(words).toHaveValue("ベンチの裏");
  await expect(kind("ノート")).toHaveAttribute("aria-pressed", "true");

  // People are kept nowhere.
  await form.getByRole("button", { name: "えらぶ" }).first().click();
  const picker = page.getByRole("dialog", { name: "いっしょにいる人" });
  await picker.getByText(`@${friend.handle}`).click();
  await picker.getByRole("button", { name: "これでOK" }).click();
  await expect(picker).toHaveCount(0);
  await page.keyboard.press("Escape");
  await keep(page).click();
  await expect(words).toHaveValue("ベンチの裏");
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(form).toBeHidden();

  // Given up, nothing of it comes back.
  await make(page, "チェックイン");
  await expect(words).toHaveValue("");
  await expect(kind("ノート")).toHaveAttribute("aria-pressed", "false");
});
