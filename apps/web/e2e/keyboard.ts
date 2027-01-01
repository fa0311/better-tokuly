import type { Locator, Page } from "@playwright/test";
import { refuseLater } from "./answers";
import type { Server } from "./server";
import { expect, tabKey } from "./support";

/** The refusal, by its words: what was earned a moment before (XP, a mission) is said beside it. */
export const refusal = (page: Page) =>
  page.locator("[data-sonner-toast]", { hasText: "うまくいかなかったよ" });

/** To a control as the keyboard gets there. */
export async function tabTo(page: Page, control: Locator) {
  await expect(control).toBeVisible();
  for (let i = 0; i < 60; i++) {
    if (await control.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press(tabKey(page));
  }
  await expect(control).toBeFocused();
}

/**
 * Pressed by the keyboard (`press`, where one key is not all there is to it) and refused: the focus is on the same
 * control all the while, and the next Tab goes on from it.
 */
export async function refusedKeepsFocus(
  page: Page,
  server: Server,
  procedure: string,
  control: Locator,
  press: () => Promise<void> = () => page.keyboard.press("Enter"),
) {
  const refuse = await refuseLater(server, procedure);
  const sent = page.waitForRequest(`**/api/${procedure}`);
  await tabTo(page, control);
  await press();
  await sent;
  await expect(control).toHaveAttribute("aria-disabled", "true");
  await expect(control).toBeFocused();
  refuse();
  await expect(refusal(page)).toHaveCount(1);
  await expect(control).not.toHaveAttribute("aria-disabled");
  await expect(control).toBeFocused();
  await page.keyboard.press(`Shift+${tabKey(page)}`);
  await page.keyboard.press(tabKey(page));
  await expect(control).toBeFocused();
}
