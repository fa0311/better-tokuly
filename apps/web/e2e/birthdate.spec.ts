import type { APIRequestContext, Page } from "@playwright/test";
import { sql } from "./database";
import { type Account, createAccount, expect, PASSWORD, rpc, signInAs, test } from "./support";

// The two screens a minor may meet first: the question for the birthdate, asked of an account
// made before sign-up asked for one, and the page an account under 13 sees in place of the app.

const ACCOUNT = "tokuly.identity.v1.AccountService";

const getMe = async (request: APIRequestContext, as: Account) =>
  (
    await rpc<{ me: { birthdate?: string; tooYoung?: boolean; deletionScheduledAt?: string } }>(
      request,
      `${ACCOUNT}/GetMe`,
      {},
      as,
    )
  ).me;

/** An account as one made before sign-up asked for a birthdate: no API takes a birthdate away. */
async function accountWithoutBirthdate(request: APIRequestContext, name: string): Promise<Account> {
  const account = await createAccount(request, name);
  sql(`UPDATE users SET birthdate = NULL WHERE id = '${account.userId}'`);
  expect((await getMe(request, account)).birthdate ?? "").toBe("");
  return account;
}

/** Answers the question with `birthdate` (YYYY-MM-DD). */
async function answer(page: Page, birthdate: string): Promise<void> {
  await expect(page.getByRole("heading", { name: "誕生日をおしえて！" })).toBeVisible();
  await page.getByLabel("生年月日").fill(birthdate);
  await page.getByRole("button", { name: "これで決定！" }).click();
}

/** Today, `years` years ago, in Tokyo (where the test accounts live). */
function yearsAgo(years: number): string {
  const [year, month, day] = new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" })
    .split("-");
  return `${Number(year) - years}-${month}-${day}`;
}

test("an account without a birthdate is asked for it after sign-in, and an answer of 13 or more lets it in", async ({
  page,
  request,
}) => {
  const account = await accountWithoutBirthdate(request, "noBirthday");
  await signInAs(page, account);
  await page.goto("/settings");

  // The question stands in front of the app: no tab bar, no page.
  await expect(page.getByRole("heading", { name: "誕生日をおしえて！" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "main" })).toHaveCount(0);

  await answer(page, yearsAgo(14));
  await expect(page.getByRole("heading", { name: "誕生日をおしえて！" })).toBeHidden();
  await expect(page.getByRole("main").getByRole("navigation", { name: "設定" })).toBeVisible();
  await expect(page).toHaveURL(/\/settings$/);
  const me = await getMe(request, account);
  expect(me.birthdate).toBe(yearsAgo(14));
  expect(me.tooYoung ?? false).toBe(false);

  // Asked once: it does not come back on the next page or after a reload.
  await page.goto("/notes");
  await page.reload();
  await expect(page.getByRole("heading", { name: "誕生日をおしえて！" })).toHaveCount(0);
});

test("an answer under 13 shows the too-young page, every page leads back to it, and the account can be deleted from it", async ({
  page,
  request,
}) => {
  const account = await accountWithoutBirthdate(request, "tooYoung");
  await signInAs(page, account);
  await page.goto("/me");

  await answer(page, yearsAgo(12));
  const gate = page.getByTestId("too-young");
  await expect(
    page.getByRole("heading", { name: "ごめんね、Tokulyは13歳からなんだ" }),
  ).toBeVisible();
  await expect(gate).toBeVisible();
  expect((await getMe(request, account)).tooYoung).toBe(true);

  // Every page of the app shows it instead, after a reload too.
  for (const path of ["/chat", "/notes", "/settings/data", "/map"]) {
    await page.goto(path);
    await expect(gate).toBeVisible();
  }
  await page.reload();
  await expect(gate).toBeVisible();

  // The one thing it can do: delete the account, confirmed with the password and the handle.
  await gate.getByRole("button", { name: "アカウントを削除する" }).click();
  const dialog = page.getByRole("dialog", { name: "ほんとうに削除する？" });
  const confirm = dialog.getByRole("button", { name: "削除を予約する" });
  await dialog.getByLabel("いまのパスワード").fill("not my password");
  await dialog.getByLabel(/確認のため/).fill(account.handle);
  await confirm.click();
  await expect(dialog.getByText("いまのパスワードがちがいます")).toBeVisible();

  await dialog.getByLabel("いまのパスワード").fill(PASSWORD);
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(gate.getByTestId("deletion-scheduled")).toContainText("に削除されます");
  expect((await getMe(request, account)).deletionScheduledAt).toBeTruthy();
  // Still nothing else to reach.
  await page.goto("/chat");
  await expect(gate).toBeVisible();
});
