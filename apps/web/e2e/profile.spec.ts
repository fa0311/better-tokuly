import type { Locator, Page } from "@playwright/test";
import { befriend, createAccount, expect, rpc, test } from "./support";

/**
 * One profile layout for a person, a channel and a community: one main
 * action, at most two beside it, everything else in the more menu; numbers
 * that are the owner's business only for the owner.
 */

const actions = (page: Page) => page.getByTestId("profile-actions");

async function moreMenu(page: Page): Promise<string[]> {
  return entriesOf(page, page.getByTestId("profile-more"));
}

/** What the menu behind `trigger` offers, top to bottom; it is closed again. */
async function entriesOf(page: Page, trigger: Locator): Promise<string[]> {
  await trigger.click();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  const items = await page.getByRole("menuitem").allTextContents();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem")).toHaveCount(0);
  return items.map((item) => item.trim());
}

test("the own profile: edit as the one action, the owner's numbers in their own block, no sign-out", async ({
  page,
  me,
}) => {
  await page.goto(`/u/${me.handle}`);
  const edit = page.getByRole("link", { name: "プロフィールを編集", exact: true });
  await expect(edit).toBeVisible();
  await expect(page.getByTestId("profile-owner-only")).toContainText("あなただけに見えているよ");
  await expect(page.getByTestId("profile-owner-only")).toContainText("閲覧");
  await expect(page.getByRole("button", { name: "ログアウト" })).toHaveCount(0);
  // Sharing is the one sheet's entries (`shareSurfaces`: a profile goes everywhere).
  expect(await moreMenu(page)).toEqual([
    "チャットで送る",
    "ノートに書く",
    "記憶にのせる",
    "コミュニティに投稿",
    "リンクをコピー",
  ]);
  await edit.click();
  await expect(page).toHaveURL(/\/settings\/profile$/);

  // じぶん is the same layout, with the hub under it.
  await page.goto("/me");
  await expect(page.getByTestId("profile-header")).toContainText(`@${me.handle}`);
  await expect(page.getByTestId("me-hub")).toBeVisible();
  await page.getByRole("link", { name: "プロフィールを編集", exact: true }).click();
  await expect(page).toHaveURL(/\/settings\/profile$/);
});

test("a stranger: ともだちになる first, フォロー beside it, the rest in the more menu", async ({
  page,
  request,
  me: _me,
}) => {
  const stranger = await createAccount(request, "Stranger");
  await page.goto(`/u/${stranger.handle}`);
  await expect(page.getByTestId("profile-owner-only")).toHaveCount(0);
  await expect(page.getByTestId("profile-counts")).not.toContainText("閲覧");
  await expect(actions(page).getByRole("link", { name: "プロフィールを編集" })).toHaveCount(0);
  await expect(actions(page).getByRole("button")).toHaveText(["ともだちになる", "フォロー", ""]);
  expect(await moreMenu(page)).toEqual([
    "チャットで送る",
    "ノートに書く",
    "記憶にのせる",
    "コミュニティに投稿",
    "リンクをコピー",
    "リストに追加",
    "ブロック",
    "通報する",
  ]);

  // Asking, then withdrawing, through the same button.
  await actions(page).getByRole("button", { name: "ともだちになる" }).click();
  await expect(actions(page).getByRole("button", { name: "申請中" })).toBeVisible();
  await actions(page).getByRole("button", { name: "申請中" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "取り消す" }).click();
  await expect(actions(page).getByRole("button", { name: "ともだちになる" })).toBeVisible();
});

test("a friend: メッセージ first; removing them is in the more menu and asks first", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Friendly");
  await befriend(request, me, friend);
  await page.goto(`/u/${friend.handle}`);
  await expect(actions(page).getByRole("button", { name: "メッセージ" })).toBeVisible();
  await expect(actions(page).getByRole("button", { name: "ともだちから削除" })).toHaveCount(0);
  await expect(actions(page).getByRole("button", { name: "ブロック" })).toHaveCount(0);
  expect(await moreMenu(page)).toContain("ともだちから削除");

  await page.getByTestId("profile-more").click();
  await page.getByRole("menuitem", { name: "ともだちから削除" }).click();
  const confirm = page.getByRole("dialog");
  await expect(confirm).toContainText(`${friend.displayName}さんとのともだちをやめるよ。`);
  await confirm.getByRole("button", { name: "削除する" }).click();
  await expect(actions(page).getByRole("button", { name: "ともだちになる" })).toBeVisible();
});

test("a channel and a community use the same frame: 登録 and 参加 are the main action", async ({
  page,
  request,
  me: _me,
}) => {
  const owner = await createAccount(request, "Owner");
  const suffix = `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
  const { channel } = await rpc<{ channel: { summary: { handle: string } } }>(
    request,
    "tokuly.video.v1.ChannelService/CreateChannel",
    { handle: `ch_${suffix}`, name: "プロフ部" },
    owner,
  );
  await page.goto(`/c/${channel.summary.handle}`);
  await expect(page.getByTestId("profile-header")).toContainText(`@${channel.summary.handle}`);
  await actions(page).getByRole("button", { name: "登録", exact: true }).click();
  await expect(page.getByTestId("subscribe-button")).toHaveText("登録済み");
  expect(await moreMenu(page)).toEqual([
    "チャットで送る",
    "ノートに書く",
    "記憶にのせる",
    "コミュニティに投稿",
    "リンクをコピー",
    "通報する",
  ]);

  const { community } = await rpc<{ community: { handle: string } }>(
    request,
    "tokuly.community.v1.CommunityService/CreateCommunity",
    {
      name: `プロフ部 ${suffix}`,
      handle: `e2e_${suffix}`,
      description: "ブラウザテスト用",
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: "COMMUNITY_VISIBILITY_PUBLIC",
    },
    owner,
  );
  await page.goto(`/g/${community.handle}`);
  await expect(page.getByTestId("profile-header")).toContainText(`+${community.handle}`);
  await actions(page).getByRole("button", { name: "参加", exact: true }).click();
  await expect(actions(page).getByRole("button", { name: /参加中/ })).toBeVisible();
  // A member's own settings and leaving are under the button; what else can be done, sharing and
  // reporting too, is tiles on the page.
  await actions(page)
    .getByRole("button", { name: /参加中/ })
    .click();
  await expect(page.getByRole("menuitem", { name: "退出する" })).toBeVisible();
  await page.keyboard.press("Escape");
  const tiles = page.getByTestId("action-tiles");
  await expect(tiles.locator("a, button")).toHaveText([
    "スレッド作成",
    "予定をつくる",
    "シェアする",
    "通報する",
  ]);
  expect(await entriesOf(page, tiles.getByRole("button", { name: "シェアする" }))).toEqual([
    "チャットで送る",
    "ノートに書く",
    "記憶にのせる",
    "コミュニティに投稿",
    "リンクをコピー",
  ]);
});

test("a person's lists are tabs of the one rail, and the open tab is in the address", async ({
  page,
  request,
  me: _me,
}) => {
  const someone = await createAccount(request, "Tabby");
  await page.goto(`/u/${someone.handle}`);
  const tabs = page.getByRole("tablist");
  await expect(tabs.getByRole("tab")).toHaveText([
    "ノート",
    "返信",
    "メディア",
    "ショート",
    "いいね",
    "Q&A",
    "リスト",
    "ログ",
  ]);
  await expect(tabs.getByRole("tab", { name: "ノート" })).toHaveAttribute("aria-selected", "true");
  await tabs.getByRole("tab", { name: "Q&A" }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${someone.handle}\\?tab=answers$`));
  await expect(page.getByText("まだ公開した回答はないよ")).toBeVisible();
  await page.goto(`/u/${someone.handle}?tab=lists`);
  await expect(tabs.getByRole("tab", { name: "リスト" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("公開しているリストはまだないよ")).toBeVisible();
});

test("a profile that failed to load says so and loads when tried again; a handle nobody has is not found", async ({
  page,
  request,
  me: _me,
}) => {
  const someone = await createAccount(request, "Flaky");
  let failing = true;
  await page.route("**/tokuly.identity.v1.ProfileService/GetProfile", (route) =>
    failing ? route.abort("connectionfailed") : route.continue(),
  );
  await page.goto(`/u/${someone.handle}`);
  const failed = page.getByTestId("profile-failed");
  // The read is tried again by itself a few times before it gives up.
  await expect(failed).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("ユーザーが見つからないよ")).toHaveCount(0);
  failing = false;
  await failed.getByRole("button", { name: "もう一度" }).click();
  await expect(page.getByRole("heading", { name: someone.displayName })).toBeVisible();

  await page.goto("/u/nobody-has-this-handle");
  await expect(page.getByText("ユーザーが見つからないよ")).toBeVisible();
  await expect(page.getByTestId("profile-failed")).toHaveCount(0);
});
