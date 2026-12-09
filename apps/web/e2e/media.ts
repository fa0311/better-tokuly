import type { Locator, Page } from "@playwright/test";
import { expect } from "./support";

/** Adding media goes through one sheet, one camera and one editor on every surface (`features/media`). */

type Files = Parameters<Locator["setInputFiles"]>[0];

/** The add-media sheet, open. */
export const addMediaSheet = (page: Page): Locator =>
  page.getByRole("dialog", { name: "追加する" });

/** The editor that opens after taking or choosing. */
export const mediaEditor = (page: Page): Locator => page.getByRole("dialog", { name: "編集" });

/** Chooses `files` from the library through the sheet, once `open` has opened it. */
export async function chooseFromLibrary(
  page: Page,
  open: () => Promise<void>,
  files: Files,
): Promise<void> {
  await open();
  const chooser = page.waitForEvent("filechooser");
  await addMediaSheet(page)
    .getByRole("button", { name: /ライブラリから選ぶ/ })
    .click();
  await (await chooser).setFiles(files);
}

/** Uses what was chosen as it is: the editor's 「そのまま使う」, or 「のこりはそのまま」 for several. */
export async function keepAsIs(page: Page, { several = false } = {}): Promise<void> {
  const editor = mediaEditor(page);
  await editor.getByRole("button", { name: several ? "のこりはそのまま" : "そのまま使う" }).click();
  await expect(editor).toHaveCount(0);
}

/** Crops to the surface's own frame as it is offered, then uses the picture (a profile picture, a thumbnail). */
export async function cropToFrame(page: Page): Promise<void> {
  const editor = mediaEditor(page);
  await expect(editor.getByRole("application", { name: "編集する写真" })).toBeVisible();
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor.getByRole("button", { name: "背景を消す" })).toBeVisible();
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor).toHaveCount(0);
}
