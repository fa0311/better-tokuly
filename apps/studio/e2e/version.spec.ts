import { expect, type Page, test } from "@playwright/test";
import { createAccount, createChannel, signIn } from "./helpers";

/** From now on the studio's calls claim `version`, until told otherwise; counts what goes out. */
async function claim(page: Page, version: string) {
  const claimed = { version: version as string | undefined, sent: 0 };
  await page.route(/\/api\/tokuly\./, async (route) => {
    const headers = await route.request().allHeaders();
    if (!headers["tokuly-api-version"]) return route.fallback();
    claimed.sent += 1;
    return claimed.version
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
  const claimed = await claim(page, "99.0");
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
