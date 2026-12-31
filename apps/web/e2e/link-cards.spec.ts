import type { APIRequestContext, Page } from "@playwright/test";
import { createCommunity, createThread, firstChannelId } from "./communities";
import { type LinkedTable, linkedSite } from "./links";
import { discPicture } from "./pictures";
import {
  type Account,
  atRest,
  expect as baseExpect,
  befriend,
  createAccount,
  createHangout,
  needsOwnOrigin,
  rpc,
  signInAs,
  test,
} from "./support";
import { makeVideoChannel } from "./videos";

// Links to this app's own things draw a card of the thing, as the one who looks may see it
// (`docs/domains/engagement.md`, "Links to things").

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });
// Tests here hold answers back with `page.route`, which in WebKit does not see what a page asks for once the service
// worker has taken it over: the server answered at once instead.
test.use({ serviceWorkers: "block" });

const NOTES = "tokuly.notes.v1.NoteService";

async function post(
  request: APIRequestContext,
  as: Account,
  text: string,
  visibility: string,
): Promise<string> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, as);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, as);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility },
    as,
  );
  return note.id;
}

async function openConversation(page: Page, conversationId: string): Promise<void> {
  await page.goto(`/chat/${conversationId}`);
  await expect(
    page.locator('[data-testid="message-list"][data-ready], [data-testid="empty-conversation"]'),
  ).toBeVisible();
}

test("a link to a note in chat is its card for who may see it, and says nothing to who may not", async ({
  page,
  request,
}) => {
  const origin = await needsOwnOrigin(request);
  const [alice, bob] = await Promise.all([
    createAccount(request, "linkalice"),
    createAccount(request, "linkbob"),
  ]);
  await befriend(request, alice, bob);
  const open = await post(request, alice, "みんなに見えるノートだよ！", "VISIBILITY_PUBLIC");
  const secret = await post(request, alice, "じぶんだけのメモ", "VISIBILITY_PRIVATE");
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  for (const text of [`これ見て ${origin}/notes/${open}`, `こっちは？ ${origin}/notes/${secret}`]) {
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, text, clientId: crypto.randomUUID() },
      alice,
    );
  }

  // The friend: the public note with its author, the private one as something they cannot see.
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const shown = page.locator('[data-testid="link-card"][data-status="available"]');
  await expect(shown).toHaveCount(1);
  await expect(shown).toHaveAttribute("data-kind", "note");
  await expect(shown).toContainText("みんなに見えるノートだよ！");
  await expect(shown).toContainText("linkalice");
  const hidden = page.locator('[data-testid="link-card"][data-status="unavailable"]');
  await expect(hidden).toHaveCount(1);
  await expect(hidden).toContainText("ここからは見られないよ");
  await expect(page.getByText("じぶんだけのメモ")).toHaveCount(0);

  // In the chat list the line names the thing, or says that it cannot be seen; never the address.
  await page.goto("/chat");
  const row = page.getByTestId("conversation-row").first();
  await expect(row).toContainText("こっちは？ 🫥 ここからは見られないよ");
  await expect(row).not.toContainText("/notes/");

  // A message that is nothing but the link is the card alone.
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `${origin}/notes/${open}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await expect(row).toContainText("📝 ノート: みんなに見えるノートだよ！");
  await openConversation(page, conversation.id);
  await expect(shown).toHaveCount(2);
  await expect(page.locator(`a[href$="/notes/${open}"]`)).toHaveCount(1);

  // A tap opens the note in the app.
  await shown.first().click();
  await expect(page).toHaveURL(new RegExp(`/notes/${open}$`));

  // The sender sees both.
  await signInAs(page, alice);
  await openConversation(page, conversation.id);
  await expect(page.locator('[data-testid="link-card"][data-status="available"]')).toHaveCount(3);
  await expect(page.getByTestId("link-card").nth(1)).toContainText("じぶんだけのメモ");
});

test("a notification says what the link in it names to its reader", async ({ page, request }) => {
  const origin = await needsOwnOrigin(request);
  const [alice, bob] = await Promise.all([
    createAccount(request, "noticealice"),
    createAccount(request, "noticebob"),
  ]);
  await befriend(request, alice, bob);
  const open = await post(request, alice, "みんなに見えるノートだよ！", "VISIBILITY_PUBLIC");
  const secret = await post(request, alice, "じぶんだけのメモ", "VISIBILITY_PRIVATE");
  for (const note of [open, secret])
    await post(request, alice, `@${bob.handle} これ ${origin}/notes/${note}`, "VISIBILITY_PUBLIC");

  await signInAs(page, bob);
  await page.goto("/notifications");
  const inbox = page.getByRole("main");
  await expect(inbox).toContainText("これ 📝 ノート: みんなに見えるノートだよ！");
  await expect(inbox).toContainText("これ 🫥 ここからは見られないよ");
  await expect(inbox).not.toContainText(origin);
  await expect(inbox).not.toContainText("じぶんだけのメモ");
});

test("the card of an audio room follows it from its announcement to its end, in one size", async ({
  page,
  request,
}) => {
  const origin = await needsOwnOrigin(request);
  const [alice, bob] = await Promise.all([
    createAccount(request, "roomalice"),
    createAccount(request, "roombob"),
  ]);
  await befriend(request, alice, bob);
  const SPACES = "tokuly.spaces.v1.SpaceService";
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    `${SPACES}/ScheduleSpace`,
    {
      title: "よるの作業部屋",
      audience: "SPACE_AUDIENCE_FRIENDS",
      scheduledAt: new Date(Date.now() + 3_600_000).toISOString(),
    },
    alice,
  );
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `きてね ${origin}/spaces/${space.id}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );

  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const card = page.getByTestId("link-card");
  const state = page.getByTestId("link-card-state");
  await expect(card).toContainText("よるの作業部屋");
  await expect(state).toHaveText("これから");
  const height = (await card.boundingBox())?.height;

  // Without a reload: the room opens, then closes.
  await rpc(request, `${SPACES}/StartSpace`, { spaceId: space.id }, alice);
  await expect(state).toHaveText("いまやってるよ");
  expect((await card.boundingBox())?.height).toBe(height);
  await rpc(request, `${SPACES}/EndSpace`, { spaceId: space.id }, alice);
  await expect(state).toHaveText("終了");
  expect((await card.boundingBox())?.height).toBe(height);
});

test("the card of a hangout says to its members that somebody is inside, in one size", async ({
  page,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const [alice, bob, carol] = await Promise.all([
    createAccount(request, "hangalice"),
    createAccount(request, "hangbob"),
    createAccount(request, "hangcarol"),
  ]);
  await Promise.all([befriend(request, alice, bob), befriend(request, alice, carol)]);
  const GROUP_ROOMS = "tokuly.spaces.v1.GroupRoomService";
  const hangoutId = await createHangout(request, alice, {
    name: "いつもの部屋",
    asked: [bob, carol],
    joined: [bob],
  });
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "たまり場", memberIds: [bob.userId, carol.userId] },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `いるよ ${origin}/hangouts/${hangoutId}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const card = page.getByTestId("link-card");
  const state = page.getByTestId("link-card-state");
  await expect(card).toContainText("いつもの部屋");
  await expect(state).toHaveCount(0);
  const empty = await card.boundingBox();

  // Without a reload: somebody enters, then leaves.
  await rpc(request, `${GROUP_ROOMS}/JoinGroupRoom`, { groupId: hangoutId }, alice);
  await expect(state).toHaveText("いまやってるよ");
  expect(await card.boundingBox()).toEqual(empty);
  await rpc(request, `${GROUP_ROOMS}/LeaveGroupRoom`, { groupId: hangoutId }, alice);
  await expect(state).toHaveCount(0);
  expect(await card.boundingBox()).toEqual(empty);

  // The page of somebody asked in is the invitation, and says nothing of who is inside: nor does the card.
  await rpc(request, `${GROUP_ROOMS}/JoinGroupRoom`, { groupId: hangoutId }, alice);
  await signInAs(page, carol);
  await openConversation(page, conversation.id);
  await expect(card).toContainText("いつもの部屋");
  await expect(state).toHaveCount(0);
});

test("the card of a date poll says what it asks and follows its answers, to the people in it", async ({
  page,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const [alice, bob, carol] = await Promise.all([
    createAccount(request, "pollalice"),
    createAccount(request, "pollbob"),
    createAccount(request, "pollcarol"),
  ]);
  await Promise.all([befriend(request, alice, bob), befriend(request, alice, carol)]);
  const POLLS = "tokuly.plans.v1.PollService";
  const year = new Date().getFullYear() + 1;
  const { poll } = await rpc<{ poll: { id: string; shortId: string; slots: { id: string }[] } }>(
    request,
    `${POLLS}/CreatePoll`,
    {
      title: "打ち上げいつにする？みんなが来られる日にしようね、ぜったい！",
      slots: [{ date: `${year}-03-09` }, { date: `${year}-03-04` }],
      inviteeIds: [bob.userId],
      timeZone: "Asia/Tokyo",
    },
    alice,
  );
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "打ち上げ", memberIds: [bob.userId, carol.userId] },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `答えてね ${origin}/plans/polls/${poll.shortId}`,
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const card = page.getByTestId("link-card");
  await expect(card).toHaveAttribute("data-kind", "datePoll");
  await expect(card).toContainText("打ち上げいつにする？");
  const asked = page.getByTestId("link-card-asked");
  await expect(asked).toContainText(/3月4日\(.\) · .*3月9日\(.\)/);
  await expect(asked).toContainText("0/2人が回答");
  const before = await card.boundingBox();
  // As tall as every card: the room kept while a link is read.
  expect(before?.height).toBe(112);

  // Without a reload: somebody answers.
  await rpc(
    request,
    `${POLLS}/AnswerPoll`,
    { pollId: poll.id, answers: [{ slotId: poll.slots[0]?.id, answer: "POLL_ANSWER_YES" }] },
    alice,
  );
  await expect(asked).toContainText("1/2人が回答");
  expect(await card.boundingBox()).toEqual(before);
  await card.click();
  await expect(page).toHaveURL(new RegExp(`/plans/polls/${poll.shortId}$`));
  await expect(page.getByTestId("poll-answered")).toHaveText("1/2人が回答");

  // Its page does not open for somebody who was not asked, and the card says no more.
  await signInAs(page, carol);
  await openConversation(page, conversation.id);
  await expect(card).toHaveAttribute("data-status", "unavailable");
  await expect(card).not.toContainText("打ち上げ");
});

/** Where `neighbour` and the card are, once the card is in `state`. */
async function places(page: Page, neighbour: string, state: string) {
  const card = page.getByTestId("site-card");
  await expect(card).toHaveAttribute("data-state", state);
  const beside = await page.getByText(neighbour, { exact: true }).last().boundingBox();
  const box = await card.boundingBox();
  return { beside: beside?.y, top: box?.y, height: box?.height, width: box?.width };
}

/** The pictures of cards, from this server as every one of them; `false`: none of them loads. */
async function pictures(page: Page, load: boolean): Promise<string[]> {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "image") asked.push(request.url());
  });
  await page.route("**/api/media/link-image/**", (route) =>
    load
      ? route.fulfill({
          contentType: "image/png",
          body: discPicture("cover.png", [255, 92, 157], 200).buffer,
        })
      : route.fulfill({ status: 504 }),
  );
  return asked;
}

for (const load of [true, false]) {
  test(`a link's card in a conversation moves nothing, whatever becomes of it (picture ${load ? "loads" : "fails"})`, async ({
    page,
    request,
  }) => {
    const [alice, bob] = await Promise.all([
      createAccount(request, "roomyalice"),
      createAccount(request, "roomybob"),
    ]);
    await befriend(request, alice, bob);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/OpenDirect",
      { userId: bob.userId },
      alice,
    );
    const send = async (text: string) =>
      (
        await rpc<{ message: { id: string } }>(
          request,
          "tokuly.chat.v1.MessageService/SendMessage",
          { conversationId: conversation.id, text, clientId: crypto.randomUUID() },
          alice,
        )
      ).message.id;
    // More than a screen of them: the newest is held at the bottom, and a card that grew would push the rest up.
    for (let line = 0; line < 20; line++) await send(`${line}`);
    await send("まえのメッセージ");
    const linked = linkedSite();
    const id = await send(`見て ${linked.url}`);
    await linked.notAsked("chat_messages", id);

    const asked = await pictures(page, load);
    await signInAs(page, bob);
    await openConversation(page, conversation.id);
    await page.getByRole("button", { name: "最新のメッセージへ" }).click();
    const pending = await places(page, "まえのメッセージ", "pending");
    expect(pending.height).toBe(80);

    linked.look("chat_messages", id);
    expect(await places(page, "まえのメッセージ", "none")).toEqual(pending);

    linked.answers();
    linked.look("chat_messages", id);
    await expect(page.getByTestId("site-card")).toContainText("Example News");
    expect(await places(page, "まえのメッセージ", "card")).toEqual(pending);
    const picture = page.getByTestId("site-card").locator("img");
    await expect(picture).toHaveCount(load ? 1 : 0);
    expect(await places(page, "まえのメッセージ", "card")).toEqual(pending);
    // Never from the other site: that would tell it who looks.
    expect(asked.filter((url) => url.includes(".invalid"))).toEqual([]);
  });
}

test("a link one sends has its card before the server has the message", async ({
  page,
  request,
}) => {
  const [alice, bob] = await Promise.all([
    createAccount(request, "sendalice"),
    createAccount(request, "sendbob"),
  ]);
  await befriend(request, alice, bob);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId: conversation.id, text: "まえのメッセージ", clientId: crypto.randomUUID() },
    bob,
  );
  await signInAs(page, alice);
  await openConversation(page, conversation.id);
  let answer = () => {};
  const answered = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await page.route("**/tokuly.chat.v1.MessageService/SendMessage", async (route) => {
    await answered;
    await route.continue();
  });
  const composer = page.getByRole("textbox", { name: "メッセージを入力" });
  await composer.fill(`見て ${linkedSite().url}`);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  const sending = await places(page, "まえのメッセージ", "pending");
  answer();
  expect(await places(page, "まえのメッセージ", "none")).toEqual(sending);
});

test("a link's card in a timeline moves nothing, whatever becomes of it", async ({
  page,
  request,
}) => {
  const [alice, bob] = await Promise.all([
    createAccount(request, "linealice"),
    createAccount(request, "linebob"),
  ]);
  await befriend(request, alice, bob);
  await post(request, alice, "したのノート", "VISIBILITY_PUBLIC");
  const linked = linkedSite();
  const id = await post(request, alice, `見て ${linked.url}`, "VISIBILITY_PUBLIC");
  await linked.notAsked("notes", id);

  await pictures(page, true);
  await signInAs(page, bob);
  await page.goto("/notes");
  const pending = await places(page, "したのノート", "pending");
  expect(pending.height).toBe(80);
  linked.look("notes", id);
  expect(await places(page, "したのノート", "none")).toEqual(pending);
  linked.answers();
  linked.look("notes", id);
  expect(await places(page, "したのノート", "card")).toEqual(pending);
  await expect(page.getByTestId("site-card").locator("img")).toBeVisible();
  expect(await places(page, "したのノート", "card")).toEqual(pending);
});

test("a link to a page that cannot be read shows where it leads", async ({ page, request }) => {
  const [alice, bob] = await Promise.all([
    createAccount(request, "plainalice"),
    createAccount(request, "plainbob"),
  ]);
  await befriend(request, alice, bob);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: bob.userId },
    alice,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: "ここ見て https://www.nothing-here.invalid/some/page",
      clientId: crypto.randomUUID(),
    },
    alice,
  );
  await signInAs(page, bob);
  await openConversation(page, conversation.id);
  const plain = page.getByTestId("site-card");
  await expect(plain).toHaveAttribute("href", "https://www.nothing-here.invalid/some/page");
  await expect(plain.getByText("nothing-here.invalid", { exact: true })).toBeVisible();
  await expect(plain.getByText("/some/page", { exact: true })).toBeVisible();
});

// Texts whose changes nobody pushes: whoever opens one before its site was asked has the card filled in place.
test("the card of a plan's link that cannot be read says so once, and stays", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  const friend = await createAccount(request, "linkplan");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      text: `${new URL(baseURL ?? "").origin}/plans/${crypto.randomUUID()}`,
      clientId: crypto.randomUUID(),
    },
    friend,
  );
  let asked = 0;
  await page.route("**/*EngagementService/ResolveLinks*", async (route) => {
    asked += 1;
    await route.abort();
  });
  await openConversation(page, conversation.id);
  await expect(page.getByTestId("own-page-card")).toBeVisible();
  const before = asked;
  // Longer than a read and all its tries take.
  await page.waitForTimeout(6_000);
  expect(asked).toBe(before);
  await expect(page.getByTestId("own-page-card")).toBeVisible();
});

test("a link in every other text has one card, which moves nothing", async ({ page, request }) => {
  const alice = await createAccount(request, "everyalice");
  const site = linkedSite();
  const text = `見て ${site.url} と https://second.invalid/b`;
  const start = new Date(Date.now() + 3 * 86_400_000).toISOString();
  const call = <T>(procedure: string, body: object) =>
    rpc<T>(request, `tokuly.${procedure}`, body, alice);
  const other = await createAccount(request, "everyother");
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateProfileExtras",
    { longBio: text },
    other,
  );
  type Made = Record<"plan" | "reply" | "comment", { id: string }>;

  await call("identity.v1.AccountService/UpdateProfile", { bio: text });
  const community = await createCommunity(request, alice);
  const channel = await firstChannelId(request, community, alice);
  const thread = await createThread(request, channel, alice, "リンクの話", text);
  const quiet = await createThread(request, channel, alice, "返信の話", "本文");
  const { reply } = await call<Made>("community.v1.CommunityBoardService/CreateReply", {
    threadId: quiet.id,
    body: text,
  });
  const plan = async (description: string, communityId = "") =>
    (
      await call<Made>("plans.v1.PlanService/CreatePlan", {
        title: "花火",
        description,
        communityId,
        time: { startAt: start, timeZone: "Asia/Tokyo" },
      })
    ).plan.id;
  const [described, discussed] = [await plan(text), await plan("")];
  const ofCommunity = await plan(text, community.id);
  const { comment } = await call<Made>("engagement.v1.CommentService/CreateComment", {
    subject: { type: "SUBJECT_TYPE_PLAN", id: discussed },
    text,
  });
  await call("community.v1.CommunityService/UpdateCommunity", {
    communityId: community.id,
    description: text,
  });
  const { poll } = await call<{ poll: { id: string } }>("plans.v1.PollService/CreatePoll", {
    title: "いつにする？",
    description: text,
    slots: [{ startAt: start }],
  });
  const BOX = "ask.v1.QuestionBoxService";
  await call(`${BOX}/UpdateSettings`, { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN" });
  await rpc(
    request,
    `tokuly.${BOX}/AskQuestion`,
    { user: alice.userId, text: "好きなサイトは？" },
    other,
  );
  let question = "";
  await expect(async () => {
    const inbox = await call<{ questions?: { id: string }[] }>(`${BOX}/ListInbox`, {});
    question = inbox.questions?.[0]?.id ?? "";
    expect(question, "the question arrived").toBeTruthy();
  }).toPass();
  await call(`${BOX}/AnswerQuestion`, { questionId: question, text });
  const video = await makeVideoChannel(request, alice, "リンクの部屋", "links");
  await call("video.v1.ChannelService/UpdateChannel", { channelId: video.id, description: text });
  const { stream } = await call<{ stream: { summary: { id: string } } }>(
    "live.v1.LiveStreamService/CreateStream",
    { channelId: video.id, title: "雑談", description: text },
  );
  const board = `/g/${community.handle}`;
  const places: [LinkedTable, string, string][] = [
    ["users", alice.userId, `/u/${alice.handle}`],
    ["community_threads", thread.id, `${board}/t/${thread.shortId || thread.id}`],
    ["community_replies", reply.id, `${board}/t/${quiet.shortId || quiet.id}`],
    ["plans", ofCommunity, `/plans/${ofCommunity}`],
    ["plans", described, `/plans/${described}`],
    ["comments", comment.id, `/plans/${discussed}`],
    ["communities", community.id, board],
    ["date_polls", poll.id, `/plans/polls/${poll.id}`],
    ["ask_questions", question, `/ask/q/${question}`],
    ["profile_extras", other.userId, `/u/${other.handle}`],
    ["channels", video.id, `/c/${video.handle}/about`],
    ["live_streams", stream.summary.id, `/live/${stream.summary.id}`],
  ];
  for (const [table, id] of places) await site.notAsked(table, id);
  site.answers();

  await pictures(page, true);
  let answer = () => {};
  await page.route("**/*MediaService/GetLinkPreview*", async (route) => {
    await new Promise<void>((resolve) => {
      answer = resolve;
    });
    await route.continue();
  });
  await signInAs(page, alice);
  const card = page.getByTestId("site-card").filter({ visible: true });
  const info = page.getByRole("button", { name: "配信の詳細をひらく" });
  for (const [table, , path] of places) {
    await page.goto(path);
    // A phone has what a stream is about behind one line.
    if (table === "live_streams") {
      await expect(page.getByTestId("live-room")).toBeVisible();
      if (await info.isVisible()) await info.click();
    }
    await expect(card, table).toHaveCount(1);
    await expect(card, table).toHaveAttribute("data-state", "pending");
    await card.scrollIntoViewIfNeeded();
    // A screen that is still popping in shows it a little larger.
    await atRest(page.locator("body"));
    const pending = await card.boundingBox();
    expect(pending?.height, table).toBe(80);
    answer();
    await expect(card, table).toHaveAttribute("data-state", "card");
    await expect(card.locator("img"), table).toBeVisible();
    expect(await card.boundingBox(), table).toEqual(pending);
  }
});
