import { expect, type Page, test } from "@playwright/test";
import { createAccount, createChannel, signIn } from "./helpers";

/**
 * The studio's calls claim `version`, until told otherwise, from the first one that matches `from`;
 * counts what goes out.
 */
async function claim(page: Page, version: string, from = /./) {
  const claimed = { version: version as string | undefined, sent: 0 };
  let begun = false;
  await page.route(/\/api\/tokuly\./, async (route) => {
    const headers = await route.request().allHeaders();
    if (!headers["tokuly-api-version"]) return route.fallback();
    claimed.sent += 1;
    begun ||= from.test(route.request().url());
    return begun && claimed.version
      ? route.fallback({ headers: { ...headers, "tokuly-api-version": claimed.version } })
      : route.fallback();
  });
  return claimed;
}

test("a studio older than its server says that it has to be updated, and stops calling", async ({
  page,
}) => {
  const claimed = await claim(page, "0.0");
  await page.goto("/");
  await page.getByRole("button", { name: "ブラウザでログイン" }).click();
  const screen = page.getByTestId("version-screen");
  await expect(screen).toContainText("アップデートしてね！");
  await expect(screen.getByRole("button", { name: "新しいバージョンを入手" })).toBeVisible();
  const { sent } = claimed;
  await page.waitForTimeout(3_000);
  expect(claimed.sent).toBe(sent);

  await screen.getByRole("button", { name: "ほかのサーバーを使う" }).click();
  await expect(screen.getByTestId("server-input")).toBeVisible();
  await screen.getByRole("button", { name: "もどる" }).click();
  await expect(screen).toContainText("アップデートしてね！");
});

test("a studio newer than its server names it, and goes on once it is updated", async ({
  page,
  request,
}) => {
  const streamer = await createAccount(request, "newer");
  await createChannel(request, streamer, "さきどり");
  await signIn(page, request, streamer);
  // From what the page that is opened next asks. A slow server still answers the first page's calls here, and
  // the screen would come up before the button is pressed, over it.
  const claimed = await claim(page, "99.0", /OverlayService/);
  await page.getByRole("button", { name: "OBSオーバーレイ" }).click();
  const screen = page.getByTestId("version-screen");
  await expect(screen).toContainText(
    new URL(process.env.VITE_TOKULY_URL ?? "http://localhost:3000").host,
  );
  await screen.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(screen.getByText("このサーバーはまだ新しくなっていないよ")).toBeVisible();
  claimed.version = undefined;
  await screen.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(screen).toHaveCount(0);
  await expect(page.getByRole("button", { name: "OBSオーバーレイ" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
