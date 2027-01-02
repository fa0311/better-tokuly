import type { Locator, Page } from "@playwright/test";
import { atRest } from "./answers";
import { sql } from "./database";
import { standIn } from "./server";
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
} from "./support";

const ACCOUNTS = "tokuly.identity.v1.AccountService";
const USERS = "tokuly.admin.v1.UserAdminService";

/** What is pressed, and what stands above the card, on the two pages that have it. */
const WORDS = {
  ja: {
    start: "アカウントを削除する",
    settings: { title: "アカウントの削除", cancel: "削除をキャンセルする", above: "ログアウト" },
    suspended: {
      title: "アカウントの削除",
      cancel: "削除を取り消す",
      above: "ログインにもどる",
    },
  },
  en: {
    start: "Delete my account",
    settings: { title: "Delete account", cancel: "Cancel the deletion", above: "Sign out" },
    suspended: {
      title: "Delete account",
      cancel: "Cancel the deletion",
      above: "Back to sign-in",
    },
  },
} as const;

/** Takes the deletion back at the end of the page: nothing above moves, and no button comes under the pointer. */
async function takesBack(
  page: Page,
  words: { start: string; cancel: string; title: string },
  above: Locator,
) {
  const cancel = page.getByRole("button", { name: words.cancel });
  await expect(cancel).toBeVisible();
  await atRest(page);
  // The end of the page is what moves it when the card gets shorter.
  await cancel.evaluate((button) => {
    for (let box = button.parentElement; box; box = box.parentElement) box.scrollTop = 1e6;
    window.scrollTo(0, 1e6);
  });
  const title = page.getByRole("heading", { name: words.title, exact: true });
  const places = async () =>
    Promise.all([title, above].map((each) => each.evaluate((e) => e.getBoundingClientRect().y)));
  const before = await places();
  const pressed = (await cancel.boundingBox())!;
  await cancel.click();
  const start = page.getByRole("button", { name: words.start });
  await expect(start).toBeVisible();
  await expect(cancel).toHaveCount(0);
  await atRest(page);
  expectSamePlaces(await places(), before);
  const red = (await start.boundingBox())!;
  expect(
    red.y + red.height <= pressed.y || red.y >= pressed.y + pressed.height,
    "the red button stands clear of what was pressed",
  ).toBe(true);
}

/** Signs in as a suspended account, which opens the page about it. */
async function signIn(page: Page, target: Account) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator('input[autocomplete~="username"]').fill(target.handle);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByTestId("decision")).toBeVisible();
}

for (const language of ["ja", "en"] as const) {
  const { start, settings, suspended } = WORDS[language];

  test(`taking the deletion back moves nothing in the settings (${language})`, async ({
    page,
    me,
    request,
    baseURL,
  }) => {
    await rpc(request, `${ACCOUNTS}/RequestAccountDeletion`, { currentPassword: PASSWORD }, me);
    await page.context().addCookies([{ name: "tokuly_lang", value: language, url: baseURL ?? "" }]);
    await page.goto("/settings/data");
    await takesBack(
      page,
      { start, ...settings },
      page.getByRole("heading", { name: settings.above, exact: true }),
    );
  });

  test(`taking the deletion back moves nothing on the page of a suspended account (${language})`, async ({
    page,
    request,
    baseURL,
  }) => {
    const target = await createAccount(request, "leaving");
    await rpc(request, `${ACCOUNTS}/RequestAccountDeletion`, { currentPassword: PASSWORD }, target);
    await rpc(
      request,
      `${USERS}/SuspendUser`,
      { userId: target.userId, reason: "e2e", permanent: true },
      await adminAccount(request),
    );
    await page.context().addCookies([{ name: "tokuly_lang", value: language, url: baseURL ?? "" }]);
    await signIn(page, target);
    await takesBack(
      page,
      { start, ...suspended },
      page.getByRole("button", { name: suspended.above }),
    );
  });
}

for (const [clock, off] of [
  ["behind", -1],
  ["ahead", 1],
] as const)
  test(`a suspended account has the same days left on a device whose clock is a day ${clock}`, async ({
    page,
    request,
  }) => {
    const target = await createAccount(request, "leaving");
    await rpc(request, `${ACCOUNTS}/RequestAccountDeletion`, { currentPassword: PASSWORD }, target);
    await rpc(
      request,
      `${USERS}/SuspendUser`,
      { userId: target.userId, reason: "e2e", permanent: true },
      await adminAccount(request),
    );
    await page.clock.setSystemTime(Date.now() + off * 86_400_000);
    await signIn(page, target);
    await expect(page.getByTestId("deletion-scheduled")).toContainText("あと30日");
  });

for (const [clock, off] of [
  ["behind", -1],
  ["ahead", 1],
] as const)
  test(`a tab that goes on with another's session has the same days left on a device a day ${clock}`, async ({
    page,
    context,
    request,
  }) => {
    // Under the minimum age: no realtime connection tells this page what time it is.
    const account = await createAccount(request, "twoTabs");
    sql(`UPDATE users SET birthdate = now() - interval '8 years' WHERE id = '${account.userId}'`);
    await rpc(
      request,
      `${ACCOUNTS}/RequestAccountDeletion`,
      { currentPassword: PASSWORD },
      account,
    );
    await signInAs(page, account);
    await context.clock.setSystemTime(Date.now() + off * 86_400_000);
    const other = await context.newPage();
    const asked: Page[] = [];
    let letGo = () => {};
    const held = new Promise<void>((resolve) => {
      letGo = resolve;
    });
    for (const tab of [page, other])
      await (await standIn(tab)).route(/AuthService\/RefreshToken$/, async (route) => {
        asked.push(tab);
        await held;
        await route.continue();
      });
    await page.goto("/settings");
    await expect.poll(() => asked.length).toBe(1);
    await other.goto("/settings");
    await expect.poll(() => waiting(other)).toBe(1);
    letGo();
    for (const tab of [other, page])
      await expect(tab.getByTestId("deletion-scheduled")).toContainText("あと30日");
    // By a clock that is ahead every token has run out, so there each tab asks for its own all the same.
    if (off < 0) expect(asked).toEqual([page]);
  });

/** How many tabs wait for their turn to get a token. */
const waiting = (page: Page) =>
  page.evaluate(async () => {
    const { pending = [] } = await navigator.locks.query();
    return pending.filter(({ name }) => name === "tokuly.session").length;
  });
