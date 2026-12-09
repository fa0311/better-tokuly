import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support";

// Every overlay closes by a tap outside it, Escape, its close control, the back button (without
// leaving the page under it) and, as a sheet on a phone, by being dragged down
// (`docs/develop/ui.md`, "Sheets, dialogs and menus").

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

/**
 * A finger dragging the element down from its top edge, slowly, by more than half its height
 * (or by `distance` pixels): what dismisses a sheet without relying on the speed of a flick.
 */
export async function dragDown(page: Page, target: Locator, distance?: number): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error("nothing to drag");
  distance ??= Math.min(box.height * 0.6 + 20, (page.viewportSize()?.height ?? 800) - box.y - 20);
  const x = box.x + box.width / 2;
  const startY = box.y + 12;
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }],
    });
  await touch("touchStart", startY);
  const steps = 12;
  for (let step = 1; step <= steps; step++) {
    await touch("touchMove", startY + (distance * step) / steps);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd", startY + distance);
  await cdp.detach();
}

/** A tap on what is behind the overlay, near the top of the screen. */
async function tapOutside(page: Page): Promise<void> {
  const viewport = page.viewportSize()!;
  if (isPhone(page)) await page.touchscreen.tap(viewport.width / 2, 40);
  else await page.mouse.click(viewport.width - 20, viewport.height / 2);
}

async function openTimeZoneDialog(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "変える", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "タイムゾーンをえらぶ" });
  await expect(dialog).toBeVisible();
  // Entering: the sheet is still moving until its transition ends.
  await page.waitForTimeout(400);
  return dialog;
}

test("a dialog closes every way, and back never leaves the page under it", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings");
  await page.goto("/settings/account");
  const dialog = () => page.getByRole("dialog", { name: "タイムゾーンをえらぶ" });

  await openTimeZoneDialog(page);
  await dialog().getByRole("button", { name: "閉じる", exact: true }).click();
  await expect(dialog()).toBeHidden();

  await openTimeZoneDialog(page);
  await page.keyboard.press("Escape");
  await expect(dialog()).toBeHidden();

  await openTimeZoneDialog(page);
  await tapOutside(page);
  await expect(dialog()).toBeHidden();

  if (isPhone(page)) {
    const sheet = await openTimeZoneDialog(page);
    await dragDown(page, sheet);
    await expect(dialog()).toBeHidden();
  }

  await openTimeZoneDialog(page);
  await page.goBack();
  await expect(dialog()).toBeHidden();
  await expect(page).toHaveURL(/\/settings\/account$/);
  await expect(page.getByRole("button", { name: "変える", exact: true })).toBeVisible();

  // None of the closes left an entry behind: one back press leaves the page.
  await page.goBack();
  await expect(page).toHaveURL(/\/settings$/);
});

test("a reload drops the entry of the dialog that was open", async ({ page, me: _ }) => {
  await page.goto("/settings/account");
  await openTimeZoneDialog(page);
  // A reload with the dialog's entry on top drops the entry: back then leaves for the page before.
  await page.reload();
  await expect(page.getByRole("button", { name: "変える", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => (window.history.state as { tokulyOverlay?: number })?.tokulyOverlay ?? 0),
    )
    .toBe(0);
});

test("a menu closes by a tap outside, Escape and back", async ({ page, me: _ }) => {
  await page.goto("/notes");
  await page.goto("/watch");
  const trigger = page.getByRole("button", { name: "投稿・配信", exact: true });
  const menu = page.getByRole("menu");

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await trigger.click();
  await expect(menu).toBeVisible();
  await tapOutside(page);
  await expect(menu).toBeHidden();

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/watch$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);
});

test("a select closes by back without leaving the page", async ({ page, me: _ }) => {
  await page.goto("/settings/account");
  await page.getByRole("combobox", { name: "ことば" }).click();
  const list = page.getByRole("listbox");
  await expect(list).toBeVisible();
  await page.goBack();
  await expect(list).toBeHidden();
  await expect(page).toHaveURL(/\/settings\/account$/);
});
