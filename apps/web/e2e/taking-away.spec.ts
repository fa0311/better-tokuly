import { refuseLater } from "./answers";
import { createAccount, expect, rpc, test } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

/** What takes something away asks first, and the question stays until the server has answered. */
test("a note's deletion: the question waits for the answer, a refusal keeps the page, a yes leaves it", async ({
  page,
  request,
  me,
}) => {
  const text = `けす ${me.handle}`;
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  await page.goto(`/notes/${note.id}`);
  const shown = page.getByRole("main").getByText(text);
  const ask = async () => {
    await page.getByRole("button", { name: "メニュー" }).first().click();
    await page.getByRole("menuitem", { name: "削除する" }).click();
  };
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "削除する" });

  const refuse = await refuseLater(page, `${NOTES}/DeleteNote`);
  await ask();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // Nothing else closes it while the answer is on its way.
  await page.keyboard.press("Escape");
  await expect(question.getByRole("button", { name: "キャンセル" })).toBeDisabled();
  await expect(yes).toBeVisible();
  refuse();
  await expect(question).toHaveCount(0);
  await expect(page.locator("[data-sonner-toast]")).toHaveCount(1);
  await expect(shown).toBeVisible();

  await page.unroute(`**/api/${NOTES}/DeleteNote`);
  await ask();
  await yes.click();
  await expect(page).not.toHaveURL(new RegExp(note.id));
  await expect(question).toHaveCount(0);
});

test("an unblocking: the question waits for the answer, and a refusal closes it with the row left there", async ({
  page,
  request,
  me,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const row = page.getByTestId("blocked-user");
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });

  const refuse = await refuseLater(page, "tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  refuse();
  await expect(question).toHaveCount(0);
  await expect(page.locator("[data-sonner-toast]")).toHaveCount(1);
  await expect(row).toHaveCount(1);

  await page.unroute("**/api/tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(question).toHaveCount(0);
  await expect(row).toHaveCount(0);
});
