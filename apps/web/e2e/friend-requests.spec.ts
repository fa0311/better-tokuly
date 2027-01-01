import type { APIRequestContext } from "@playwright/test";
import { live, watchRealtime } from "./races";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  expect,
  rpc,
  signInAs,
  test,
} from "./support";

test.describe.configure({ timeout: 120_000 });

test("a received request names the friends both know, whatever the sender shows", async ({
  page,
  request,
}) => {
  const receiver = await createAccount(request, "Receiver");
  const mio = await createAccount(request, "Mio");
  const sora = await createAccount(request, "Sora");
  const sender = await createAccount(request, "Sender");
  for (const friend of [mio, sora]) {
    await befriend(request, receiver, friend);
    await befriend(request, sender, friend);
  }
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { friendListVisibleTo: "AUDIENCE_NOBODY" } },
    sender,
  );
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: receiver.userId },
    sender,
  );

  await signInAs(page, receiver);
  await page.goto("/friends");
  await page.getByRole("tab", { name: /リクエスト/ }).click();
  await expect(page.getByText(/(Mio、Sora|Sora、Mio)と共通のともだち/)).toBeVisible();
});

test("a friend who unfriends or blocks me leaves my open list, a withdrawn request my badge", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  const ren = await createAccount(request, "Ren");
  await befriend(request, me, aoi);
  await befriend(request, me, ren);
  const sender = await createAccount(request, "Sender");
  const sent = await rpc<{ request: { id: string } }>(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.userId },
    sender,
  );

  await page.goto("/friends");
  const list = page.getByRole("main");
  await expect(list.getByText("Aoi", { exact: true })).toBeVisible();
  await expect(list.getByText("Ren", { exact: true })).toBeVisible();
  const requests = page.getByRole("tab", { name: /リクエスト/ });
  await expect(requests).toHaveText(/1/);

  // Both happen on the other side, while the screen is open: the realtime connection says so.
  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: me.userId }, aoi);
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: me.userId }, ren);
  await expect(list.getByText("Aoi", { exact: true })).toHaveCount(0);
  await expect(list.getByText("Ren", { exact: true })).toHaveCount(0);

  await rpc(
    request,
    "tokuly.social.v1.FriendService/CancelFriendRequest",
    { requestId: sent.request.id },
    sender,
  );
  await expect(requests).toHaveText("リクエスト");
});

test("the toast of a request goes when the request is answered", async ({ page, me, request }) => {
  await page.goto("/friends");
  const requests = page.getByRole("tab", { name: /リクエスト/ });
  await requests.click();
  const sender = await createAccount(request, "Sender");
  await expect(async () => {
    await rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId },
      sender,
    );
  }).toPass();
  const toast = page.locator("[data-sonner-toast]").filter({ hasText: "リクエスト" });
  await expect(toast).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: /^承認/ }).click();
  await expect(page.getByTestId("decided")).toHaveText("ともだちになったよ！");
  // Long before its six seconds are over.
  await expect(toast).toHaveCount(0, { timeout: 1_500 });
});

for (const [width, height] of [
  [360, 740],
  [1280, 800],
] as const)
  test(`a second toast comes where it stands, ${width} wide`, async ({ page, me, request }) => {
    await page.setViewportSize({ width, height });
    await watchRealtime(page);
    // Where the foot of every toast is and how high it is, in each frame from its first.
    await page.addInitScript(() => {
      const seen = new Map<Element, { foot: number; height: number }[]>();
      Object.assign(window, {
        toastsStood: () => [...seen].map(([toast, stood]) => [toast.textContent, stood]),
      });
      const look = () => {
        for (const toast of document.querySelectorAll("[data-sonner-toast]")) {
          // Before it has its place it is there and not seen.
          if (getComputedStyle(toast).opacity === "0") continue;
          const { bottom: foot, height } = toast.getBoundingClientRect();
          seen.set(toast, [...(seen.get(toast) ?? []), { foot, height }]);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    const names = ["First", "Second", "Third"];
    const senders = await Promise.all(names.map((name) => createAccount(request, name)));
    await page.goto("/friends");
    await live(page);
    const toasts = page.locator("[data-sonner-toast]");
    for (const [i, sender] of senders.entries()) {
      await rpc(
        request,
        "tokuly.social.v1.FriendService/SendFriendRequest",
        { userId: me.userId },
        sender,
      );
      const toast = toasts.filter({ hasText: names[i] });
      await atRest(toast);
      await expect(toast).toHaveCSS("opacity", "1");
      // Where they are spread, the third comes into the room the first has left.
      if (width === 360 && i === 1) {
        const first = toasts.filter({ hasText: "First" });
        await first.getByRole("button").last().click();
        await expect(first).toHaveCount(0);
      }
    }
    const stood = await page.evaluate(() =>
      (
        window as unknown as { toastsStood(): [string, { foot: number; height: number }[]][] }
      ).toastsStood(),
    );
    const way = (places: { foot: number }[]) => {
      const feet = places.map(({ foot }) => foot);
      return Math.max(...feet) - Math.min(...feet);
    };
    // Where they are stacked, those that were there step back behind the newest.
    for (const [text, places] of width === 360 ? stood : stood.slice(-1))
      expect(way(places), text).toBeLessThan(1);
    // None folds up for one that comes.
    for (const [text, places] of stood)
      expect(Math.min(...places.map(({ height }) => height)), text).toBeGreaterThan(40);
  });

/** The code of `account`'s friend invite link (`<instance>/invite/<code>`). */
async function inviteCodeOf(request: APIRequestContext, account: Account): Promise<string> {
  const { invite } = await rpc<{ invite: { code: string; url: string } }>(
    request,
    "tokuly.social.v1.FriendService/GetMyInvite",
    {},
    account,
  );
  expect(invite.url).toMatch(new RegExp(`/invite/${invite.code}$`));
  return invite.code;
}

test("a friend invite link names who invited and sends them a request (#1212)", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  const code = await inviteCodeOf(request, aoi);

  await page.goto(`/invite/${code}`);
  await expect(page.getByRole("heading", { name: "Aoiさんからの招待だよ！" })).toBeVisible();
  // A computer has no app to hand the invite to.
  await expect(page.getByRole("link", { name: "アプリで開く" })).toHaveCount(0);
  await page.getByRole("button", { name: "ともだちになる" }).click();
  await expect(page.getByText("リクエストを送ったよ！返事を待とう")).toBeVisible();

  const { requests } = await rpc<{ requests: { from?: { id: string } }[] }>(
    request,
    "tokuly.social.v1.FriendService/ListFriendRequests",
    { direction: "FRIEND_REQUEST_DIRECTION_INCOMING" },
    aoi,
  );
  expect(requests.map((incoming) => incoming.from?.id)).toEqual([me.userId]);

  // Asked by mistake: it can be taken back right there, and asked again.
  await page.getByRole("button", { name: "リクエストを取り消す" }).click();
  await expect(page.getByRole("button", { name: "ともだちになる" })).toBeVisible();

  // One's own link says so instead of offering a request to oneself, and leads to where it is shared.
  await page.goto(`/invite/${await inviteCodeOf(request, me)}`);
  await expect(page.getByText("これはあなたの招待リンクだよ。")).toBeVisible();
  await page.getByRole("button", { name: "QR・招待リンク" }).click();
  await expect(page).toHaveURL(/\/friends\?tab=invite$/);
  await expect(page.getByTestId("invite-link").getByRole("img")).toBeVisible();
});

test("a friend invite link shows a visitor without an account who invited them, and a bad one says so", async ({
  browser,
  request,
}, testInfo) => {
  const aoi = await createAccount(request, "Aoi");
  const code = await inviteCodeOf(request, aoi);
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const visitor = await context.newPage();
  await visitor.goto(`/invite/${code}`);
  await expect(visitor.getByRole("heading", { name: "Aoiさんからの招待だよ！" })).toBeVisible();
  // Sign-up carries the code (the inviter gets the intro); both come back here.
  await expect(
    visitor.getByRole("link", { name: "アカウントをつくってともだちになる" }),
  ).toHaveAttribute("href", new RegExp(`invite=${code}.*redirect=.*invite.*${code}`));
  await expect(visitor.getByRole("link", { name: "ログインしてともだちになる" })).toHaveAttribute(
    "href",
    new RegExp(`redirect=.*invite.*${code}`),
  );

  await visitor.goto("/invite/nosuchcode0");
  await expect(visitor.getByText("この招待リンクは使えないみたい")).toBeVisible();
  await context.close();
});

test.describe("on a phone", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
  });

  test("a friend invite link offers the app, on the same invite (#1596)", async ({
    page,
    request,
  }) => {
    const aoi = await createAccount(request, "Aoi");
    const code = await inviteCodeOf(request, aoi);

    await page.goto(`/invite/${code}`);
    await expect(page.getByRole("heading", { name: "Aoiさんからの招待だよ！" })).toBeVisible();
    await expect(page.getByRole("link", { name: "アプリで開く" })).toHaveAttribute(
      "href",
      `tokuly://invite/${code}`,
    );
  });
});

test("somebody who takes no friend requests: the refusal leads to the way that works", async ({
  page,
  me: _me,
  request,
}) => {
  const closed = await createAccount(request, "Closed");
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { friendRequestsFrom: "AUDIENCE_NOBODY" } },
    closed,
  );
  await page.goto(`/u/${closed.handle}`);
  await page.getByTestId("friend-button").click();
  await expect(
    page.getByText("知り合いなら、QRコードか招待リンクでともだちになれるよ。"),
  ).toBeVisible();
  await page.getByRole("button", { name: "QR・招待リンク" }).click();
  await expect(page).toHaveURL(/\/friends\?tab=invite/);
});

test("a minor's profile is one like any other: a stranger's request reaches them, and the follow is there at once", async ({
  page,
  me: _me,
  request,
}) => {
  const year = new Date().getFullYear();
  const teen = await createAccount(request, "Teen", { birthdate: `${year - 15}-04-02` });
  await page.goto(`/u/${teen.handle}`);
  await page.getByTestId("friend-button").click();
  await expect(page.getByTestId("friend-button")).toContainText("申請中");
  // Every age starts with the same settings: the account is not locked, so nobody is asked.
  await page.getByTestId("follow-button").click();
  await expect(page.getByTestId("follow-button")).toContainText("フォロー中");
  for (const [method, direction, count] of [
    ["FriendService/ListFriendRequests", "FRIEND_REQUEST_DIRECTION_INCOMING", 1],
    ["FollowService/ListFollowRequests", "FOLLOW_REQUEST_DIRECTION_INCOMING", 0],
  ] as const) {
    const { requests } = await rpc<{ requests?: unknown[] }>(
      request,
      `tokuly.social.v1.${method}`,
      { direction },
      teen,
    );
    expect(requests ?? []).toHaveLength(count);
  }
});
