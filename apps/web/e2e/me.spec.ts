import { test as base } from "@playwright/test";
import { underWorker } from "./server";
import {
  adminAccount,
  answerSignOut,
  asReturningVisitor,
  backOnline,
  createAccount,
  deployWhileOpen,
  expect,
  failToLoad,
  needs,
  onlyTriedByHand,
  rpc,
  signInAs,
  test,
} from "./support";

test("the hub shows who is signed in and leads to their profile", async ({ page, me }) => {
  await page.goto("/me");
  await expect(page.getByTestId("profile-header")).toContainText(`@${me.handle}`);
  await expect(page.getByTestId("me-hub")).toBeVisible();
  // Signing out is in the settings, not on the own profile.
  await expect(page.getByRole("button", { name: "ログアウト" })).toHaveCount(0);

  await page.getByRole("link", { name: /プロフィールを見る/ }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${me.handle}$`));
});

test("the hub links to every personal area, the bell to the notifications, and nothing twice", async ({
  page,
  me: _me,
}) => {
  await page.goto("/me");
  const main = page.getByRole("main");
  // The bell is in the hub on phones and in the rail on wide screens.
  await expect(
    page.getByRole("link", { name: "お知らせ", exact: true }).locator("visible=true"),
  ).toHaveAttribute("href", "/notifications");
  for (const [label, path] of [
    ["ともだち", "/friends"],
    ["スタンプ・絵文字", "/stamps"],
    ["つくる", "/studio"],
    ["ウォレット", "/wallet"],
    ["設定", "/settings"],
  ] as const) {
    await expect(main.getByRole("link", { name: label, exact: true })).toHaveAttribute(
      "href",
      path,
    );
  }
  // Signing out, the staff console and the update notes are elsewhere: settings, the notifications.
  await expect(main.getByRole("button", { name: "ログアウト" })).toHaveCount(0);
  await expect(main.getByRole("link", { name: /管理/ })).toHaveCount(0);
  await expect(main.getByRole("link", { name: "アップデート情報" })).toHaveCount(0);
});

test("a badge whose count cannot load leaves the hub alone, and counts once the device is back online", async ({
  page,
  request,
  me,
  server,
}) => {
  const sender = await createAccount(request, "sender");
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.userId },
    sender,
  );
  // The count's code fails to arrive, as when the connection drops right as the hub opens.
  const letThrough = await failToLoad(server, "badges.ts");

  await page.goto("/me");
  const friends = page.getByTestId("me-hub").getByRole("link", { name: /ともだち/ });
  await expect(friends).toHaveAccessibleName("ともだち");
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toHaveCount(0);

  await letThrough();
  await backOnline(page);
  await expect(friends).toHaveAccessibleName("1 ともだち");
});

test("after a deploy, a badge whose code is gone reloads the page once, into the new build", async ({
  page,
  request,
  me,
}) => {
  needs(page, "askedByWorker");
  const sender = await createAccount(request, "sender");
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.userId },
    sender,
  );
  const letThrough = await failToLoad(underWorker(page), "badges.ts");
  await page.goto("/me");
  await asReturningVisitor(page);

  // The app is deployed while the page is open: the badge's next try fails, and its build is gone.
  const deploy = await deployWhileOpen(page, "reload");
  // The next page must have loaded before anything runs in it.
  const reloaded = page.waitForEvent("load");
  await backOnline(page);
  await reloaded;
  await expect.poll(deploy.loads).toBe(1);

  await letThrough();
  await backOnline(page);
  await expect(
    page.getByTestId("me-hub").getByRole("link", { name: /ともだち/ }),
  ).toHaveAccessibleName("1 ともだち");
});

test("a build that stays gone after the reload is not reloaded again", async ({
  page,
  me: _me,
}) => {
  needs(page, "askedByWorker");
  await failToLoad(underWorker(page), "badges.ts");
  await page.goto("/me");
  await asReturningVisitor(page);

  const deploy = await deployWhileOpen(page, "never");
  await backOnline(page);
  await expect.poll(deploy.loads).toBe(1);
  await expect(page.getByTestId("me-hub")).toBeVisible();
  // The badge fails again on the reloaded page and once more when back online: no second reload.
  await backOnline(page);
  await page.waitForTimeout(2_000);
  expect(deploy.loads()).toBe(1);
});

test("a hub card whose code cannot load says so in its place, and shows once tried again", async ({
  page,
  me: _me,
  server,
}) => {
  // The card's code fails to arrive, as when the connection drops right as the hub opens.
  const letThrough = await failToLoad(server, "hub-card.tsx", "quest");
  await onlyTriedByHand(server);

  await page.goto("/me");
  const main = page.getByRole("main");
  await expect(
    main.getByText("うまく読み込めなかった… つながったらもう一度ためしてね！"),
  ).toBeVisible();
  await expect(main.getByTestId("me-hub").getByRole("link", { name: "ともだち" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toHaveCount(0);

  await letThrough();
  await main.getByRole("button", { name: "もう一度" }).click();
  await expect(page.getByTestId("me-hub").getByRole("link", { name: "クエスト" })).toBeVisible();
  await expect(
    main.getByText("うまく読み込めなかった… つながったらもう一度ためしてね！"),
  ).toHaveCount(0);
});

test("signing out returns to the landing page and locks the app again", async ({
  page,
  me: _me,
}) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/me");
  await expect(page).toHaveURL(/\/login/);
});

test("staff also get the admin console", async ({ page, request }) => {
  await signInAs(page, await adminAccount(request));
  await page.goto("/settings/group/about");
  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: /管理コンソール/ })
      .first(),
  ).toHaveAttribute("href", "/admin");
});

base("visitors without a session are sent to the login page", async ({ page }) => {
  await page.goto("/me");
  await expect(page).toHaveURL(/\/login\?redirect=/);
});
