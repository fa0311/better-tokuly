import type { Page } from "@playwright/test";
import { befriend, createAccount, expect, rpc, test } from "./support";

// A page that saves and stays asks before what was typed and not saved is lost, wherever it is
// (`src/components/leave-guard.tsx`).

const question = (page: Page) => page.getByRole("dialog", { name: "保存していない変更があるよ" });

/** What leads away within the app: もどる of the page, or the app's own navigation. */
const wayOut = (page: Page) =>
  page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .or(page.getByRole("navigation", { name: "main" }).getByRole("link", { name: /^チャット/ }))
    .filter({ visible: true })
    .first();

/** Leaving asks once: kept, the page is as it was (`as`); given up, another page is there. */
async function asks(page: Page, as: () => Promise<void>) {
  const here = page.url();
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(question(page)).toBeHidden();
  await expect(page).toHaveURL(here);
  await as();
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "やめる" }).click();
  await expect(page).not.toHaveURL(here);
  await expect(question(page)).toBeHidden();
}

/** Nothing is unsaved: another page is there without a question. */
async function leaves(page: Page) {
  const here = page.url();
  await wayOut(page).click();
  await expect(page).not.toHaveURL(here);
  await expect(question(page)).toBeHidden();
}

const FIELDS: Record<string, { path: string; label: string; typed: string }> = {
  "the profile": { path: "/settings/profile", label: "ひとこと", typed: "ねこがすき" },
  "a new password": {
    path: "/settings/account",
    label: "新しいパスワード",
    typed: "a new one 123",
  },
  "the question box": { path: "/ask/settings", label: "ひとこと", typed: "なんでもきいて" },
  "the spending limit": { path: "/wallet/limit", label: "金額を入力（円）", typed: "1234" },
};

for (const [what, { path, label, typed }] of Object.entries(FIELDS))
  test(`${what} asks before what was typed is lost, and not over an untouched page`, async ({
    page,
    me: _,
  }) => {
    await page.goto(path);
    const field = page.getByLabel(label, { exact: true }).first();
    await expect(field).toBeVisible();
    await leaves(page);

    await page.goto(path);
    await field.fill(typed);
    await asks(page, () => expect(field).toHaveValue(typed));
  });

test("the profile's forms ask once together, and no more once each is saved", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings/profile");
  const bio = page.getByLabel("ひとこと", { exact: true }).first();
  const mbti = page.getByLabel("MBTI", { exact: true });
  await bio.fill("ねこがすき");
  await mbti.fill("ENFP");
  const save = page.getByRole("button", { name: "保存する" });
  const saved = page.waitForResponse(/\/UpdateProfile$/);
  await save.first().click();
  expect((await saved).ok()).toBe(true);
  // The other form is not saved yet.
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(mbti).toHaveValue("ENFP");

  const extras = page.waitForResponse(/\/UpdateProfileExtras$/);
  await page.locator("#profile-book").getByRole("button", { name: "保存する" }).first().click();
  expect((await extras).ok()).toBe(true);
  await expect(page.locator("[data-sonner-toast]").filter({ hasText: "プロフ帳" })).toBeVisible();
  await leaves(page);
});

test("answers to a date poll ask before they are lost", async ({ page, me, request }) => {
  const owner = await createAccount(request, "Aoi");
  await befriend(request, me, owner);
  const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  const { poll } = await rpc<{ poll: { id: string; shortId: string } }>(
    request,
    "tokuly.plans.v1.PollService/CreatePoll",
    { title: "ごはん", openToFriends: true, slots: [{ date: day(7) }, { date: day(8) }] },
    owner,
  );
  await page.goto(`/plans/polls/${poll.shortId}`);
  const comment = page.getByLabel("ひとこと", { exact: true });
  await comment.fill("夜ならいける");
  await asks(page, () => expect(comment).toHaveValue("夜ならいける"));
});
