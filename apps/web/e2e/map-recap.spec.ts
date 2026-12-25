import type { Page } from "@playwright/test";
import { befriend, createSharingAccount, expect, test } from "./support";
import { travel } from "./trips";

// A trip that is over: the map draws the way, and what was posted on it stands where it was.

async function openMap(page: Page) {
  await page.goto("/map");
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  await expect(pin).toBeVisible({ timeout: 30_000 });
}

test("a friend's trip opens as its way with what they posted on it, and back leads to it again", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await travel(request, aoi, "橋をわたった");

  await openMap(page);
  // The map settles on the viewer, and the trip led out of what is in view there.
  await page.getByRole("button", { name: "みんなを表示" }).click();
  const trip = page.getByTestId("happening").filter({ hasText: "おでかけ" });
  await expect(trip).toHaveCount(1, { timeout: 20_000 });
  await trip.press("Enter");
  const sheet = page.getByTestId("recap-sheet");
  // At their pin the trip can be one of several things: then it is a line of the list.
  const line = page.getByTestId("happening-row").filter({ hasText: "おでかけ" });
  await expect(sheet.or(line)).toBeVisible();
  if (await line.isVisible()) await line.getByRole("button").first().click();
  await expect(sheet.getByRole("heading", { name: "Aoiのおでかけ" })).toBeVisible();
  // 1.3 km north and 1.4 km east.
  await expect(sheet).toContainText(/2\.[5-9]\s?km/);
  await expect(sheet).toContainText("橋をわたった");
  await expect(page.getByTestId("recap-stop")).toHaveCount(3);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: testInfo.outputPath("recap.png") });

  await sheet.getByRole("button", { name: /橋をわたった/ }).click();
  await expect(page.getByTestId("post-card")).toBeVisible();
  await expect(page.getByTestId("recap-stop")).toHaveCount(3);
  await page.getByTestId("post-card").getByRole("button", { name: "もどる" }).click();
  await expect(sheet).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("recap-stop")).toHaveCount(0);
});
