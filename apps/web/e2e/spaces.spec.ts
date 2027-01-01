import type { APIRequestContext, Browser, Page, TestInfo } from "@playwright/test";
import { refusedKeepsFocus } from "./keyboard";
import { chromeArgs, fakeDevices } from "./machine-gate";
import { droppableConnection, holdAnswers, pushes } from "./races";
import {
  type Account,
  allowed,
  befriend,
  createAccount,
  createHangout,
  expect,
  needs,
  rpc,
  signInAs,
  test,
  withDevices,
} from "./support";

// Rooms and hangouts carry sound over LiveKit. Chrome's fake microphone (a beep) stands in for a
// real one and no permission prompt appears; the browser reports it as allowed, as it does once
// someone has allowed it (our explanation comes only before that).
test.use(
  withDevices({
    permissions: ["microphone"],
    // Rooms play as soon as someone enters, also in a browser nobody has tapped in yet.
    args: chromeArgs(...fakeDevices, "--autoplay-policy=no-user-gesture-required"),
  }),
);

// Two browsers enter the same LiveKit room in most of these tests.
test.setTimeout(90_000);

const SPACES = "tokuly.spaces.v1.SpaceService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const GROUP_ROOMS = "tokuly.spaces.v1.GroupRoomService";

interface Space {
  id: string;
  title: string;
  state: string;
}

/** A second person's browser, signed in, at the size of the running project. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account): Promise<Page> {
  const context = await browser.newContext({
    permissions: allowed(browser, "microphone"),
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: testInfo.project.use.timezoneId,
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await signInAs(page, account);
  return page;
}

/** A friend of `me` with a name of their own. */
async function friendOf(request: APIRequestContext, me: Account, name = "aoi"): Promise<Account> {
  const friend = await createAccount(request, name);
  await befriend(request, me, friend);
  return friend;
}

/** A room `host` opened through the API; the host is inside on the server and still has to connect. */
async function liveRoom(
  request: APIRequestContext,
  host: Account,
  fields: { title: string; audience?: string; tags?: string[] },
): Promise<Space> {
  const { space } = await rpc<{ space: Space }>(
    request,
    `${SPACES}/CreateSpace`,
    { audience: "SPACE_AUDIENCE_PUBLIC", ...fields },
    host,
  );
  return space;
}

/** Opens a live room's page and goes in (the host comes back to the stage, anyone else listens). */
async function enter(page: Page, space: Space): Promise<void> {
  await page.goto(`/spaces/${space.id}`);
  await page.getByTestId("join-room").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
}

const stage = (page: Page) => page.getByTestId("stage").getByTestId("stage-person");
const audience = (page: Page) => page.getByTestId("audience").getByTestId("audience-person");

// ───────────────────────────── Rooms ─────────────────────────────

test("opening a room from the hub: a friend finds it, listens in and sees the host on stage", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const friend = await friendOf(request, me);
  const title = `放課後トーク ${Date.now()}`;

  await page.goto("/me");
  await page.getByRole("link", { name: "ルーム", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "ルーム", level: 1 })).toBeVisible();
  await page.getByTestId("open-room").click();
  await page.getByLabel("なにを話す？").fill(title);
  await page.getByLabel("タグ").fill("#放課後 雑談");
  await page.getByRole("combobox", { name: "見られる人" }).click();
  await page.getByRole("option", { name: /^みんな/ }).click();
  await page.getByRole("button", { name: "ルームを開く！" }).click();

  // The host is in their room, on stage, with the microphone still off.
  await expect(page.getByTestId("live-room")).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(stage(page)).toHaveCount(1);
  await expect(stage(page).first()).toContainText("ホスト");
  await expect(page.getByTestId("voice-mic")).toHaveAttribute("aria-pressed", "false", {
    timeout: 20_000,
  });
  await page.getByTestId("voice-mic").click();
  await expect(page.getByTestId("voice-mic")).toHaveAttribute("aria-pressed", "true");

  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/spaces");
  // A friend is inside: the room leads the page, and the friend shows as being in a room.
  const card = theirs.getByTestId("space-card").filter({ hasText: title }).first();
  await expect(card).toContainText("LIVE", { timeout: 20_000 });
  await expect(card).toContainText("#放課後");
  await expect(theirs.getByTestId("together-room")).toContainText("me");
  await card.getByRole("link", { name: title }).click();

  // From outside: the stage is on show, the audience is not.
  await expect(stage(theirs)).toHaveCount(1);
  await expect(theirs.getByTestId("audience")).toHaveCount(0);
  await theirs.getByTestId("join-room").click();
  await expect(theirs.getByTestId("hand-toggle")).toBeVisible({ timeout: 20_000 });
  await expect(stage(theirs).first()).toContainText("me");
  await expect(stage(theirs).first()).toContainText("ホスト");
  // A listener gets no microphone.
  await expect(theirs.getByTestId("voice-mic")).toHaveCount(0);

  // The host sees who came in, and the head count follows.
  await expect(audience(page)).toHaveCount(1);
  await expect(audience(page).first()).toContainText("aoi");
  await expect(page.getByTestId("listener-count")).toContainText("2");
  await expect(theirs.getByTestId("listener-count")).toContainText("2");

  // The host's microphone reaches the listener.
  await expect(stage(theirs).first()).toHaveAttribute("data-mic", "on", { timeout: 20_000 });
  await theirs.context().close();
});

test("a raised hand is brought on stage: the listener becomes a speaker and can talk", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const listener = await createAccount(request, "ren");
  const space = await liveRoom(request, me, { title: "なんでも相談室" });
  await enter(page, space);
  const theirs = await browserOf(browser, testInfo, listener);
  await enter(theirs, space);

  await expect(audience(page)).toHaveCount(1);
  const before = await audience(page).first().boundingBox();
  await theirs.getByTestId("hand-toggle").click();
  await expect(theirs.getByTestId("hand-toggle")).toHaveAttribute("aria-pressed", "true");

  // The host sees the hand, in room that was there for it, and brings them up.
  const hands = page.getByTestId("hands");
  await expect(hands).toContainText("ren");
  expect((await audience(page).first().boundingBox())?.y).toBe(before?.y);
  await hands.getByRole("button", { name: "上げる" }).click();

  // Both see the new speaker on stage.
  await expect(stage(page)).toHaveCount(2);
  await expect(stage(theirs)).toHaveCount(2);
  await expect(stage(page).nth(1)).toContainText("ren");
  await expect(stage(page).nth(1)).toContainText("スピーカー");
  await expect(theirs.getByText("ステージに上がったよ！マイクをオンにして話そう")).toBeVisible();

  // The promotion reached the audio connection: the microphone opens and the host hears it.
  const mic = theirs.getByTestId("voice-mic");
  await expect(mic).toHaveAttribute("aria-pressed", "false");
  await mic.click();
  await expect(mic).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
  // Their microphone reaches the host (whose face lights up when they talk is up to LiveKit's timing).
  await expect(stage(page).nth(1)).toHaveAttribute("data-mic", "on", { timeout: 20_000 });

  // The host mutes them: their own button follows.
  await stage(page).nth(1).click();
  await page.getByRole("button", { name: "ミュートする" }).click();
  await expect(mic).toHaveAttribute("aria-pressed", "false");
  await expect(theirs.getByText(/ホストにミュートされたよ/)).toBeVisible();

  // And sends them back to the audience: the microphone is gone, the hand button is back.
  await stage(page).nth(1).click();
  await page.getByRole("button", { name: "オーディエンスにもどす" }).click();
  await expect(stage(page)).toHaveCount(1);
  await expect(theirs.getByTestId("hand-toggle")).toBeVisible();
  await expect(theirs.getByTestId("voice-mic")).toHaveCount(0);
  // Their microphone is off the connection, not just muted: nobody hears it any more.
  await expect(theirs.getByTestId("live-room")).toHaveAttribute("data-mic-published", "false");
  await expect(page.getByTestId("stage").locator('[data-mic="on"]')).toHaveCount(0);
  await expect(audience(page).filter({ hasText: "ren" })).not.toHaveAttribute("data-mic", "on");
  await theirs.context().close();
});

test("an invitation to the stage is a choice: decline it, then accept the next one", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const listener = await createAccount(request, "mio");
  const space = await liveRoom(request, me, { title: "ステージにおいでよ" });
  await enter(page, space);
  const theirs = await browserOf(browser, testInfo, listener);
  await enter(theirs, space);

  const before = await stage(theirs).first().boundingBox();
  await audience(page).first().click();
  await page.getByRole("button", { name: "ステージに招待する" }).click();
  const invite = theirs.getByTestId("stage-invite");
  await expect(invite).toBeVisible();
  expect((await stage(theirs).first().boundingBox())?.y).toBe(before?.y);
  await invite.getByRole("button", { name: "今はやめとく" }).click();
  await expect(invite).toHaveCount(0);
  await expect(stage(page)).toHaveCount(1);

  await audience(page).first().click();
  await page.getByRole("button", { name: "ステージに招待する" }).click();
  await theirs.getByTestId("stage-invite").getByRole("button", { name: "上がる！" }).click();
  await expect(stage(page)).toHaveCount(2);
  await expect(theirs.getByTestId("voice-mic")).toBeVisible();

  // The host makes them a co-host: they can now moderate too.
  await stage(page).nth(1).click();
  await page.getByRole("button", { name: "共同ホストにする" }).click();
  await expect(stage(theirs).nth(1)).toContainText("共同ホスト");
  await theirs.getByRole("button", { name: "その他" }).click();
  await expect(theirs.getByRole("menuitem", { name: "ピン留め" })).toBeVisible();
  await theirs.keyboard.press("Escape");
  await theirs.context().close();
});

test("an emoji burst floats up for everyone, and a pinned note shows at the top", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const listener = await createAccount(request, "sora");
  const space = await liveRoom(request, me, { title: "絵文字を投げる会" });
  await enter(page, space);
  const theirs = await browserOf(browser, testInfo, listener);
  await enter(theirs, space);

  await theirs.getByRole("button", { name: "👏を送る" }).click();
  // The sender sees their own at once; the host gets it over the realtime connection.
  await expect(theirs.getByTestId("space-reaction").first()).toContainText("👏");
  await expect(page.getByTestId("space-reaction").first()).toContainText("👏");

  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "ピン留め" }).click();
  await page.getByLabel("メモ").fill("今日のテーマは文化祭！");
  await page.getByLabel("リンク").fill("https://example.com/festival");
  const before = await stage(theirs).first().boundingBox();
  await page.getByRole("button", { name: "ピン留めする" }).click();
  const pin = theirs.getByTestId("room-pin");
  await expect(pin).toContainText("今日のテーマは文化祭！");
  // Whoever listens finds the stage where it was.
  expect((await stage(theirs).first().boundingBox())?.y).toBe(before?.y);
  await expect(pin.getByRole("link")).toHaveAttribute("href", "https://example.com/festival");
  await theirs.context().close();
});

test("the host removes a listener: they land on a clear notice and are not reconnected", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const listener = await createAccount(request, "kai");
  const space = await liveRoom(request, me, { title: "しずかにしてね" });
  await enter(page, space);
  const theirs = await browserOf(browser, testInfo, listener);
  await enter(theirs, space);

  await audience(page).first().click();
  await page.getByRole("button", { name: "退出させる" }).click();
  await page.getByRole("button", { name: "退出させる" }).last().click();

  const notice = theirs.getByTestId("exit-notice");
  await expect(notice).toHaveAttribute("data-reason", "removed");
  await expect(notice).toContainText("ルームから退出になったよ");
  await expect(audience(page)).toHaveCount(0);
  await expect(page.getByTestId("listener-count")).toContainText("1");
  // No way back in happens by itself: a while later they are still outside.
  await theirs.waitForTimeout(6000);
  await expect(notice).toBeVisible();
  await expect(theirs.getByTestId("small-player")).toHaveCount(0);
  await expect(page.getByTestId("listener-count")).toContainText("1");

  // Removed is not banned: they may come back in themselves.
  await notice.getByRole("button", { name: "もう一度入る" }).click();
  await expect(theirs.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(audience(page)).toHaveCount(1);

  // A ban is final: the room is gone for them, also after a reload.
  await audience(page).first().click();
  await page.getByRole("button", { name: "BANする" }).click();
  await page.getByRole("button", { name: "BANする" }).last().click();
  await expect(theirs.getByTestId("exit-notice")).toHaveAttribute("data-reason", "banned");
  await expect(theirs.getByTestId("exit-notice")).toContainText("このルームには入れなくなったよ");
  await expect(theirs.getByRole("button", { name: "もう一度入る" })).toHaveCount(0);
  await theirs.reload();
  await expect(theirs.getByText("もう見られないみたい")).toBeVisible();

  // The host finds them under "banned" and can lift it.
  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "BANした人" }).click();
  await expect(page.getByRole("dialog")).toContainText("kai");
  await page.getByRole("button", { name: "解除する" }).click();
  await expect(page.getByRole("dialog")).toContainText("BANした人はいないよ");
  await theirs.context().close();
});

test("a listener who keeps their online status private is counted, not named", async ({
  page,
  request,
  // `me` signs this browser in as a fresh account.
  me: _me,
  browser,
}, testInfo) => {
  const shy = await createAccount(request, "shy");
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { shareOnlineStatus: false } },
    shy,
  );
  const open = await createAccount(request, "yuu");
  const host = await createAccount(request, "host");
  const space = await liveRoom(request, host, { title: "こっそり聴ける部屋" });
  await rpc(request, `${SPACES}/JoinSpace`, { spaceId: space.id }, shy);
  await rpc(request, `${SPACES}/JoinSpace`, { spaceId: space.id }, open);

  // Another listener sees the one who shares, and only a number for the one who does not.
  await enter(page, space);
  await expect(page.getByTestId("listener-count")).toContainText("4");
  await expect(audience(page).filter({ hasText: "yuu" })).toHaveCount(1);
  await expect(page.getByTestId("audience")).not.toContainText("shy");
  await expect(page.getByTestId("hidden-count")).toHaveText("ほかに1人がこっそり聴いてるよ");

  // Moderators see everyone.
  const hosts = await browserOf(browser, testInfo, host);
  await enter(hosts, space);
  await expect(audience(hosts).filter({ hasText: "shy" })).toHaveCount(1);
  await expect(hosts.getByTestId("hidden-count")).toHaveCount(0);
  await hosts.context().close();
});

test("the mini player keeps the room going while moving around the app", async ({
  page,
  request,
  // `me` signs this browser in as a fresh account.
  me: _me,
  browser,
}, testInfo) => {
  const host = await createAccount(request, "hina");
  const space = await liveRoom(request, host, { title: "ながら聴きラジオ" });
  const hosts = await browserOf(browser, testInfo, host);
  await enter(hosts, space);
  await hosts.getByTestId("voice-mic").click();
  await enter(page, space);
  await expect(hosts.getByTestId("listener-count")).toContainText("2");

  // Out of the room's page: the pill takes over.
  await page.getByRole("link", { name: "ルームを小さくして一覧へ" }).click();
  await expect(page.getByRole("heading", { name: "ルーム", level: 1 })).toBeVisible();
  const pill = page.getByTestId("small-player");
  await expect(pill).toContainText("ながら聴きラジオ");
  await expect(pill).toHaveAttribute("data-phase", "connected");

  // Further away, on other features' pages, the room is still on.
  await page.getByRole("link", { name: "もどる" }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(pill).toBeVisible();
  await page.getByRole("link", { name: "ともだち", exact: true }).first().click();
  await expect(page).toHaveURL(/\/friends/);
  await expect(pill).toHaveAttribute("data-phase", "connected");
  await expect(hosts.getByTestId("listener-count")).toContainText("2");

  // The pill leads back into the room, where the page is the player again.
  await pill.getByRole("link", { name: "「ながら聴きラジオ」を開く" }).click();
  await expect(page.getByTestId("voice-leave")).toBeVisible();
  await expect(pill).toHaveCount(0);

  // And it can leave from anywhere.
  await page.getByRole("link", { name: "ルームを小さくして一覧へ" }).click();
  await pill.getByRole("button", { name: "退出する" }).click();
  await expect(pill).toHaveCount(0);
  await expect(hosts.getByTestId("listener-count")).toContainText("1");
  await hosts.context().close();
});

test("the host ends the room: listeners land on its summary", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const listener = await createAccount(request, "nagi");
  const space = await liveRoom(request, me, { title: "おわりの会" });
  await enter(page, space);
  const theirs = await browserOf(browser, testInfo, listener);
  await enter(theirs, space);

  // Leaving as the host asks what should become of the room.
  await page.getByTestId("voice-leave").click();
  await page.getByRole("button", { name: "ルームを終了する" }).click();
  await expect(page.getByTestId("ended-room")).toContainText("ホストがルームをおわりにしたよ");
  await expect(page.getByTestId("small-player")).toHaveCount(0);

  await expect(theirs.getByTestId("ended-room")).toContainText("おわりの会");
  await expect(theirs.getByText("ルームがおわったよ")).toBeVisible();
  await expect(theirs.getByTestId("small-player")).toHaveCount(0);
  // Who was on stage stays on record for the people who were there.
  await expect(theirs.getByText("いた人たち")).toBeVisible();

  // The host clears it from their history.
  await page.getByRole("button", { name: "削除" }).click();
  await page.getByRole("button", { name: "削除" }).last().click();
  await expect(page).toHaveURL(/\/spaces$/);
  await theirs.context().close();
});

test("a room that ends while it is read again does not show LIVE again", async ({
  page,
  server,
  request,
  me: _me,
}) => {
  const host = await createAccount(request, "host");
  const space = await liveRoom(request, host, { title: `すぐおわる会 ${Date.now()}` });
  const connection = await droppableConnection(page);
  await page.goto(`/spaces/${space.id}`);
  await expect(page.getByTestId("join-room")).toBeVisible({ timeout: 20_000 });

  // The connection drops; once the room's topic is back, the room is read again. That read is
  // answered now, while the room is live, and lands only after it ended.
  const reconnected = await connection.drop();
  let answered = () => {};
  const read = new Promise<void>((resolve) => (answered = resolve));
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await server.route(`**/api/${SPACES}/GetSpace`, async (route) => {
    if (!reconnected()) return route.continue();
    const response = await route.fetch();
    answered();
    await released;
    await route.fulfill({ response }).catch(() => {});
  });
  await read;
  await rpc(request, `${SPACES}/EndSpace`, { spaceId: space.id }, host);
  await expect(page.getByTestId("join-room")).toHaveCount(0, { timeout: 30_000 });

  // From now on the page notes whether the way in is ever drawn again, however briefly.
  await page.evaluate(() => {
    const seen = window as { joinBack?: boolean };
    new MutationObserver(() => {
      if (document.querySelector('[data-testid="join-room"]')) seen.joinBack = true;
    }).observe(document.body, { childList: true, subtree: true });
  });
  const landed = page.waitForEvent("requestfinished", (finished) =>
    finished.url().endsWith(`${SPACES}/GetSpace`),
  );
  release();
  await landed;
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => (window as { joinBack?: boolean }).joinBack)).toBe(undefined);
  await expect(page.getByTestId("join-room")).toHaveCount(0);
});

test("a scheduled room: a friend sets a reminder and is taken along when it starts", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await friendOf(request, me, "yuna");
  const title = `テスト前夜の勉強会 ${Date.now()}`;

  await page.goto("/spaces?tab=mine");
  await page.getByRole("button", { name: "ルームを予約する" }).first().click();
  await page.getByLabel("なにを話す？").fill(title);
  // The form proposes the next full hour on the account's clock.
  await expect(page.getByLabel("日にち")).not.toHaveValue("");
  await page.getByRole("button", { name: "予約する！" }).click();
  await expect(page.getByTestId("scheduled-room")).toContainText(title);
  await expect(page.getByTestId("scheduled-room")).toContainText(/今日|あした/);

  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/spaces");
  const card = theirs.getByTestId("space-card").filter({ hasText: title });
  await card.getByRole("button", { name: "はじまったら教えて" }).click();
  await expect(card.getByRole("button", { name: "リマインド中" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  // It is among "my reminders", and the room's own page knows too.
  await theirs.getByRole("button", { name: "リマインドしたのだけ" }).click();
  await expect(theirs.getByTestId("space-card").filter({ hasText: title })).toHaveCount(1);
  await theirs.getByRole("link", { name: title }).click();
  await expect(theirs.getByTestId("scheduled-room")).toContainText("1人がたのしみにしてるよ");

  // The host starts it: the friend's page turns into the live room, one tap from listening.
  await page.reload();
  await expect(page.getByTestId("reminder-count")).toHaveText("1人がたのしみにしてるよ");
  await page.getByRole("button", { name: "はじめる" }).click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(theirs.getByTestId("join-room")).toBeVisible();
  // The reminder arrived as a notification.
  await expect(async () => {
    const { notifications } = await rpc<{ notifications?: { kind: string }[] }>(
      request,
      "tokuly.notify.v1.InboxService/ListNotifications",
      {},
      friend,
    );
    expect(notifications?.map((entry) => entry.kind)).toContain("spaces.reminder");
  }).toPass({ timeout: 20_000 });
  await theirs.context().close();
});

test("an upcoming room can be changed and called off by its host", async ({
  page,
  request,
  me,
}) => {
  const { space } = await rpc<{ space: Space }>(
    request,
    `${SPACES}/ScheduleSpace`,
    {
      title: "まだ決まってない会",
      audience: "SPACE_AUDIENCE_FRIENDS",
      scheduledAt: new Date(Date.now() + 3 * 3_600_000).toISOString(),
    },
    me,
  );
  await page.goto("/spaces?tab=mine");
  const card = page.getByTestId("space-card").filter({ hasText: "まだ決まってない会" });
  await card.getByRole("button", { name: "編集" }).click();
  await page.getByLabel("なにを話す？").fill("修学旅行の作戦会議");
  await page.getByLabel("タグ").fill("#修学旅行");
  await page.getByRole("button", { name: "保存する" }).click();
  const renamed = page.getByTestId("space-card").filter({ hasText: "修学旅行の作戦会議" });
  await expect(renamed).toContainText("#修学旅行");

  await renamed.getByRole("button", { name: "中止する" }).click();
  await page.getByRole("button", { name: "中止する" }).last().click();
  // Called off: nothing is left to start or change, only to delete.
  await expect(renamed.getByRole("button", { name: "はじめる" })).toHaveCount(0);
  await expect(renamed.getByRole("button", { name: "削除" })).toBeVisible();
  const after = await rpc<{ space: Space }>(
    request,
    `${SPACES}/GetSpace`,
    { spaceId: space.id },
    me,
  );
  expect(after.space.state).toBe("SPACE_STATE_CANCELLED");
});

// ───────────────────────────── Rooms and chat calls ─────────────────────────────

/** The direct conversation of two friends. */
async function conversationOf(request: APIRequestContext, a: Account, b: Account): Promise<string> {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: b.userId },
    a,
  );
  return conversation.id;
}

test("by the keyboard alone: a hand whose raising is refused keeps the focus", async ({
  page,
  request,
  me: _,
  server,
}) => {
  needs(page, "microphone");
  const host = await createAccount(request, "host");
  await enter(page, await liveRoom(request, host, { title: "挙手" }));
  const hand = page.getByTestId("hand-toggle");
  await refusedKeepsFocus(page, server, `${SPACES}/SetHandRaised`, hand);
  await expect(hand).toHaveAttribute("aria-pressed", "false");
});

test("taking a chat call while on stage: one step says what is left, and the way back is offered after it", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const host = await createAccount(request, "host");
  const caller = await friendOf(request, me, "kana");
  const conversationId = await conversationOf(request, caller, me);
  const space = await liveRoom(request, host, { title: "通話とルーム" });
  await enter(page, space);
  await page.getByTestId("hand-toggle").click();
  await expect(page.getByTestId("hand-toggle")).toHaveAttribute("aria-pressed", "true");
  await rpc(request, `${SPACES}/InviteToStage`, { spaceId: space.id, userId: me.userId }, host);
  const mic = page.getByTestId("voice-mic");
  await mic.click();
  await expect(mic).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
  await expect(page.getByTestId("live-room")).toHaveAttribute("data-mic-published", "true");

  const theirs = await browserOf(browser, testInfo, caller);
  await theirs.goto(`/chat/${conversationId}`);
  await theirs.getByRole("button", { name: "音声通話" }).click();
  const ringing = page.getByTestId("incoming-call");
  await ringing.getByRole("button", { name: "応答する" }).click();
  const ask = page.getByRole("dialog");
  await expect(ask).toContainText("「通話とルーム」から退出する？");
  // Not now: the room goes on, and the call still rings.
  await ask.getByRole("button", { name: "キャンセル" }).click();
  await expect(ringing).toBeVisible();
  await expect(mic).toHaveAttribute("aria-pressed", "true");
  await ringing.getByRole("button", { name: "応答する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "ぬけて通話する" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();

  // Never in two at once: the private call does not reach the stage, and the room knows they left.
  await expect(page.getByTestId("live-room")).not.toHaveAttribute("data-mic-published");
  await expect(async () => {
    const { participants } = await rpc<{ participants?: { user: { id: string } }[] }>(
      request,
      `${SPACES}/ListParticipants`,
      { spaceId: space.id, filter: "PARTICIPANT_FILTER_STAGE" },
      host,
    );
    expect(participants?.map((entry) => entry.user.id)).toEqual([host.userId]);
  }).toPass({ timeout: 10_000 });

  // The call ends: one tap leads back in.
  await expect(theirs.getByTestId("call-screen")).toBeVisible();
  await theirs.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
  await expect(page.getByText("通話がおわったよ。「通話とルーム」にもどる？")).toBeVisible();
  await expect(page.getByText("通話が終了したよ")).toHaveCount(0);
  await page.getByRole("button", { name: "もどる", exact: true }).click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await theirs.context().close();
});

test("joining a room during a chat call asks first, and ends the call only when agreed", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const host = await createAccount(request, "host");
  const friend = await friendOf(request, me, "yui");
  const conversationId = await conversationOf(request, friend, me);
  const space = await liveRoom(request, host, { title: `通話中に見つけた部屋 ${Date.now()}` });

  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/friends");
  await page.goto(`/chat/${conversationId}`);
  await page.getByRole("button", { name: "音声通話" }).click();
  await theirs.getByTestId("incoming-call").getByRole("button", { name: "応答する" }).click();
  await expect(page.getByTestId("call-status")).not.toHaveText("呼び出し中…", { timeout: 20_000 });
  await page.getByRole("button", { name: "小さくする" }).click();
  await expect(page.getByTestId("small-player")).toBeVisible();

  // Over to the room without leaving the app (a reload would end the call by itself).
  // A phone's conversation hides the tab bar: back to the chat list first.
  const toChats = page.locator('a[href="/chat"]').filter({ visible: true });
  if ((await toChats.count()) > 0) await toChats.first().click();
  await page.getByRole("link", { name: "じぶん", exact: true }).filter({ visible: true }).click();
  await page.getByRole("link", { name: "ルーム", exact: true }).first().click();
  await page.getByRole("link", { name: space.title }).click();
  await page.getByTestId("join-room").click();

  const ask = page.getByRole("dialog");
  await expect(ask).toContainText("いまの通話からぬける？");
  // Not now: the call goes on and the room waits.
  await ask.getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByTestId("small-player")).toBeVisible();
  await expect(page.getByTestId("join-room")).toBeVisible();

  await page.getByTestId("join-room").click();
  await page.getByRole("dialog").getByRole("button", { name: "ぬけてルームに入る" }).click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("small-player")).toHaveCount(0);
  await expect(theirs.getByTestId("call-screen")).toHaveCount(0);
  await theirs.context().close();
});

// ───────────────────────────── たまり場 ─────────────────────────────

test("a たまり場 shows who is inside: created, joined by a friend, entered and left", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const friend = await friendOf(request, me, "rio");

  await page.goto("/spaces?tab=hangouts");
  await page
    .getByTestId("nothing-hangouts")
    .getByRole("button", { name: "たまり場をつくる" })
    .click();
  // The group's own form, with everything a たまり場 is made with switched on.
  const form = page.getByRole("dialog");
  for (const name of ["入る前にきく", "リンクはともだちだけ", "オーナーがグループをなくせる"])
    await expect(form.getByRole("switch", { name })).toBeChecked();
  await form.getByLabel("グループ名").fill("いつメン");
  await form.getByRole("button", { name: "ともだちを入れる" }).click();
  await page.getByRole("button", { name: /rio/ }).click();
  await page.getByRole("button", { name: "これでOK" }).click();
  await form.getByRole("button", { name: "たまり場をつくる" }).click();
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]+\?panel=info/);
  await expect(page.getByTestId("hangout-room")).toContainText("今はだれもいないよ");
  await expect(page.getByTestId("asked-list")).toContainText("rio");
  const hangoutId = new URL(page.url()).pathname.split("/").pop() as string;

  // The friend finds the invitation (counted on the tab) and joins the group.
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/spaces");
  await expect(theirs.getByRole("tab", { name: /たまり場/ })).toContainText("1", {
    timeout: 20_000,
  });
  await theirs.getByRole("tab", { name: /たまり場/ }).click();
  const invitation = theirs.getByTestId("hangout-invitations");
  await expect(invitation).toContainText("いつメン");
  await invitation.getByRole("button", { name: "入る！" }).click();
  const card = theirs.getByTestId("hangout-card").filter({ hasText: "いつメン" });
  await expect(card).toContainText("今はだれもいないよ");
  await expect(page.getByTestId("member-list")).toContainText("rio");
  await expect(page.getByTestId("asked-list")).toHaveCount(0);

  // `me` opens the room: the friend's list says so without a reload.
  await expect(page.getByText("入るとマイクがONになるよ")).toBeVisible();
  await page.getByTestId("join-hangout").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("voice-mic")).toHaveAttribute("aria-pressed", "true");
  await expect(card).toContainText("今1人いるよ");

  // On the group's page the friend sees who it is, and on the discover tab too.
  await card.click();
  await expect(theirs.getByTestId("hangout-inside")).toContainText("me");
  await theirs.getByTestId("join-hangout").click();
  await expect(theirs.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("hangout-inside-count")).toHaveText("今2人いるよ");
  await expect(page.getByTestId("hangout-inside")).toContainText("rio");
  // Everyone in a hangout talks: the friend's microphone reaches `me`.
  await expect(
    page.getByTestId("hangout-inside").getByTestId("voice-tile").filter({ hasText: "rio" }),
  ).toHaveAttribute("data-mic", "on", { timeout: 20_000 });

  await theirs.getByTestId("voice-leave").click();
  await expect(page.getByTestId("hangout-inside-count")).toHaveText("今1人いるよ");
  await theirs.goto("/spaces");
  await expect(theirs.getByTestId("together-hangout")).toContainText("いつメン");

  // Every address a hangout had leads to the group's page.
  for (const path of ["/hangouts/", "/spaces/hangouts/"]) {
    await theirs.goto(path + hangoutId);
    await expect(theirs).toHaveURL(new RegExp(`/chat/${hangoutId}\\?panel=info$`));
    await expect(theirs.getByTestId("hangout-inside")).toContainText("me");
  }
  await theirs.context().close();
});

test("from a room into a hangout: one step says what is left, then talking, another speaker, muted and out", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const friend = await friendOf(request, me, "rio");
  const host = await createAccount(request, "host");
  const space = await liveRoom(request, host, { title: "きいてる部屋" });
  const hangoutId = await createHangout(request, me, { name: "いつメン", asked: [friend] });
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto(`/spaces/hangouts/${hangoutId}`);
  await theirs.getByTestId("join-hangout").click();
  await expect(theirs.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });

  await enter(page, space);
  await page.getByRole("link", { name: "ルームを小さくして一覧へ" }).click();
  await page.getByRole("tab", { name: /たまり場/ }).click();
  await page.getByTestId("hangout-card").filter({ hasText: "いつメン" }).click();
  await page.getByTestId("join-hangout").click();
  const ask = page.getByRole("dialog");
  await expect(ask).toContainText("「きいてる部屋」から退出する？");
  // Not now: the room is still the one they are in, and nobody saw them in the hangout.
  await ask.getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByTestId("join-hangout")).toBeVisible();
  await expect(page.getByTestId("small-player")).toContainText("きいてる部屋");
  await expect(theirs.getByTestId("hangout-inside-count")).toHaveText("今1人いるよ");

  await page.getByTestId("join-hangout").click();
  await page.getByRole("dialog").getByRole("button", { name: "ぬけてたまり場に入る" }).click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("small-player")).toHaveCount(0);
  const mine = theirs
    .getByTestId("hangout-inside")
    .getByTestId("voice-tile")
    .filter({ hasText: "me" });
  await expect(mine).toHaveAttribute("data-mic", "on", { timeout: 20_000 });
  await expect(async () => {
    const { participants } = await rpc<{ participants?: { user?: { id: string } }[] }>(
      request,
      `${SPACES}/ListParticipants`,
      { spaceId: space.id, filter: "PARTICIPANT_FILTER_AUDIENCE" },
      host,
    );
    expect(participants ?? []).toHaveLength(0);
  }).toPass({ timeout: 10_000 });

  // Another speaker, while talking: the choice stays when the dialog opens again.
  const devices = async () => {
    await page.getByRole("button", { name: "マイクとスピーカー" }).click();
    return page.getByRole("combobox", { name: "スピーカー" });
  };
  const speaker = await devices();
  if (browser.browserType().name() === "webkit") {
    // It plays a call on the device's own speaker alone: that is said, and no choice is offered that fails.
    await expect(page.getByText("音はデバイスで決めたスピーカーから出るよ")).toBeVisible();
    await expect(speaker).toHaveCount(0);
  } else {
    await speaker.click();
    const other = page.getByRole("option").last();
    const chosen = (await other.textContent()) ?? "";
    await other.click();
    await expect(speaker).toContainText(chosen);
    await page.keyboard.press("Escape");
    await expect(await devices()).toContainText(chosen);
  }
  await page.keyboard.press("Escape");
  await expect(mine).toHaveAttribute("data-mic", "on");

  await page.getByTestId("voice-mic").click();
  await expect(page.getByTestId("voice-mic")).toHaveAttribute("aria-pressed", "false");
  await expect(mine).not.toHaveAttribute("data-mic");
  await page.getByTestId("voice-leave").click();
  await expect(theirs.getByTestId("hangout-inside-count")).toHaveText("今1人いるよ");
  await theirs.context().close();
});

test("a group's owner renames it and removes a member, who is cut off at once", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await friendOf(request, me, "taku");
  const hangoutId = await createHangout(request, me, {
    name: "部室",
    emoji: "🎸",
    asked: [friend],
  });

  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto(`/spaces/hangouts/${hangoutId}`);
  await theirs.getByTestId("join-hangout").click();
  await expect(theirs.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });

  await page.goto(`/spaces/hangouts/${hangoutId}`);
  await expect(page.getByTestId("hangout-inside")).toContainText("taku");
  await page.getByRole("button", { name: "グループ名を変更" }).click();
  await page.getByRole("textbox", { name: "グループ名" }).fill("軽音部の部室");
  await page.getByRole("textbox", { name: "グループ名" }).press("Enter");
  await expect(page.getByTestId("conversation-title")).toContainText("軽音部の部室");
  await expect(theirs.getByTestId("conversation-title")).toContainText("軽音部の部室");

  await page.getByRole("button", { name: "takuのメニュー" }).click();
  await page.getByRole("menuitem", { name: "退出させる" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "退出させる" }).click();
  await expect(page.getByTestId("member-list")).not.toContainText("taku");

  // They are out of the group and of its room, and nothing tries to get back in.
  await expect(theirs.getByTestId("gone")).toBeVisible();
  await expect(theirs.getByTestId("voice-leave")).toHaveCount(0);
  await expect(theirs.getByTestId("small-player")).toHaveCount(0);
  await expect(page.getByTestId("hangout-room")).toContainText("今はだれもいないよ");
  await theirs.context().close();
});

/** A group `owner` made as it always was made: nobody asked first, and none of the three settings. */
const plainGroup = async (
  request: APIRequestContext,
  owner: Account,
  name: string,
  ...others: Account[]
) => {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name, memberIds: others.map(({ userId }) => userId) },
    owner,
  );
  return conversation.id;
};

test("every group has its voice room, on the group's page, with the bar at its foot once inside", async ({
  page,
  request,
  me,
}, testInfo) => {
  needs(page, "microphone");
  const friend = await friendOf(request, me, "rio");
  const groupId = await plainGroup(request, me, "放課後メンバー", friend);
  await page.goto(`/chat/${groupId}?panel=info`);
  await page.getByTestId("join-hangout").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("hangout-inside")).toContainText("あなた");
  await page.screenshot({ path: testInfo.outputPath("inside.png") });
  await page.getByTestId("voice-leave").click();
  await expect(page.getByTestId("join-hangout")).toBeVisible();
});

test("the owner of any group sets its three settings, and closes it for everyone once told that the messages go", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await friendOf(request, me, "rio");
  const groupId = await plainGroup(request, me, "放課後メンバー", friend);
  await page.goto(`/chat/${groupId}?panel=info`);
  const settings = page.getByTestId("group-settings");
  const close = page.getByRole("button", { name: "グループをなくす" });
  await expect(close).toHaveCount(0);
  for (const name of ["入る前にきく", "リンクはともだちだけ", "オーナーがグループをなくせる"]) {
    const setting = settings.getByRole("switch", { name });
    await expect(setting).not.toBeChecked();
    await setting.click();
    await expect(setting).toBeChecked();
  }
  await page.reload();
  for (const name of ["入る前にきく", "リンクはともだちだけ", "オーナーがグループをなくせる"])
    await expect(settings.getByRole("switch", { name })).toBeChecked();

  // A member has none of them, and no way to close it.
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto(`/chat/${groupId}?panel=info`);
  await expect(theirs.getByTestId("group-rooms")).toBeVisible();
  await expect(theirs.getByTestId("group-settings")).toHaveCount(0);
  await expect(theirs.getByRole("button", { name: "グループをなくす" })).toHaveCount(0);

  await close.click();
  const ask = page.getByRole("dialog").last();
  await expect(ask).toContainText("みんなのメッセージもぜんぶ消えて");
  await ask.getByRole("button", { name: "グループをなくす" }).click();
  await expect(page).toHaveURL(/\/chat$/);
  await expect(theirs.getByTestId("gone")).toBeVisible();
  await theirs.context().close();
});

// A read answered before a push and landing after it does not undo the push
// (`docs/domains/realtime.md#client-contract`, rule 2): a hangout the person was taken out
// of does not come back with who is in it.

/** A hangout `owner` made with `me` in it, as a member. */
async function hangoutWith(request: APIRequestContext, me: Account, name: string) {
  const owner = await friendOf(request, me, "kai");
  const hangoutId = await createHangout(request, owner, { name, emoji: "🛹", asked: [me] });
  return { owner, hangoutId };
}

test("a hangout the person is taken out of while its page loads does not come back", async ({
  page,
  request,
  me,
  server,
}) => {
  const { owner, hangoutId } = await hangoutWith(request, me, "スケボー部");
  const connected = await pushes(page);
  const aboutTheHangout = await pushes(page, hangoutId);
  const read = await holdAnswers(server, `${GROUP_ROOMS}/GetGroupRoom`);

  await page.goto(`/spaces/hangouts/${hangoutId}`);
  // Every read of the hangout has its answer while the person is still in it.
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  await rpc(
    request,
    `${CONVERSATIONS}/RemoveMember`,
    { conversationId: hangoutId, userId: me.userId },
    owner,
  );
  await expect.poll(aboutTheHangout).toBeGreaterThan(0);

  await read.release();
  await expect(page.getByTestId("gone")).toBeVisible();
  await expect(page.getByTestId("group-rooms")).toHaveCount(0);
});

test("a hangout the person is taken out of while the list loads stays off it", async ({
  page,
  request,
  me,
  server,
}) => {
  const { owner, hangoutId } = await hangoutWith(request, me, "放課後の屋上");
  const connected = await pushes(page);
  const aboutTheHangout = await pushes(page, hangoutId);
  const read = await holdAnswers(server, `${GROUP_ROOMS}/ListGroupRooms`);

  await page.goto("/spaces?tab=hangouts");
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  await rpc(
    request,
    `${CONVERSATIONS}/RemoveMember`,
    { conversationId: hangoutId, userId: me.userId },
    owner,
  );
  await expect.poll(aboutTheHangout).toBeGreaterThan(0);

  await read.release();
  await expect(
    page.getByTestId("nothing-hangouts").getByRole("button", { name: "たまり場をつくる" }),
  ).toBeVisible();
  await expect(page.getByText("放課後の屋上")).toHaveCount(0);
});
