import type { Page } from "@playwright/test";
import { atRest, refuseLater } from "./answers";
import { createAccount, expect, rpc, test } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

/** The refusal, by its words: what was earned a moment before (XP, a mission) is said beside it. */
const refusal = (page: Page) =>
  page.locator("[data-sonner-toast]", { hasText: "うまくいかなかったよ" });

/** What takes something away asks first, and the question stays until the server has answered. */
test("a note's deletion: the question waits for the answer, a refusal leaves it to be said again, a yes leaves the page", async ({
  page,
  request,
  me,
  server,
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
  const ask = async () => {
    await page.getByRole("button", { name: "メニュー" }).first().click();
    await page.getByRole("menuitem", { name: "削除する" }).click();
  };
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "削除する" });

  const refuse = await refuseLater(server, `${NOTES}/DeleteNote`);
  await ask();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // Nothing else closes it while the answer is on its way.
  await page.keyboard.press("Escape");
  await expect(question.getByRole("button", { name: "キャンセル" })).toBeDisabled();
  await expect(yes).toBeVisible();
  await atRest(page);
  const stood = await yes.boundingBox();
  refuse();
  // Said over the question, which is there to be said again, its button where it was.
  await expect(refusal(page)).toHaveCount(1);
  await expect(yes).not.toHaveAttribute("aria-busy", "true");
  await expect(yes).toBeEnabled();
  await expect(yes).toBeFocused();
  expect(await yes.boundingBox()).toEqual(stood);
  await page.screenshot({ path: test.info().outputPath("refused.png") });

  await server.unroute(`**/api/${NOTES}/DeleteNote`);
  await yes.click();
  await expect(page).not.toHaveURL(new RegExp(note.id));
  await expect(question).toHaveCount(0);
});

test("an unblocking: the question waits for the answer, and stays after a refusal", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const row = page.getByTestId("blocked-user");
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  refuse();
  await expect(refusal(page)).toHaveCount(1);
  await expect(yes).toBeEnabled();
  // The keyboard is in the question still, at what was refused.
  await expect(yes).toBeFocused();
  // Left instead of tried again: nothing has changed.
  await question.getByRole("button", { name: "キャンセル" }).click();
  await expect(question).toHaveCount(0);
  await expect(row).toHaveCount(1);

  await server.unroute("**/api/tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(question).toHaveCount(0);
  await expect(row).toHaveCount(0);
});

test("a question answered by the keyboard: after a refusal the next Tab and Escape are in it", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const opener = page.getByTestId("blocked-user").getByRole("button", { name: "ブロックを解除" });
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await opener.focus();
  await page.keyboard.press("Enter");
  await yes.focus();
  await page.keyboard.press("Enter");
  await expect(yes).toHaveAttribute("aria-busy", "true");
  refuse();
  // The refusal is in: a key pressed before it is another case.
  await expect(yes).toBeEnabled();
  await expect(yes).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(question.getByRole("button", { name: "キャンセル" })).toBeFocused();
  // Left, the focus is back where the question was opened.
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("a question whose answer is on its way keeps the keyboard, takes no second yes, and nothing in it moves", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });
  const sent: string[] = [];
  page.on("request", (one) => {
    if (one.url().endsWith("/UnblockUser")) sent.push(one.url());
  });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await page.getByTestId("blocked-user").getByRole("button", { name: "ブロックを解除" }).focus();
  await page.keyboard.press("Enter");
  await yes.focus();
  await atRest(page);
  const stood = await yes.boundingBox();
  await page.keyboard.press("Enter");
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // The browser takes the focus from a button that is off as it draws.
  await atRest(page);
  await expect(yes).toBeFocused();
  // Nothing else in it takes the focus now, and nothing behind it may.
  for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expect(yes).toBeFocused();
  }
  await page.keyboard.press("Enter");
  expect(await yes.boundingBox()).toEqual(stood);
  await page.mouse.move(stood!.x + stood!.width / 2, stood!.y + stood!.height / 2);
  await atRest(page);
  const pointed = await yes.boundingBox();
  await page.mouse.down();
  await atRest(page);
  expect(await yes.boundingBox()).toEqual(pointed);
  await page.mouse.up();
  refuse();
  await expect(yes).toBeEnabled();
  await expect(yes).toBeFocused();
  expect(sent).toHaveLength(1);
});
