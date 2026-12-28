import { expect, type Page } from "@playwright/test";

/** The field a phone chooses a collection with; a wide page has them in a column. */
const field = (page: Page) => page.getByRole("combobox", { name: "コレクション" });
const column = (page: Page) => page.getByRole("navigation", { name: "コレクション" });

/** Which of the two the page has, once no dialog is over it. */
async function inColumn(page: Page): Promise<boolean> {
  await expect(field(page).or(column(page))).toBeVisible();
  return column(page).isVisible();
}

/** Shows one of the collections of `/bookmarks`. */
export async function openCollection(page: Page, name: RegExp): Promise<void> {
  if (await inColumn(page)) {
    await column(page).getByRole("button", { name }).click();
    return;
  }
  await field(page).click();
  await page.getByRole("option", { name }).click();
}

/** Expects `/bookmarks` to list no such collection. */
export async function expectNoCollection(page: Page, name: RegExp): Promise<void> {
  if (await inColumn(page)) {
    await expect(column(page).getByRole("button", { name })).toHaveCount(0);
    return;
  }
  await field(page).click();
  await expect(page.getByRole("option", { name: /^ぜんぶ/ })).toBeVisible();
  await expect(page.getByRole("option", { name })).toHaveCount(0);
  await page.keyboard.press("Escape");
}
