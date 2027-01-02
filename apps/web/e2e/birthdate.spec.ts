import type { APIRequestContext, Page } from "@playwright/test";
import { atRest } from "./answers";
import { sql } from "./database";
import {
  type Account,
  adminAccount,
  createAccount,
  expect,
  expectSamePlaces,
  PASSWORD,
  rpc,
  signInAs,
  test,
  tokyoDay,
} from "./support";

// The two screens a minor may meet first: the question for the birthdate, asked of an account
// made before sign-up asked for one, and the page an account under the minimum age sees in place of the app.
// And the page of the settings where the date is corrected, or a change is asked for.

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

/** Today, `years` years ago, in Tokyo (where the test accounts live); on 29 February the day before it, which every year has. */
function yearsAgo(years: number): string {
  const today = tokyoDay();
  const day = `${Number(today.slice(0, 4)) - years}${today.slice(4)}`;
  return day.replace("-02-29", "-02-28");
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

  await atRest(page);
  /** What else can be pressed: it stays where it is when the deletion is asked for. */
  const places = () =>
    Promise.all(
      ["生年月日がまちがっているとき", "ログアウト"].map((name) =>
        gate
          .getByRole("button", { name, includeHidden: true })
          .evaluate((element) => element.getBoundingClientRect().y),
      ),
    );

  // The one thing it can do: delete the account, confirmed with the password and the handle.
  await gate.getByRole("button", { name: "アカウントを削除する" }).click();
  const dialog = page.getByRole("dialog", { name: "ほんとうに削除する？" });
  const confirm = dialog.getByRole("button", { name: "削除を予約する" });
  await dialog.getByLabel("いまのパスワード").fill("not my password");
  await dialog.getByLabel(/確認のため/).fill(account.handle);
  await confirm.click();
  await expect(dialog.getByText("いまのパスワードがちがうよ")).toBeVisible();

  await dialog.getByLabel("いまのパスワード").fill(PASSWORD);
  const before = await places();
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(gate.getByTestId("deletion-scheduled")).toContainText("に削除されるよ");
  expect((await getMe(request, account)).deletionScheduledAt).toBeTruthy();
  await atRest(page);
  expectSamePlaces(await places(), before);
  // Still nothing else to reach.
  await page.goto("/chat");
  await expect(gate).toBeVisible();
});

/** Writes `birthdate` into the form of the settings page and opens what follows from it. */
async function look(page: Page, birthdate: string) {
  await page.getByLabel("正しい生年月日").fill(birthdate);
  await page.getByRole("button", { name: "どうなるか見る" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByTestId("birthdate-effects")).toBeVisible();
  return dialog;
}

test("a person corrects their birthdate, after reading what it does", async ({ page, request }) => {
  const account = await createAccount(request, "typo", { birthdate: "2000-04-02" });
  await signInAs(page, account);
  await page.goto("/settings/profile");
  await page.getByRole("link", { name: "生年月日" }).click();
  await expect(page).toHaveURL(/\/settings\/birthdate$/);
  await expect(page.getByTestId("birthdate-on-record")).toHaveText("2000年4月2日");

  const dialog = await look(page, "2001-04-02");
  await expect(dialog).toContainText("いまの設定や使える機能は、自動では変わらないよ");
  await dialog.getByRole("button", { name: "キャンセル" }).click();
  await expect(dialog).toBeHidden();
  expect((await getMe(request, account)).birthdate).toBe("2000-04-02");

  await (await look(page, "2001-04-02")).getByRole("button", { name: "変える" }).click();
  await expect(page.getByTestId("birthdate-on-record")).toHaveText("2001年4月2日");
  expect((await getMe(request, account)).birthdate).toBe("2001-04-02");

  // Again, as often as it is wrong; across 18 it is asked for.
  await (await look(page, "2002-04-02")).getByRole("button", { name: "変える" }).click();
  await expect(page.getByTestId("birthdate-on-record")).toHaveText("2002年4月2日");
  const across = await look(page, yearsAgo(17));
  await across.getByRole("button", { name: "運営にお願いする" }).click();
  await expect(across.getByLabel("変えたい理由")).toBeFocused();
  await expect(across.getByText("変えたい理由を書いてね")).toBeVisible();
});

test("a change across 18 waits with the minor's limits until a moderator decides", async ({
  page,
  request,
  browser,
}) => {
  const account = await createAccount(request, "grownup", { birthdate: "2000-04-02" });
  await signInAs(page, account);
  await page.goto("/settings/birthdate");
  const dialog = await look(page, yearsAgo(15));
  await expect(dialog).toContainText("18歳以上向けのものは出てこなくなって");
  await dialog.getByLabel("変えたい理由").fill("ほんとうは15歳です");
  await dialog.getByRole("button", { name: "運営にお願いする" }).click();
  await expect(page.getByTestId("birthdate-waiting")).toContainText("ほんとうは15歳です");
  await expect(page.getByTestId("birthdate-on-record")).toHaveText("2000年4月2日");
  const minor = async () =>
    (await rpc<{ me: { minor?: boolean } }>(request, `${ACCOUNT}/GetMe`, {}, account)).me.minor;
  expect(await minor()).toBe(true);

  const admin = await adminAccount(request);
  let caseId = "";
  await expect(async () => {
    const { cases = [] } = await rpc<{ cases?: { id: string }[] }>(
      request,
      "tokuly.admin.v1.ModerationService/ListCases",
      { ownerId: account.userId },
      admin,
    );
    expect(cases).toHaveLength(1);
    caseId = cases[0]?.id ?? "";
  }).toPass({ timeout: 20_000 });
  const staff = await (await browser.newContext({ locale: "ja-JP" })).newPage();
  await signInAs(staff, admin);
  await staff.goto(`/admin/moderation/${caseId}`);
  await expect(staff.getByText("生年月日の変更のお願い").first()).toBeVisible();
  await staff.getByRole("button", { name: "記録を表示" }).click();
  await expect(staff.getByTestId("birthdate-record")).toContainText("2000-04-02");
  await expect(staff.getByTestId("birthdate-record")).toContainText("ほんとうは15歳です");
  await staff.getByRole("radio", { name: /生年月日を変更/ }).click();
  await staff.getByRole("button", { name: "この内容で解決する" }).click();
  await staff.getByRole("dialog").getByRole("button", { name: "解決する" }).click();
  await expect(staff.getByRole("button", { name: "ケースを再オープン" })).toHaveCount(0);
  await expect
    .poll(async () => (await getMe(request, account)).birthdate, { timeout: 10_000 })
    .toBe(yearsAgo(15));
  await staff.context().close();

  await page.reload();
  await expect(page.getByTestId("birthdate-waiting")).toHaveCount(0);
  await expect(page.getByLabel("正しい生年月日")).toBeVisible();
});

test("an account held as too young can ask for the date it meant", async ({ page, request }) => {
  const account = await accountWithoutBirthdate(request, "mistyped");
  await signInAs(page, account);
  await page.goto("/me");
  await answer(page, yearsAgo(8));
  await page
    .getByTestId("too-young")
    .getByRole("button", { name: "生年月日がまちがっているとき" })
    .click();
  const dialog = await look(page, "1998-04-02");
  await dialog.getByLabel("変えたい理由").fill("年を打ちまちがえた");
  await dialog.getByRole("button", { name: "運営にお願いする" }).click();
  await expect(page.getByTestId("birthdate-waiting")).toBeVisible();
  // Nothing opens before the answer.
  expect((await getMe(request, account)).tooYoung).toBe(true);
  await page.getByRole("button", { name: "もどる" }).click();
  await expect(page.getByTestId("too-young")).toBeVisible();
});
