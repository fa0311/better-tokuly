import fs from "node:fs";
import type { APIRequestContext, Browser, Page, TestInfo } from "@playwright/test";
import { createCommunity, createThread, firstChannelId, join } from "./communities";
import { fakeDevices, plainArgs } from "./machine-gate";
import type { Server } from "./server";
import {
  type Account,
  allowed,
  befriend,
  createAccount,
  createHangout,
  expect,
  needs,
  rpc,
  saved,
  signInAs,
  test,
  withDevices,
} from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel, type Video } from "./videos";

// Who is together right now: one list in ルーム and one row over the conversations, whatever the kind
// of place, and one form that starts any of them.

test.use(
  withDevices({
    permissions: ["microphone"],
    args: plainArgs(...fakeDevices, "--autoplay-policy=no-user-gesture-required"),
  }),
);
test.setTimeout(180_000);

const SPACES = "tokuly.spaces.v1.SpaceService";
const STUDY = "tokuly.school.v1.StudyRoomService";
const PARTIES = "tokuly.video.v1.WatchPartyService";

/** `account`'s own browser, signed in, on `path`. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account, path: string) {
  const page = await browser.newPage({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    permissions: allowed(browser, "microphone"),
  });
  await signInAs(page, account);
  await page.goto(path);
  return page;
}

/** A group of `owner` and `member` in which `owner` started a call. */
async function groupCall(
  request: APIRequestContext,
  browser: Browser,
  testInfo: TestInfo,
  owner: Account,
  member: Account,
) {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "通話の班", memberIds: [member.userId] },
    owner,
  );
  const page = await browserOf(browser, testInfo, owner, `/chat/${conversation.id}`);
  await page.getByRole("button", { name: "音声通話" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
  return page;
}

/** A published video of `owner`, which needs a channel first. */
async function videoOf(request: APIRequestContext, owner: Account, title: string): Promise<Video> {
  await makeVideoChannel(request, owner, owner.displayName);
  const file = makeTestVideo("together", { width: 320, height: 180, seconds: 2 });
  try {
    return await makeVideo(request, owner, file, title);
  } finally {
    fs.rmSync(file, { force: true });
  }
}

/** `friend` in a study room and a party and with a hangout, and a friend in a room; `me` may enter all. */
async function everywhere(request: APIRequestContext, friend: Account, me: Account) {
  const hangoutId = await createHangout(request, friend, { name: "いつメン", asked: [me] });
  await rpc(
    request,
    `${STUDY}/CreateStudyRoom`,
    { title: "テスト前", audience: "ROOM_AUDIENCE_FRIENDS" },
    friend,
  );
  const video = await videoOf(request, friend, "文化祭のまとめ");
  const { session } = await rpc<{ session: { party: { id: string } } }>(
    request,
    `${PARTIES}/CreateParty`,
    { videoId: video.id },
    friend,
  );
  await rpc(
    request,
    `${PARTIES}/InviteToParty`,
    { partyId: session.party.id, userIds: [me.userId] },
    friend,
  );
  // Another friend's, as one is in one place with sound at a time; last, as a room whose host does
  // not connect to it is closed after a while.
  const host = await createAccount(request, "kai");
  await befriend(request, me, host);
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    `${SPACES}/CreateSpace`,
    { title: "夜のラジオ", audience: "SPACE_AUDIENCE_FRIENDS" },
    host,
  );
  return { spaceId: space.id, hangoutId };
}

const KINDS = {
  room: "夜のラジオ",
  hangout: "いつメン",
  study: "テスト前",
  party: "文化祭のまとめ",
};

const card = (page: Page, kind: keyof typeof KINDS) => page.getByTestId(`together-${kind}`);

test("every kind of place a friend is in is one list, over the conversations too, and one press joins", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await createAccount(request, "sora");
  await befriend(request, me, friend);
  const { hangoutId } = await everywhere(request, friend, me);
  // Inside a hangout is who hears it.
  const theirs = await browserOf(browser, testInfo, friend, `/spaces/hangouts/${hangoutId}`);
  await theirs.getByTestId("join-hangout").click();
  await expect(theirs.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });

  await page.goto("/chat");
  for (const kind of Object.keys(KINDS)) {
    await expect(page.getByTestId(`now-${kind}`)).toContainText(kind === "room" ? "kai" : "sora", {
      timeout: 20_000,
    });
  }
  await page.getByTestId("now-study").click();
  await expect(page).toHaveURL(/\/spaces\?kind=study$/);
  await expect(card(page, "study")).toContainText(KINDS.study);
  await expect(card(page, "room")).toHaveCount(0);

  const chips = page.getByRole("radiogroup", { name: "どんなところ？" });
  await chips.getByRole("radio", { name: "すべて" }).click();
  for (const [kind, title] of Object.entries(KINDS) as [keyof typeof KINDS, string][]) {
    await expect(card(page, kind)).toContainText(title);
    await expect(card(page, kind)).toContainText(kind === "room" ? "kai" : "sora");
  }

  await card(page, "study").getByTestId("together-join").click();
  await expect(page.getByRole("list", { name: /^いる人/ }).getByRole("listitem")).toHaveCount(2);
  await page.goBack();
  await card(page, "party").getByTestId("together-join").click();
  await expect(page.getByTestId("party-room")).toBeVisible();
  await page.goBack();
  await card(page, "room").getByTestId("together-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("voice-leave").click();
  await page.goto("/spaces");
  await card(page, "hangout").getByTestId("together-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 });
  await theirs.context().close();
});

test("a group's call is in the list for its members, and one press joins it", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const friend = await createAccount(request, "sora");
  await befriend(request, me, friend);
  const theirs = await groupCall(request, browser, testInfo, friend, me);
  await page.goto("/chat");
  await page.getByTestId("now-call").click();
  const call = page.getByTestId("together-call");
  await expect(call).toContainText("通話の班");
  await expect(call).toContainText("sora");
  await call.getByTestId("together-join").click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
  await expect(page.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });
  await theirs.context().close();
});

test("a card's address alone joins nothing", async ({ page, request, me }) => {
  const friend = await createAccount(request, "sora");
  await befriend(request, me, friend);
  const { spaceId } = await everywhere(request, friend, me);
  await page.goto("/spaces");
  await card(page, "room").getByRole("link", { name: KINDS.room, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/spaces/${spaceId}$`));
  await expect(page.getByTestId("join-room")).toBeVisible();
});

/** The read each place's page waits for before it knows whether it can be joined. */
const READ = {
  room: "GetSpace",
  hangout: "GetGroupRoom",
  study: "GetStudyRoom",
  party: "PreviewParty",
};

/** Keeps `read` from being answered until what it gives back is called. */
async function heldBack({ page, route }: Server, read: string) {
  let answer = () => {};
  const answered = new Promise<void>((resolve) => {
    answer = resolve;
  });
  const url = new RegExp(`/${read}(\\?|$)`);
  const asked = page.waitForRequest(url);
  await route(url, async (asking) => {
    await answered;
    await asking.fallback();
  });
  return { asked, answer };
}

test("a press to join is held for as long as the place takes to open, and not once it was left", async ({
  page,
  server,
  request,
  me,
}) => {
  const friend = await createAccount(request, "sora");
  await befriend(request, me, friend);
  await everywhere(request, friend, me);
  const inside = {
    study: () =>
      expect(page.getByRole("list", { name: /^いる人/ }).getByRole("listitem")).toHaveCount(2),
    party: () => expect(page.getByTestId("party-room")).toBeVisible(),
    room: () => expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 20_000 }),
  };
  await page.clock.install();
  // Left while it opens: its own page, opened later, joins nothing.
  await page.goto("/spaces");
  const left = await heldBack(server, READ.study);
  await card(page, "study").getByTestId("together-join").click();
  await left.asked;
  await page.goBack();
  left.answer();
  await card(page, "study").getByRole("link", { name: KINDS.study, exact: true }).click();
  await expect(page.getByRole("button", { name: "入る", exact: true })).toBeVisible();

  for (const kind of ["study", "party", "room"] as const) {
    await page.goto("/spaces");
    const held = await heldBack(server, READ[kind]);
    await card(page, kind).getByTestId("together-join").click();
    await held.asked;
    await page.clock.fastForward(60_000);
    held.answer();
    await inside[kind]();
  }
});

test("a friend who hides being online leads nobody to somebody else's room", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "sora");
  const host = await createAccount(request, "host");
  await befriend(request, me, friend);
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    `${SPACES}/CreateSpace`,
    { title: "ひろば", audience: "SPACE_AUDIENCE_PUBLIC" },
    host,
  );
  await rpc(request, `${SPACES}/JoinSpace`, { spaceId: space.id }, friend);
  await page.goto("/spaces");
  await expect(card(page, "room")).toContainText("ひろば");
  await page.goto("/chat");
  await expect(page.getByTestId("now-room")).toContainText("sora");

  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { shareOnlineStatus: false } },
    friend,
  );
  await page.reload();
  await expect(page.getByTestId("free-row")).toBeVisible();
  await expect(page.getByTestId("now-room")).toHaveCount(0);
  await page.goto("/spaces");
  await expect(page.getByTestId("together")).toContainText("今はだれも");
});

test("a followed thread with news is over the conversations until it is read", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "sora");
  const community = await createCommunity(request, owner);
  await join(request, community, owner, me);
  const channelId = await firstChannelId(request, community, owner);
  const thread = await createThread(request, channelId, owner, "文化祭の出し物");
  await page.goto(`/g/${community.handle}/t/${thread.shortId}`);
  await saved(page, "SetThreadFollow", () =>
    page.getByRole("button", { name: "フォローする" }).click(),
  );
  await page.goto("/chat");
  await expect(page.getByTestId("free-row")).toBeVisible();
  await expect(page.getByTestId("now-threads")).toHaveCount(0);

  await rpc(
    request,
    "tokuly.community.v1.CommunityBoardService/CreateReply",
    { threadId: thread.id, body: "たこ焼きがいい！" },
    owner,
  );
  // No push says so: the row asks again while it is looked at.
  await expect(page.getByTestId("now-threads")).toContainText("新しい返信", { timeout: 45_000 });
  await page.getByTestId("now-threads").click();
  await expect(page).toHaveURL(/\/communities/);
  // A notification may say the reply too: it is read once the thread itself has it on the screen.
  await saved(page, "MarkRead", () =>
    page
      .getByRole("link", { name: /文化祭の出し物/ })
      .first()
      .click(),
  );
  await expect(page.getByTestId("community-reply")).toContainText("たこ焼きがいい！");
  await page.goto("/chat");
  await expect(page.getByTestId("free-row")).toBeVisible();
  await expect(page.getByTestId("now-threads")).toHaveCount(0);
});

test("one form starts any kind, and keeps what was written while another is looked at", async ({
  page,
  request,
  me,
}) => {
  const video = await videoOf(request, me, `わたしの動画 ${Date.now()}`);
  const form = page.getByRole("dialog", { name: "いっしょに何する？" });
  const open = async () => {
    await page.goto("/spaces");
    await page.getByTestId("open-room").click();
  };
  const choose = (kind: string) => form.getByTestId(`start-${kind}`).click();

  await open();
  await form.getByLabel("なにを話す？").fill("放課後トーク");
  await choose("study");
  await form.getByLabel("部屋のなまえ").fill("もくもく");
  await choose("room");
  await expect(form.getByLabel("なにを話す？")).toHaveValue("放課後トーク");
  await form.getByRole("button", { name: "ルームを開く！" }).click();
  await expect(page.getByTestId("live-room")).toBeVisible();
  await page.getByTestId("voice-leave").click({ timeout: 20_000 });

  await open();
  await choose("hangout");
  await form.getByLabel("グループ名").fill("いつメン");
  await form.getByRole("button", { name: "たまり場をつくる" }).click();
  await expect(page).toHaveURL(/\/chat\/.+\?panel=info/);

  await open();
  await choose("study");
  await form.getByLabel("部屋のなまえ").fill("もくもく");
  await form.getByRole("button", { name: "つくって入る" }).click();
  await expect(page).toHaveURL(/\/school\/rooms\/.+/);

  await open();
  await choose("party");
  await expect(form.getByTestId("party-start")).toBeDisabled();
  await form.getByRole("searchbox").fill(video.title);
  await form.getByTestId("pick-video").filter({ hasText: video.title }).click();
  await form.getByTestId("party-start").click();
  await expect(page.getByTestId("party-room")).toBeVisible();
  // Nobody else is in it yet: a page read again finds its party still on.
  await page.reload();
  await expect(page.getByTestId("party-room")).toBeVisible();
});

test("a study room and a watch party start from a group's page with everybody in it asked", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  test.slow();
  const friend = await createAccount(request, "rio");
  await befriend(request, me, friend);
  const video = await videoOf(request, me, `みんなで見る ${Date.now()}`);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [friend.userId] },
    me,
  );
  const form = page.getByRole("dialog", { name: "いっしょに何する？" });
  const start = async (kind: string) => {
    await page.goto(`/chat/${conversation.id}?panel=info`);
    await page.getByTestId(`group-starts-${kind}`).click();
    await expect(form.getByTestId("start-from-group")).toContainText("放課後メンバー");
    // Only what a group does besides its own voice room.
    await expect(form.getByTestId("start-room")).toHaveCount(0);
    await expect(form.getByTestId("start-hangout")).toHaveCount(0);
  };
  const theirs = await browserOf(browser, testInfo, friend, "/spaces");

  await start("studyRoom");
  await form.getByLabel("部屋のなまえ").fill("もくもく");
  await page.screenshot({ path: testInfo.outputPath("study-room.png") });
  await form.getByRole("button", { name: "つくって入る" }).click();
  await expect(page).toHaveURL(/\/school\/rooms\/.+/);
  await expect(card(theirs, "study")).toContainText("もくもく", { timeout: 40_000 });
  // Whoever is in the group finds it on the group's page too, and gets in from there.
  await theirs.goto(`/chat/${conversation.id}?panel=info`);
  const rooms = theirs.getByTestId("group-rooms");
  await expect(rooms.getByTestId("together-study")).toContainText("もくもく");
  await expect(rooms.getByTestId("together-party")).toHaveCount(0);

  await start("party");
  await form.getByRole("searchbox").fill(video.title);
  await form.getByTestId("pick-video").filter({ hasText: video.title }).click();
  await page.screenshot({ path: testInfo.outputPath("party.png") });
  await form.getByTestId("party-start").click();
  await expect(page.getByTestId("party-room")).toBeVisible();
  // A party is listed for whoever was asked to it, and for nobody else.
  await theirs.reload();
  await expect(rooms.getByTestId("together-party")).toContainText(video.title);
  await expect(rooms.getByTestId("group-starts-party")).toBeVisible();
  await rooms.scrollIntoViewIfNeeded();
  await theirs.screenshot({ path: testInfo.outputPath("group-page.png") });
  await theirs.goto("/spaces");
  await expect(card(theirs, "party")).toContainText(video.title);
  await theirs.goto(`/chat/${conversation.id}?panel=info`);
  await rooms.getByTestId("together-party").getByTestId("together-join").click();
  await expect(theirs.getByTestId("party-room")).toBeVisible();
  // Another group of the same people has nothing running.
  const other = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "べつのグループ", memberIds: [friend.userId] },
    me,
  );
  await theirs.goto(`/chat/${other.conversation.id}?panel=info`);
  await expect(rooms.getByTestId("group-starts-party")).toBeVisible();
  await expect(rooms.getByTestId("together-party")).toHaveCount(0);
  await theirs.context().close();
});

test("what one started or was asked into is found with no friend inside, alone and after leaving", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  test.slow();
  // `rio` is in the group by the friend of both: no friend of mine.
  const [mate, rio] = [await createAccount(request, "mate"), await createAccount(request, "rio")];
  await befriend(request, me, mate);
  await befriend(request, mate, rio);
  const video = await videoOf(request, me, `みんなで見る ${Date.now()}`);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [mate.userId] },
    me,
  );
  await rpc(
    request,
    "tokuly.chat.v1.ConversationService/AddMembers",
    { conversationId: conversation.id, userIds: [rio.userId] },
    mate,
  );
  const groupId = conversation.id;
  await rpc(
    request,
    `${STUDY}/CreateStudyRoom`,
    { title: "もくもく", audience: "ROOM_AUDIENCE_INVITED", groupId },
    me,
  );
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${PARTIES}/CreateParty`,
    { videoId: video.id, groupId },
    me,
  );

  // Alone in both, on ルーム and on the group's page; no chip over the talks says somebody is there.
  await page.goto("/spaces");
  for (const kind of ["study", "party"] as const)
    await expect(card(page, kind)).toContainText("今はひとり");
  await page.screenshot({ path: testInfo.outputPath("alone.png") });
  await page.goto("/chat");
  await expect(page.getByTestId("free-row")).toBeVisible();
  await expect(page.getByTestId("now-study")).toHaveCount(0);
  const theirs = await browserOf(browser, testInfo, rio, "/spaces");
  for (const kind of ["study", "party"] as const)
    await expect(card(theirs, kind)).toContainText(me.displayName);

  // Left to somebody else, and left to nobody: both are found, and entered again from the card.
  await rpc(request, `${PARTIES}/JoinParty`, { code: session.party.code }, rio);
  await rpc(request, `${PARTIES}/LeaveParty`, { partyId: session.party.id }, me);
  await rpc(request, `${STUDY}/LeaveStudyRoom`, {}, me);
  await page.goto(`/chat/${groupId}?panel=info`);
  const rooms = page.getByTestId("group-rooms");
  await expect(rooms.getByTestId("together-study")).toContainText("今はだれもいない");
  await expect(rooms.getByTestId("together-party")).toContainText(rio.displayName);
  await rooms.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("left.png") });
  await theirs.reload();
  await expect(card(theirs, "study")).toContainText("今はだれもいない");
  await rooms.getByTestId("together-study").getByTestId("together-join").click();
  await expect(page).toHaveURL(/\/school\/rooms\/.+/);
  await theirs.context().close();
});
