import { expect, test } from "./support";

test("the operator's documents have pages without an account, and say so when nothing is written (#1594)", async ({
  page,
  request,
}) => {
  // What the pages read: the three documents, none of them written on a development server.
  const documents = await request.get("/legal.json?lang=ja");
  expect(documents.status()).toBe(200);
  expect(Object.keys(await documents.json()).sort()).toEqual(["privacy", "rules", "terms"]);

  await page.goto("/signup");
  const links = page.getByRole("navigation", { name: "規約とポリシー" });
  await expect(links.getByRole("link", { name: "利用規約" })).toHaveAttribute("href", "/terms");
  await expect(links.getByRole("link", { name: "コミュニティルール" })).toHaveAttribute(
    "href",
    "/rules",
  );

  await page.goto("/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "プライバシーポリシー" })).toBeVisible();
  await expect(page.getByText("このページは、まだ準備中だよ")).toBeVisible();
  // The other two documents are one tap away.
  await page.getByRole("link", { name: "利用規約" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "利用規約" })).toBeVisible();
});

test("a document opened from the settings leads back to them", async ({ page, me: _me }) => {
  await page.goto("/settings/group/about");
  await page
    .getByRole("navigation", { name: "このアプリについて" })
    .getByRole("link", { name: /^利用規約/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "利用規約" })).toBeVisible();
  await page.getByRole("button", { name: "もどる" }).click();
  await expect(page).toHaveURL(/\/settings\/group\/about$/);
});
