import type { Server } from "./server";
import { adminAccount, expect, signInAs, test } from "./support";

// Words load per area. A text drawn before they came follows them (`src/lib/use-translation.ts`): a helper that read the
// page's own i18n instance instead kept it empty for good (`lint/no-global-words.grit`).

/**
 * Holds back the words of an area, known by a text in them, until the function it returns is called. Only scripts of
 * the area's name are looked into: fetching all the few hundred of a page anew sometimes breaks a connection.
 */
async function holdWords(server: Server, area: string, text: string): Promise<() => void> {
  let come = () => {};
  const coming = new Promise<void>((resolve) => {
    come = resolve;
  });
  await server.route(`**/assets/${area}-*.js`, async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes(text)) await coming;
    await route.fulfill({ response });
  });
  return come;
}

test("the server's settings say where a value is from once their words are there", async ({
  page,
  server,
  request,
}) => {
  await signInAs(page, await adminAccount(request));
  const come = await holdWords(server, "admin", "読み込んだ設定ファイル");
  await page.goto("/admin/settings");
  // The page shows after a while, whatever is missing: drawn without a word of its own.
  const row = page.getByRole("listitem", { name: "core.rate_limits", exact: true });
  await page.getByText("[core]").click({ timeout: 15_000 });
  await expect(row).toBeVisible();
  await expect(row.getByText("環境変数", { exact: true })).toHaveCount(0);

  come();
  await expect(page.getByRole("heading", { name: "サーバー設定" })).toBeVisible();
  await expect(row.getByText("環境変数", { exact: true })).toBeVisible();
});
