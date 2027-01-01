import { randomBytes, randomUUID } from "node:crypto";
import { create, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { federation } from "@tokuly/api";
import { createCommunity, createThread, firstChannelId } from "./communities";
import { noteOf } from "./notes";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  createHangout,
  expect,
  rpc,
  shareHere,
  test,
} from "./support";

// Every list whose rows wait for a yes or a no: the one below never comes under the finger that has just answered.
// (The comments held for review: `comments.spec.ts`; what the team reviews: the specs of each area.)

const NAMES = ["Aoi", "Haru", "Mio"];

const people = (request: APIRequestContext) =>
  Promise.all(NAMES.map((name) => createAccount(request, name)));

/** Where the rows stand from the first: to get at what a toast lies over, Playwright scrolls the page. */
async function places(rows: Locator[]): Promise<number[]> {
  const tops = await Promise.all(rows.map(async (row) => (await row.boundingBox())?.y ?? NaN));
  return tops.map((top) => Math.round(top - (tops[0] ?? NaN)));
}

/** Presses `name` in the row at `at`: it says what was decided in its place, and no row has moved. */
async function answer(
  page: Page,
  rows: Locator[],
  at: number,
  name: string | RegExp,
  confirm?: string,
) {
  const row = rows[at]!;
  const button = row.getByRole("button", { name });
  const before = await places(rows);
  await button.click();
  if (confirm) await page.getByRole("dialog").getByRole("button", { name: confirm }).click();
  await expect(row.getByTestId("decided")).toBeVisible();
  await expect(button).toHaveCount(0);
  expect(await places(rows)).toEqual(before);
}

/** Says yes to the first of three rows and no to the second. */
async function answers(
  page: Page,
  rows: Locator[],
  [yes, no]: [string | RegExp, string | RegExp],
  confirm?: string,
): Promise<void> {
  await expect(rows[2]!).toBeVisible();
  // A dialog grows into view, and the rows in it with it.
  await atRest(page.locator("body"));
  await answer(page, rows, 0, yes);
  await answer(page, rows, 1, no, confirm);
}

test("friend requests", async ({ page, me, request }) => {
  const asking = await people(request);
  for (const one of asking)
    await rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId },
      one,
    );
  await page.goto("/friends?tab=requests");
  const row = (one: Account) =>
    page.getByRole("main").getByTestId("friend-request").filter({ hasText: one.displayName });
  await answers(page, asking.toReversed().map(row), [/^承認/, "拒否"]);
});

test("requests to follow", async ({ page, me, request }) => {
  const FOLLOW = "tokuly.social.v1.FollowService";
  await rpc(request, `${FOLLOW}/UpdateFollowSettings`, { settings: { locked: true } }, me);
  const asking = await people(request);
  for (const one of asking) await rpc(request, `${FOLLOW}/Follow`, { userId: me.userId }, one);
  await page.goto("/friends/follow-requests");
  const row = (one: Account) =>
    page.getByTestId("follow-request").filter({ hasText: one.displayName });
  await answers(page, asking.toReversed().map(row), ["承認", "削除"]);
});

test("requests to follow from other servers", async ({ page, server, me: _me }) => {
  // What another server asks takes one to run: the answers are made here (`federation.spec.ts` has the real ones).
  const FEDERATION = "**/api/tokuly.federation.v1.FederationService";
  const waiting = NAMES.map((name) => ({
    id: randomBytes(8).toString("hex"),
    account: {
      actorUrl: `https://social.example/users/${name}`,
      address: `@${name}@social.example`,
      displayName: name,
    },
  }));
  const answer = (bytes: Uint8Array) => ({
    contentType: "application/proto",
    body: Buffer.from(bytes),
  });
  await server.route(`${FEDERATION}/ListRemoteFollowRequests`, (route) =>
    route.fulfill(
      answer(
        toBinary(
          federation.ListRemoteFollowRequestsResponseSchema,
          create(federation.ListRemoteFollowRequestsResponseSchema, { requests: waiting }),
        ),
      ),
    ),
  );
  await server.route(`${FEDERATION}/RespondRemoteFollowRequest`, (route) => {
    waiting.shift();
    return route.fulfill(answer(new Uint8Array()));
  });
  await page.goto("/friends/follow-requests");
  const row = (name: string) =>
    page.getByTestId("remote-follow-request").filter({ hasText: `@${name}@` });
  await answers(page, NAMES.map(row), ["承認", "削除"]);
});

test("requests to join a community", async ({ page, me, request }) => {
  const community = await createCommunity(request, me, {
    visibility: "RESTRICTED",
    joinQuestions: ["何年何組？"],
  });
  const asking = await people(request);
  for (const one of asking)
    await rpc(
      request,
      "tokuly.community.v1.CommunityService/JoinCommunity",
      { communityId: community.id, answers: ["2年B組"] },
      one,
    );
  await page.goto(`/g/${community.handle}/manage/requests`);
  const row = (one: Account) => page.getByRole("article").filter({ hasText: one.displayName });
  await answers(page, asking.map(row), ["承認する", "見送る"]);
});

test("a list that hears of the decision before its answer is there keeps the row all the while", async ({
  page,
  server,
  me,
  request,
}) => {
  const community = await createCommunity(request, me, { visibility: "RESTRICTED" });
  const asking = await people(request);
  const JOIN = "tokuly.community.v1.CommunityService";
  for (const one of asking)
    await rpc(request, `${JOIN}/JoinCommunity`, { communityId: community.id }, one);
  await page.goto(`/g/${community.handle}/manage/requests`);
  const rows = asking.map((one) => page.getByRole("article").filter({ hasText: one.displayName }));
  await expect(rows[2]!).toBeVisible();
  const gone = Promise.withResolvers<void>();
  await server.route(`**/${JOIN}/RespondJoinRequest`, async (route) => {
    const response = await route.fetch();
    await gone.promise;
    await route.fulfill({ response });
  });
  const button = rows[0]!.getByRole("button", { name: "承認する" });
  const before = await places(rows);
  // The fewest rows of any frame from the press on.
  await page.evaluate(() => {
    const seen = { fewest: Number.POSITIVE_INFINITY };
    Object.assign(window, { seen });
    const look = () => {
      seen.fewest = Math.min(seen.fewest, document.querySelectorAll("article").length);
      requestAnimationFrame(look);
    };
    look();
  });
  const reread = page.waitForResponse((response) => response.url().includes("ListJoinRequests"));
  await button.click();
  // Realtime news of the answer has the list read again, one shorter, before the answer is there.
  await reread;
  // Time for what was read to be drawn.
  await page.waitForTimeout(500);
  await expect(button).toBeDisabled();
  gone.resolve();
  await expect(rows[0]!.getByTestId("decided")).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { seen: { fewest: number } }).seen.fewest),
  ).toBe(3);
  expect(await places(rows)).toEqual(before);
});

test("a community's posts to look at", async ({ page, me, request }) => {
  const community = await createCommunity(request, me);
  await rpc(
    request,
    "tokuly.community.v1.CommunityModerationService/AddMutedWord",
    { communityId: community.id, word: "ひみつ" },
    me,
  );
  const writer = await createAccount(request, "Sora");
  await rpc(
    request,
    "tokuly.community.v1.CommunityService/JoinCommunity",
    { communityId: community.id },
    writer,
  );
  const channelId = await firstChannelId(request, community, me);
  for (const name of NAMES) await createThread(request, channelId, writer, `ひみつの話 ${name}`);
  await page.goto(`/g/${community.handle}/manage/queue`);
  await expect(page.getByRole("article")).toHaveCount(3);
  const titles = await page
    .getByRole("article")
    .getByRole("link", { name: /ひみつの話/ })
    .allInnerTexts();
  const row = (title: string) => page.getByRole("article").filter({ hasText: title });
  await answers(page, titles.map(row), ["もどす", "削除する"], "削除する");
});

test("requests to join a group", async ({ page, me, request }) => {
  const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
  const INVITES = "tokuly.chat.v1.GroupInviteService";
  const friend = await createAccount(request, "Sora");
  await befriend(request, friend, me);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "放課後メンバー", memberIds: [friend.userId] },
    me,
  );
  const conversationId = conversation.id;
  await rpc(request, `${CONVERSATIONS}/UpdateGroup`, { conversationId, joinApproval: true }, me);
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    `${INVITES}/CreateGroupInvite`,
    { conversationId },
    me,
  );
  const asking = await people(request);
  for (const one of asking)
    await rpc(request, `${INVITES}/JoinGroupByInvite`, { code: invite.code }, one);
  await page.goto(`/chat/${conversationId}`);
  await page.getByRole("button", { name: "放課後メンバーのトーク情報" }).click();
  await page.getByRole("button", { name: /参加リクエスト/ }).click();
  const list = page.getByTestId("join-requests").getByRole("listitem");
  await expect(list).toHaveCount(3);
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    [/の参加をOKする/, /をことわる/],
  );
});

test("people let back into a group", async ({ page, me, request }) => {
  const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
  const members = await people(request);
  for (const one of members) await befriend(request, one, me);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "放課後メンバー", memberIds: members.map(({ userId }) => userId) },
    me,
  );
  for (const { userId } of members)
    await rpc(
      request,
      `${CONVERSATIONS}/RemoveMember`,
      { conversationId: conversation.id, userId },
      me,
    );
  await page.goto(`/chat/${conversation.id}`);
  await page.getByRole("button", { name: "放課後メンバーのトーク情報" }).click();
  await page.getByRole("button", { name: "退出させた人" }).click();
  const list = page.getByTestId("removed-members").getByRole("listitem");
  await expect(list).toHaveCount(3);
  const back = "リンクで入れるようにする";
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    [back, back],
  );
});

test("message requests, those of others and one's own", async ({ page, me, request }) => {
  const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
  const write = async (from: Account, to: Account) => {
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/OpenDirect`,
      { userId: to.userId },
      from,
    );
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, text: "はじめまして", clientId: randomUUID() },
      from,
    );
  };
  const open = (one: Account) =>
    rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      { privacyChange: { directMessagesFrom: "AUDIENCE_EVERYONE" } },
      one,
    );
  await open(me);
  const asking = await people(request);
  for (const one of asking) await write(one, me);
  await page.goto("/chat");
  await page.getByRole("tab", { name: /リクエスト/ }).click();
  const list = page.getByTestId("conversation-list").getByRole("listitem");
  await expect(list).toHaveCount(3);
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    ["承認", "削除"],
  );
  // The accepted one is opened from there; the deleted one is no talk any more, and neither is asked again.
  await expect(list.nth(0).getByRole("link")).toHaveCount(1);
  await expect(list.nth(1).getByRole("link")).toHaveCount(0);
  await expect(list.getByRole("button", { name: /メニュー/ })).toHaveCount(1);
  const asked = await Promise.all(["Ren", "Yui"].map((name) => createAccount(request, name)));
  for (const one of asked) {
    await open(one);
    await write(me, one);
  }
  await page.goto("/chat");
  const own = asked
    .toReversed()
    .map((one) =>
      page
        .getByTestId("conversation-list")
        .getByRole("listitem")
        .filter({ hasText: one.displayName }),
    );
  await expect(own[1]!).toBeVisible();
  await answer(page, own, 0, "リクエストを取り消す");
});

test("invitations to a たまり場", async ({ page, me, request }) => {
  const owner = await createAccount(request, "Sora");
  await befriend(request, owner, me);
  for (const name of NAMES)
    await createHangout(request, owner, { name: `${name}の部屋`, asked: [me], joined: [] });
  await page.goto("/spaces?tab=hangouts");
  const list = page.getByTestId("hangout-invitation");
  await expect(list).toHaveCount(3);
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    ["入る！", "やめとく"],
  );
});

test("bots offered", async ({ page, me, request }) => {
  const BOTS = "tokuly.dev.v1.BotService";
  const owner = await createAccount(request, "Sora");
  for (const name of NAMES) {
    const { bot } = await rpc<{ bot: { user: { id: string } } }>(
      request,
      `${BOTS}/CreateBot`,
      { handle: `gift_${randomBytes(4).toString("hex")}`, displayName: `${name}Bot` },
      owner,
    );
    await rpc(
      request,
      `${BOTS}/OfferBotTransfer`,
      { botId: bot.user.id, userId: me.userId },
      owner,
    );
  }
  await page.goto("/developers/bots");
  const list = page.getByTestId("bot-transfer");
  await expect(list).toHaveCount(3);
  // Taking one over leads to its page.
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    ["ことわる", "ことわる"],
  );
});

test("friends who ask to be told where I am", async ({ page, me, request }) => {
  const asking = await people(request);
  for (const one of asking) {
    await befriend(request, one, me);
    await rpc(
      request,
      "tokuly.geo.v1.SafetyService/CreatePlaceAlert",
      {
        subjectUserId: me.userId,
        center: { lat: 35.6595, lng: 139.7005 },
        placeName: "駅",
        trigger: "ALERT_TRIGGER_LEAVE",
        recurring: true,
      },
      one,
    );
  }
  await page.goto("/map");
  await shareHere(page);
  await page.getByRole("button", { name: "ゴーストモード" }).click();
  await page.getByTestId("me-sheet").getByRole("tab", { name: "みまもり" }).click();
  const list = page.getByTestId("alert-row");
  await expect(list).toHaveCount(3);
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    [/^OK$/, "ことわる"],
  );
});

test("places an import suggests", async ({ page, me: _me }) => {
  const points = NAMES.map((name, at) => {
    const place = `lat="35.68${at}" lon="139.70${at * 3}"`;
    return { way: `<wpt ${place}><name>${name}カフェ</name></wpt>`, place };
  });
  const track = points.map(
    ({ place }, at) => `<trkpt ${place}><time>2025-03-02T0${at}:00:00Z</time></trkpt>`,
  );
  await page.goto("/settings/import");
  await page.getByTestId("import-file").setInputFiles({
    name: "walk.gpx",
    mimeType: "application/gpx+xml",
    buffer: Buffer.from(
      `<?xml version="1.0"?><gpx version="1.1" creator="e2e" xmlns="http://www.topografix.com/GPX/1/1">${points.map(({ way }) => way).join("")}<trk><trkseg>${track.join("")}</trkseg></trk></gpx>`,
    ),
  });
  const list = page.getByTestId("import-suggestion");
  await expect(list).toHaveCount(3, { timeout: 60_000 });
  await answers(
    page,
    [0, 1, 2].map((at) => list.nth(at)),
    ["登録する", "いらない"],
  );
});

for (const [name, method, tab, row, button] of [
  ["what was saved", "BookmarkService/AddBookmark", "", "bookmark", "はずす"],
  ["what was reacted to", "ReactionService/SetReaction", "?tab=reactions", "reacted", "取り消す"],
] as const)
  test(name, async ({ page, me, request }) => {
    for (const text of NAMES) {
      const id = await noteOf(request, me, text);
      await rpc(
        request,
        `tokuly.engagement.v1.${method}`,
        {
          subject: { type: "SUBJECT_TYPE_NOTE", id },
          ...(row === "reacted" && {
            reaction: { kind: "REACTION_KIND_EMOJI", emoji: "🔥" },
          }),
        },
        me,
      );
    }
    await page.goto(`/bookmarks${tab}`);
    const list = page.getByTestId(row);
    await expect(list).toHaveCount(3);
    // The reactions of a note are read after it, and its row grows by them.
    if (row === "reacted")
      await expect(list.getByRole("button", { name: "リアクションした人" })).toHaveCount(3);
    await answers(
      page,
      [0, 1, 2].map((at) => list.nth(at)),
      [button, button],
    );
    // Opened again, the list has what is left.
    await page.reload();
    await expect(list).toHaveCount(1);
  });
