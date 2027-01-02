import type { Browser, Locator, Page, TestInfo } from "@playwright/test";
import { holdAnswers } from "./answers";
import {
  createCommunity,
  createThread,
  firstChannelId,
  inviteCode,
  join,
  unique,
} from "./communities";
import { pushes } from "./races";
import {
  type Account,
  createAccount,
  dismissDevServerOverlay,
  expect,
  FIRST_LOAD,
  RpcError,
  rpc,
  signInAs,
  test,
} from "./support";

/**
 * Presses Ctrl+Enter in `field` as a Japanese input method passes it on mid-conversion
 * (keyCode 229): the key belongs to the input method, nothing is sent.
 */
async function imeControlEnter(field: Locator): Promise<void> {
  await field.evaluate((element) => {
    const enter = new KeyboardEvent("keydown", {
      key: "Enter",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(enter, "keyCode", { value: 229 });
    element.dispatchEvent(enter);
  });
}

const COMMUNITY = "tokuly.community.v1.CommunityService";
const BOARD = "tokuly.community.v1.CommunityBoardService";
const PLANS = "tokuly.plans.v1.PlanService";
const SEARCH = "tokuly.search.v1.SearchService";

/** Opens a thread by its address: what a test looks at next is asked of a page that is there. */
async function openThread(
  page: Page,
  { handle }: { handle: string },
  { shortId, title }: { shortId: string; title: string },
): Promise<void> {
  await page.goto(`/g/${handle}/t/${shortId}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible(FIRST_LOAD);
}

test.beforeEach(async ({ page }) => dismissDevServerOverlay(page));

/** A second person's browser, signed in, at the size of the running project. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: testInfo.project.use.timezoneId,
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await dismissDevServerOverlay(page);
  await signInAs(page, account);
  return page;
}

test("the hub leads to communities, and an empty list points at the directory", async ({
  page,
  me: _me,
}) => {
  await page.goto("/me");
  await page.getByRole("main").getByRole("link", { name: "コミュニティ" }).click();
  await expect(page).toHaveURL(/\/communities$/);
  await expect(page.getByText("まだどこにも入ってないよ")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "コミュニティをさがす" }).click();
  await expect(page).toHaveURL(/tab=discover/);
  await expect(page.getByPlaceholder("なまえ、キーワードでさがす")).toBeVisible();
});

test("the community form says what is wrong before sending: a tag with a symbol, a rule without a title", async ({
  page,
  me: _me,
}) => {
  await page.goto("/communities/new");
  await page.getByLabel("なまえ", { exact: true }).fill("放課後ねこ部");
  await page.getByLabel("ハンドル").fill(`e2e_${unique()}`);
  await expect(page.getByText("このハンドル、使えるよ！")).toBeVisible();
  await page.getByLabel("タグ", { exact: true }).fill("#ねこ! 写真");
  await page.getByRole("button", { name: "ルールを追加" }).click();
  await page.getByRole("button", { name: "コミュニティをつくる！" }).click();

  await expect(page.getByText("使えないタグがあるよ（1つ30文字まで）")).toBeVisible();
  await expect(page.getByText("ルールのタイトルは1〜80文字、説明は500文字までだよ")).toBeVisible();
  await expect(page).toHaveURL(/\/communities\/new$/);

  // Fixed, the errors go: the tag without its symbol, the empty rule removed.
  await page.getByLabel("タグ", { exact: true }).fill("#ねこ 写真");
  await page.getByRole("button", { name: "ルール1を消す" }).click();
  await expect(page.getByText("使えないタグがあるよ（1つ30文字まで）")).toBeHidden();
  await expect(page.getByRole("button", { name: "コミュニティをつくる！" })).toBeEnabled();
});

test("a community is not made by itself while its form is still being corrected", async ({
  page,
  server,
  me: _me,
}) => {
  // The answer about the handle comes when the test says so, once the button was pressed.
  let answer = () => {};
  let pressed = false;
  let asked = () => {};
  const waiting = new Promise<void>((resolve) => (asked = resolve));
  await server.route("**/tokuly.community.v1.CommunityService/CheckHandle", async (route) => {
    if (pressed) {
      asked();
      await new Promise<void>((resolve) => (answer = resolve));
    }
    await route.continue();
  });
  const MAKING = "**/tokuly.community.v1.CommunityService/CreateCommunity";
  let made = 0;
  await server.route(MAKING, (route) => {
    made++;
    return route.continue();
  });
  const make = page.getByRole("button", { name: "コミュニティをつくる！" });
  await page.goto("/communities/new");
  await page.getByLabel("なまえ", { exact: true }).fill("放課後ねこ部");
  await page.getByLabel("ハンドル").fill(`e2e_${unique()}`);
  await expect(page.getByText("このハンドル、使えるよ！")).toBeVisible();
  await page.getByLabel("タグ", { exact: true }).fill("#ねこ! 写真");
  pressed = true;
  await make.click();
  await waiting;
  await page.getByLabel("タグ", { exact: true }).fill("#ねこ 写真");
  await expect(page.getByText("使えないタグがあるよ（1つ30文字まで）")).toBeHidden();
  pressed = false;
  answer();

  // It was corrected and nothing went: the next press makes it.
  await expect(make).toBeEnabled();
  await expect(page).toHaveURL(/\/communities\/new$/);
  expect(made).toBe(0);
  const making = page.waitForResponse(MAKING);
  await make.click();
  expect((await making).ok()).toBe(true);
  expect(made).toBe(1);
});

test("create a community, post a thread with a poll; a friend joins by invite code, votes and replies", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  const handle = `e2e_${unique()}`;
  await page.goto("/communities/new");
  await page.getByLabel("なまえ", { exact: true }).fill("放課後ねこ部");
  await page.getByLabel("ハンドル").fill(handle);
  await expect(page.getByText("このハンドル、使えるよ！")).toBeVisible();
  await page.getByLabel("しょうかい").fill("ねこが好きな人あつまれ！");
  await page.getByRole("button", { name: "部活・サークル" }).click();
  await page.getByLabel("タグ", { exact: true }).fill("#ねこ 写真");
  await page.getByRole("button", { name: "コミュニティをつくる！" }).click();

  await expect(page).toHaveURL(new RegExp(`/g/${handle}$`));
  await expect(page.getByRole("heading", { name: "放課後ねこ部", level: 1 })).toBeVisible();
  await expect(page.getByText("オーナー").first()).toBeVisible();
  await expect(page.getByText("#ねこ")).toBeVisible();

  // A thread with a poll.
  test.slow();
  await page.getByTestId("action-tiles").getByRole("button", { name: "スレッド作成" }).click();
  const composer = page.getByRole("dialog");
  await composer.getByLabel("タイトル").fill("次の集まり、いつにする？");
  await composer.getByLabel("本文").fill("みんなの都合を教えて！");
  await composer.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "アンケート" }).click();
  // A menu that closes gives the focus back, and what is typed just then goes there.
  await expect(page.getByRole("menu")).toHaveCount(0);
  await composer.getByLabel("選択肢1").fill("土曜");
  await composer.getByLabel("選択肢2").fill("日曜");
  await composer.getByRole("button", { name: "投稿する" }).click();

  await expect(page).toHaveURL(new RegExp(`/g/${handle}/t/[\\w-]{11}$`));
  await expect(page.getByRole("heading", { name: "次の集まり、いつにする？" })).toBeVisible();
  const poll = page.getByRole("region", { name: "アンケート" });
  await expect(poll.getByText("土曜")).toBeVisible();
  await expect(poll.getByText("0人が投票")).toBeVisible();
  const threadUrl = new URL(page.url()).pathname;

  // The friend opens the invite, joins, votes and replies.
  const community = { id: handle, handle, name: "放課後ねこ部" };
  const code = await inviteCode(request, community, me);
  const friend = await createAccount(request, "tomo");
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto(`/join/${code}`);
  await expect(theirs.getByRole("heading", { name: "放課後ねこ部" })).toBeVisible();
  await expect(theirs.getByText("meさんからの招待")).toBeVisible();
  await theirs.getByRole("button", { name: "参加する！" }).click();
  await expect(theirs).toHaveURL(new RegExp(`/g/${handle}$`));
  await expect(theirs.getByText("参加したよ！")).toBeVisible();

  await theirs.getByRole("link", { name: "次の集まり、いつにする？" }).click();
  await expect(theirs).toHaveURL(new RegExp(`${threadUrl}$`));
  const theirPoll = theirs.getByRole("region", { name: "アンケート" });
  await expect(theirPoll.getByText("投票すると結果が見られるよ")).toBeVisible();
  await theirPoll.getByRole("button", { name: "日曜" }).click();
  await expect(theirPoll.getByText("投票すると結果が見られるよ")).toBeHidden();
  await expect(theirPoll.getByText("100%（1票）")).toBeVisible();
  await expect(theirPoll.getByText("1人が投票")).toBeVisible();

  await theirs.getByLabel("返信", { exact: true }).fill("日曜なら行ける！");
  // Ctrl+Enter while a conversion is under way sends nothing: the text is not settled yet.
  await imeControlEnter(theirs.getByLabel("返信", { exact: true }));
  await expect(theirs.getByLabel("返信", { exact: true })).toHaveValue("日曜なら行ける！");
  await theirs.getByRole("button", { name: "返信する" }).click();
  await expect(
    theirs.getByRole("main").getByRole("listitem").filter({ hasText: "日曜なら行ける！" }),
  ).toBeVisible();

  // The author sees both without reloading: pushes name IDs, the page fetches what it may read.
  await expect(
    page.getByRole("main").getByRole("listitem").filter({ hasText: "日曜なら行ける！" }),
  ).toBeVisible();
  await expect(poll.getByText("1人が投票")).toBeVisible();
  await theirs.context().close();
});

test("an invite link shows the community to a visitor without an account and brings them back after sign-in", async ({
  browser,
  request,
}, testInfo) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner, { visibility: "HIDDEN" });
  const code = await inviteCode(request, community, owner);
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const visitor = await context.newPage();
  await dismissDevServerOverlay(visitor);
  await visitor.goto(`/join/${code}`);
  await expect(visitor.getByRole("heading", { name: community.name })).toBeVisible();
  await expect(visitor.getByText("招待のみ")).toBeVisible();
  const signIn = visitor.getByRole("link", { name: "ログインして参加" });
  await expect(signIn).toHaveAttribute("href", new RegExp(`redirect=.*join.*${code}`));

  await visitor.goto("/join/nosuchcode0");
  await expect(visitor.getByText("この招待は使えないみたい")).toBeVisible();
  await context.close();
});

test("a restricted community shows its front door; a join request is answered and approved", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner, {
    visibility: "RESTRICTED",
    joinQuestions: ["何年何組？"],
  });
  const channelId = await firstChannelId(request, community, owner);
  await createThread(request, channelId, owner, "メンバーだけのひみつ");

  await page.goto(`/g/${community.handle}`);
  await expect(page.getByText("ここから先はメンバーだけ")).toBeVisible();
  await expect(page.getByText("メンバーだけのひみつ")).toBeHidden();
  await page.getByRole("button", { name: "参加を申請" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("何年何組？").fill("2年B組です");
  await dialog.getByRole("button", { name: "リクエストを送る" }).click();
  await expect(page.getByText("参加リクエスト中。スタッフの返事を待ってね。")).toBeVisible();

  const staff = await browserOf(browser, testInfo, owner);
  await staff.goto(`/g/${community.handle}/manage`);
  await staff.getByRole("link", { name: /参加リクエスト/ }).click();
  const request1 = staff.getByRole("article").filter({ hasText: me.handle });
  await expect(request1.getByText("2年B組です")).toBeVisible();
  await request1.getByRole("button", { name: "承認する" }).click();
  await expect(request1.getByTestId("decided")).toHaveText("承認したよ！");

  // The requester's page opens up by itself.
  await expect(page.getByRole("link", { name: "メンバーだけのひみつ" })).toBeVisible();
  await expect(
    page.getByTestId("action-tiles").getByRole("button", { name: "スレッド作成" }),
  ).toBeVisible();
  await staff.context().close();
});

test("an anonymous channel never names the author; an uninvolved moderator can look it up with a reason", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  // Three browsers and a dozen API calls: more than the default budget on a busy machine.
  test.slow();
  const owner = await createAccount(request, "owner");
  const author = await createAccount(request, "himitsu");
  const community = await createCommunity(request, owner);
  // An anonymous channel takes posts once five members could have written them.
  const extras = await Promise.all(
    ["a", "b", "c"].map((name) => createAccount(request, `member${name}`)),
  );
  for (const account of [me, author, ...extras])
    await rpc(request, `${COMMUNITY}/JoinCommunity`, { communityId: community.id }, account);
  const { channel } = await rpc<{ channel: { id: string } }>(
    request,
    `${BOARD}/CreateChannel`,
    { communityId: community.id, name: "ないしょ話", emoji: "🤫", anonymous: true },
    owner,
  );
  const thread = await createThread(request, channel.id, author, "だれにも言えない話", "実は…");

  // A member reads it under a pseudonym and has no way to the author.
  await openThread(page, community, thread);
  await expect(page.getByRole("heading", { name: "だれにも言えない話" })).toBeVisible();
  const post = page.getByRole("article").filter({ hasText: "だれにも言えない話" });
  await expect(post.getByRole("img", { name: "匿名" })).toBeVisible();
  await expect(post.getByText(/#[\w]{4}/)).toBeVisible();
  await expect(page.getByText(author.displayName)).toBeHidden();
  await expect(page.getByText(author.handle)).toBeHidden();
  await expect(post.getByText("あなた", { exact: true })).toBeHidden();
  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await expect(page.getByRole("menuitem", { name: "通報する" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "投稿者を確認する" })).toBeHidden();
  await page.keyboard.press("Escape");

  // The author alone is told the post is theirs.
  const theirs = await browserOf(browser, testInfo, author);
  await openThread(theirs, community, thread);
  await expect(
    theirs
      .getByRole("article")
      .filter({ hasText: "だれにも言えない話" })
      .getByText("あなた", { exact: true }),
  ).toBeVisible();
  await theirs.context().close();

  // A moderator sees the same pseudonym; the name appears only after a logged lookup.
  const staff = await browserOf(browser, testInfo, owner);
  await openThread(staff, community, thread);
  await expect(staff.getByRole("heading", { name: "だれにも言えない話" })).toBeVisible();
  await expect(staff.getByText(author.displayName)).toBeHidden();
  await staff.getByRole("button", { name: "スレッドのメニュー" }).click();
  await staff.getByRole("menuitem", { name: "投稿者を確認する" }).click();
  const lookup = staff.getByRole("dialog");
  // Without a reason nothing is looked up: the field is marked and takes the focus.
  const reason = lookup.getByLabel("確認する理由（必須）");
  await lookup.getByRole("button", { name: "記録して確認する" }).click();
  await expect(reason).toBeFocused();
  await expect(reason).toHaveAttribute("aria-invalid", "true");
  await expect(lookup.getByText(`@${author.handle}`)).toBeHidden();
  await reason.fill("通報の対応のため");
  await lookup.getByRole("button", { name: "記録して確認する" }).click();
  await expect(lookup.getByText(`@${author.handle}`)).toBeVisible();
  // The footer's button (the dialog's own close control has the same name).
  await lookup.getByText("閉じる", { exact: true }).click();
  await expect(staff.getByText(author.handle)).toBeHidden();

  // The lookup is on the log, without the answer.
  await staff.goto(`/g/${community.handle}/manage/log`);
  const entry = staff.getByRole("listitem").filter({ hasText: "匿名の投稿者を確認した" });
  await expect(entry.getByText("理由: 通報の対応のため")).toBeVisible();
  await expect(staff.getByText(author.handle)).toBeHidden();

  // Once the moderator wrote in the thread themselves, they are a party and are refused.
  await rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body: "わたしも" }, owner);
  await openThread(staff, community, thread);
  await staff.getByRole("button", { name: "スレッドのメニュー" }).click();
  await staff.getByRole("menuitem", { name: "投稿者を確認する" }).click();
  await staff.getByRole("dialog").getByLabel("確認する理由（必須）").fill("もう一度");
  await staff.getByRole("dialog").getByRole("button", { name: "記録して確認する" }).click();
  await expect(
    staff.getByText("自分がかかわることは、ほかのスタッフにおねがいしてね"),
  ).toBeVisible();
  await expect(staff.getByText(author.handle)).toBeHidden();
  await staff.context().close();
});

test("a reply deleted while the replies are read stays out of the thread", async ({
  page,
  me,
  request,
  server,
}) => {
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    `へんじのスレッド ${unique()}`,
  );
  const write = async (body: string) =>
    (
      await rpc<{ reply: { id: string } }>(
        request,
        `${BOARD}/CreateReply`,
        { threadId: thread.id, body },
        member,
      )
    ).reply.id;
  await write("のこるへんじ その1");
  const doomed = await write("きえるへんじ");
  await write("のこるへんじ その2");

  await openThread(page, community, thread);
  const replies = page.getByTestId("community-reply");
  await expect(replies).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "返信 3" })).toBeVisible();

  // Newest first is read now; that answer is slow, and made before the reply is deleted.
  const reads = await holdAnswers(server, `${BOARD}/ListReplies`);
  await page.getByRole("button", { name: "古い順" }).click();
  await expect.poll(reads.held).toBeGreaterThan(0);
  await rpc(request, `${BOARD}/DeleteReply`, { replyId: doomed }, member);
  // The removal has arrived: the thread's count follows it.
  await expect(page.getByRole("heading", { name: "返信 2" })).toBeVisible();
  await reads.release();
  await expect(replies.first()).toContainText("のこるへんじ その2");
  await expect(replies.filter({ hasText: "きえるへんじ" })).toHaveCount(0);
  await expect(replies).toHaveCount(2);
});

test("a reply that comes into a thread I look at is read, and one that comes under a page over it is not", async ({
  page,
  me,
  request,
}) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner);
  await join(request, community, owner, me);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, owner),
    owner,
    `よんでるスレッド ${unique()}`,
  );
  const reply = (body: string) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body }, owner);
  const unread = async () => {
    const answer = await rpc<{ thread: { viewer: { unread?: boolean } } }>(
      request,
      `${BOARD}/GetThread`,
      { threadId: thread.id },
      me,
    );
    return answer.thread.viewer.unread ?? false;
  };

  await openThread(page, community, thread);
  await expect.poll(unread).toBe(false);
  for (const body of ["いま来たよ", "もうひとつ"]) {
    await reply(body);
    await expect(page.getByTestId("community-reply").filter({ hasText: body })).toBeVisible();
    await expect.poll(unread).toBe(false);
  }

  // The page of whoever wrote it, over the thread.
  await page.getByTestId("community-reply").first().getByRole("link").first().click();
  // The address is theirs before the page is: until then the thread is what is looked at.
  await expect(page.getByTestId("profile-more")).toBeVisible();
  await expect(page.getByRole("heading", { name: thread.title })).toHaveCount(0);
  await reply("見てないあいだに");
  await page.waitForTimeout(1_500);
  expect(await unread()).toBe(true);
  await page.goBack();
  await expect(page.getByTestId("community-reply")).toHaveCount(3);
  await expect.poll(unread).toBe(false);
});

test("a reply to a thread on the open board marks its card unread at once, and moves nothing", async ({
  page,
  me,
  request,
}) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner);
  await join(request, community, owner, me);
  const channelId = await firstChannelId(request, community, owner);
  const thread = await createThread(request, channelId, owner, `とどくスレッド ${unique()}`);
  await rpc(request, `${BOARD}/MarkRead`, { communityId: community.id }, me);
  const reply = (as: Account) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body: "とどいた" }, as);

  const followed = await pushes(page, `community:${community.id}`);
  await page.goto(`/g/${community.handle}`);
  const card = page.getByRole("article").filter({ hasText: thread.title });
  await expect(card).toBeVisible(FIRST_LOAD);
  await expect.poll(followed, { timeout: 20_000 }).toBeGreaterThan(0);
  // One's own reply, from another device: counted, and nothing new to read.
  await reply(me);
  await expect(card).toContainText("返信 1");
  await expect(card).not.toContainText("新着");

  // The card whole, and where its title and its line of numbers start (a digit has its own width).
  const starts = async (part: Locator) => {
    const box = await part.boundingBox();
    return [box?.x, box?.y, box?.height];
  };
  const places = async () => [
    await card.boundingBox(),
    await starts(card.getByRole("link", { name: thread.title })),
    await starts(card.getByText(/^返信/)),
  ];
  const before = await places();
  await reply(owner);
  await expect(card).toContainText("新着 1");
  expect(await places()).toEqual(before);
});

test("newest first, somebody's reply waits behind a word and moves nothing; one's own shows at once", async ({
  page,
  me,
  request,
}) => {
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const channelId = await firstChannelId(request, community, me);
  const thread = await createThread(request, channelId, me, `新しい順のスレッド ${unique()}`);
  const reply = (body: string, as = member) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body }, as);
  await reply("いちばんめ");
  await reply("にばんめ");
  const followed = await pushes(page, `community:${community.id}`);
  await openThread(page, community, thread);
  const replies = page.getByTestId("community-reply");
  await expect(replies).toHaveCount(2);
  await page.getByRole("button", { name: "古い順" }).click();
  await expect(replies.first()).toContainText("にばんめ");
  await expect.poll(followed, { timeout: 20_000 }).toBeGreaterThan(0);
  await replies.first().evaluate((part) => part.scrollIntoView({ block: "center" }));
  const places = async () => [
    await replies.filter({ hasText: "にばんめ" }).boundingBox(),
    await replies.filter({ hasText: "いちばんめ" }).boundingBox(),
  ];
  const before = await places();
  await reply("さんばんめ");
  const arrived = page.getByTestId("replies-arrived");
  await expect(arrived).toHaveText("新しい返信 1件");
  await expect(page.getByRole("heading", { name: "返信 3", exact: true })).toBeVisible();
  await expect(replies).toHaveCount(2);
  expect(await places()).toEqual(before);

  await reply("わたしの", me);
  await expect(replies.first()).toContainText("わたしの");
  await expect(replies).toHaveCount(3);
  await arrived.click();
  await expect(replies).toHaveCount(4);
  await expect(arrived).toHaveCount(0);

  // Oldest first it goes to the end, where it moves nothing.
  await page.getByRole("button", { name: "新しい順", exact: true }).click();
  await expect(replies.first()).toContainText("いちばんめ");
  await reply("さいごの");
  await expect(replies.last()).toContainText("さいごの");
  await expect(arrived).toHaveCount(0);
});

test("someone I block leaves a thread I had open, without a reload", async ({
  page,
  me,
  request,
  server,
}) => {
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    `ブロックのスレッド ${unique()}`,
  );
  const reply = (body: string, as: Account) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body }, as);
  await reply("ブロックされるへんじ", member);
  await reply("のこるへんじ", me);

  await openThread(page, community, thread);
  const replies = page.getByTestId("community-reply");
  const theirs = replies.filter({ hasText: "ブロックされるへんじ" });
  await expect(replies).toHaveCount(2);

  // From their reply to their profile, and blocked there (it leads to the map).
  await theirs.getByRole("link").first().click();
  await expect(page).toHaveURL(new RegExp(`/u/${member.handle}`));
  await page.getByTestId("profile-more").click();
  await page.getByRole("menuitem", { name: "ブロック" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "ブロックする" }).click();
  await expect(page).toHaveURL(/\/map/);

  // Back to the thread in the same page: what was loaded of theirs is not shown again,
  // not even while the replies are read again.
  const reads = await holdAnswers(server, `${BOARD}/ListReplies`);
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole("heading", { name: thread.title })).toBeVisible();
  await expect(theirs).toHaveCount(0);
  await reads.release();
  await expect(replies.filter({ hasText: "のこるへんじ" })).toBeVisible();
  await expect(theirs).toHaveCount(0);
});

test("someone I block on another device leaves the thread open here, without a reload", async ({
  page,
  me,
  request,
  server,
}) => {
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    `よそでブロック ${unique()}`,
  );
  const reply = (body: string, as: Account) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body }, as);
  await reply("よそでブロックされるへんじ", member);
  await reply("のこるへんじ", me);

  const connected = await pushes(page);
  await openThread(page, community, thread);
  const replies = page.getByTestId("community-reply");
  const theirs = replies.filter({ hasText: "よそでブロックされるへんじ" });
  await expect(replies).toHaveCount(2);
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);

  // Blocked from another device (they were never friends: no unfriend to hear of). Their reply
  // leaves at once, before the replies are read again.
  const reads = await holdAnswers(server, `${BOARD}/ListReplies`);
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: member.userId }, me);
  await expect(theirs).toHaveCount(0);
  await reads.release();
  await expect(replies.filter({ hasText: "のこるへんじ" })).toBeVisible();
  await expect(theirs).toHaveCount(0);
});

test("people in a block each see the number of the replies they are shown, also as more arrive", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const [blocked, other] = await Promise.all([
    createAccount(request, "blocked"),
    createAccount(request, "other"),
  ]);
  for (const account of [blocked, other]) await join(request, community, me, account);
  const channelId = await firstChannelId(request, community, me);
  const thread = await createThread(request, channelId, other, "かずがあうスレッド");
  const reply = (body: string, as: Account) =>
    rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body }, as);
  await reply("みえないへんじ", blocked);
  await reply("みえるへんじ", other);
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: blocked.userId }, me);

  const followed = await pushes(page, `community:${community.id}`);
  await openThread(page, community, thread);
  const replies = page.getByTestId("community-reply");
  const count = (n: number) => page.getByRole("heading", { name: `返信 ${n}`, exact: true });
  await expect(replies).toHaveCount(1);
  await expect(count(1)).toBeVisible();
  await expect.poll(followed, { timeout: 20_000 }).toBeGreaterThan(0);

  // One of theirs changes nothing here; the next one of somebody else counts one more.
  await reply("これもみえない", blocked);
  await reply("もうひとつのへんじ", other);
  await expect(replies.filter({ hasText: "もうひとつのへんじ" })).toBeVisible();
  await expect(replies).toHaveCount(2);
  await expect(count(2)).toBeVisible();
});

test("a moderator pins and locks a thread; a locked thread takes no replies", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const member = await createAccount(request, "member");
  await join(request, community, me, member);
  const channelId = await firstChannelId(request, community, me);
  const older = await createThread(request, channelId, member, "ふつうのスレッド");
  await createThread(request, channelId, member, "あたらしいスレッド");

  await openThread(page, community, older);
  await expect(page.getByLabel("返信", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await page.getByRole("menuitem", { name: "ピン留めする" }).click();
  await expect(page.getByText("ピン留めしたよ")).toBeVisible();
  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await page.getByRole("menuitem", { name: "ロックする" }).click();
  await expect(page.getByText("このスレッドはロック中。返信はできないよ。")).toBeVisible();
  await expect(page.getByLabel("返信", { exact: true })).toBeHidden();

  // Pinned threads lead the board, newest order or not.
  await page.goto(`/g/${community.handle}?sort=new`);
  const cards = page.getByRole("article");
  await expect(cards.first()).toContainText("ふつうのスレッド");
  await expect(cards.first().getByText("ピン留め")).toBeVisible();
  await expect(cards.first().getByText("ロック中")).toBeVisible();
  await expect(cards.nth(1)).toContainText("あたらしいスレッド");

  const refused = await rpc(
    request,
    `${BOARD}/CreateReply`,
    { threadId: older.id, body: "まだ書ける？" },
    member,
  ).catch((error) => error);
  expect(refused).toBeInstanceOf(RpcError);
  expect((refused as RpcError).reason).toBe("THREAD_LOCKED");
});

test("a thread's and a reply's open menu say what somebody else did meanwhile", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const member = await createAccount(request, "member");
  await join(request, community, me, member);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    member,
    "メニューのスレッド",
  );
  const { reply } = await rpc<{ reply: { id: string } }>(
    request,
    `${BOARD}/CreateReply`,
    { threadId: thread.id, body: "きえるへんじ" },
    member,
  );
  await openThread(page, community, thread);
  const entries = page.getByRole("menuitem");

  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await expect(entries.filter({ hasText: "ピン留めする" })).toBeVisible();
  const before = await entries.allTextContents();
  await rpc(request, `${BOARD}/PinThread`, { threadId: thread.id, pinned: true }, me);
  await expect(entries.filter({ hasText: "ピン留めをはずす" })).toBeVisible();
  expect(await entries.allTextContents()).toEqual(
    before.map((words) => (words === "ピン留めする" ? "ピン留めをはずす" : words)),
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);

  const line = page.getByTestId("community-reply").filter({ hasText: "きえるへんじ" });
  await line.locator('[aria-haspopup="menu"]').first().click();
  await expect(entries.first()).toBeVisible();
  const count = await entries.count();
  await rpc(request, `${BOARD}/DeleteReply`, { replyId: reply.id }, member);
  await expect(line).toHaveCount(0);
  await expect(page.getByText("このメッセージはもうないよ")).toBeInViewport({ ratio: 1 });
  await expect(entries).toHaveCount(count);
});

test("a thread deleted under its open menu says it is gone, and leads to its community", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    "きえるスレッド",
  );
  await openThread(page, community, thread);
  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  await rpc(request, `${BOARD}/DeleteThread`, { threadId: thread.id }, me);
  const onward = page.getByRole("link", { name: "コミュニティへ", exact: true });
  await expect(onward).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await onward.click();
  await expect(page).toHaveURL(new RegExp(`/g/${community.handle}$`));
});

test("another board or order leaves the page and its chips where they are, also with fewer threads", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const channelId = await firstChannelId(request, community, me);
  for (const title of ["ひとつめ", "ふたつめ", "みっつめ", "よっつめ", "いつつめ", "むっつめ"])
    await createThread(request, channelId, me, title);
  await rpc(request, `${BOARD}/CreateChannel`, { communityId: community.id, name: "からっぽ" }, me);
  await page.goto(`/g/${community.handle}`);
  await expect(page.getByText("むっつめ")).toBeVisible(FIRST_LOAD);
  const empty = page.getByRole("button", { name: "からっぽ" });
  await empty.evaluate((chip) => chip.scrollIntoView({ block: "center" }));
  const top = async (chip: Locator) => Math.round((await chip.boundingBox())?.y ?? Number.NaN);
  const before = await top(empty);
  await empty.click();
  await expect(page.getByText("むっつめ")).toBeHidden();
  await expect(page.locator("[data-held]")).toHaveCount(0);
  expect(await top(empty)).toBe(before);
  await page.getByRole("button", { name: "ぜんぶ" }).first().click();
  await expect(page.getByText("むっつめ")).toBeVisible();
  expect(await top(empty)).toBe(before);
});

test("a community's plan fills up, the next person is waitlisted and moves up when a place frees", async ({
  page,
  me,
  request,
}) => {
  const owner = await createAccount(request, "owner");
  const second = await createAccount(request, "second");
  const community = await createCommunity(request, owner);
  for (const account of [me, second])
    await rpc(request, `${COMMUNITY}/JoinCommunity`, { communityId: community.id }, account);
  // The organiser is going; one more fills it.
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLANS}/CreatePlan`,
    {
      communityId: community.id,
      title: "テスト前の勉強会",
      time: { startAt: new Date(Date.now() + 3 * 86_400_000).toISOString() },
      place: { name: "図書室" },
      capacity: 2,
    },
    owner,
  );
  await rpc(request, `${PLANS}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_GOING" }, second);

  await page.goto(`/g/${community.handle}?tab=events`);
  await page.getByRole("link", { name: /テスト前の勉強会/ }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/${plan.id}$`));
  await expect(page.getByText("2 / 2人", { exact: true })).toBeVisible();
  await expect(page.getByText("満員", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "キャンセル待ちする" }).click();
  await expect(page.getByText(/^2 \/ 2人 · キャンセル待ち 1番目/)).toBeVisible();
  await expect(page.getByRole("radio", { name: "行く！" })).toBeChecked();

  // A place frees: the first on the waitlist is going, without a reload.
  await rpc(request, `${PLANS}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_DECLINED" }, second);
  await expect(page.getByText(/^2 \/ 2人 · キャンセル待ち 1番目/)).toBeHidden();
  await expect(page.getByRole("radio", { name: "行く！" })).toBeChecked();
});

test("an organiser makes a plan of the community from its calendar tab", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  await page.goto(`/g/${community.handle}?tab=events`);
  await page.getByTestId("nothing-communityPlans").getByRole("link").click();
  await page.getByLabel("なにする？").fill("ねこカフェオフ会");
  await page.getByLabel("どこで？").fill("駅前のねこカフェ");
  await page.getByRole("button", { name: "こまかい設定" }).click();
  await page.getByLabel("定員").fill("5");
  await page.getByRole("button", { name: "コミュニティの予定にする" }).click();
  // It opens on its page, which offers to tell others.
  const made = page.locator("[data-sonner-toast]").filter({ hasText: "予定をつくったよ！" });
  await expect(made.getByRole("button").first()).toBeVisible();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await page.goto(`/g/${community.handle}?tab=events`);
  const card = page.getByRole("link", { name: /ねこカフェオフ会/ });
  await expect(card.getByText("駅前のねこカフェ")).toBeVisible();
  await expect(card.getByText("1人が行く", { exact: true })).toBeVisible();
  await expect(card.getByText("のこり4人", { exact: true })).toBeVisible();
  // Tomorrow 18:00 on the account's clock, whatever the device's zone.
  await expect(card.getByText(/18:00/)).toBeVisible();
});

test("a ban takes a member's access away at once and says why", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner, { visibility: "RESTRICTED" });
  await join(request, community, owner, me);
  const channelId = await firstChannelId(request, community, owner);
  await createThread(request, channelId, owner, "メンバー限定のおはなし");

  await page.goto(`/g/${community.handle}`);
  await expect(page.getByRole("link", { name: "メンバー限定のおはなし" })).toBeVisible();

  const staff = await browserOf(browser, testInfo, owner);
  await staff.goto(`/g/${community.handle}`);
  // How many are in leads to who they are.
  await staff.getByTestId("profile-counts").getByRole("link").click();
  await staff.getByRole("button", { name: `${me.displayName}のメニュー` }).click();
  await staff.getByRole("menuitem", { name: "BANする" }).click();
  const dialog = staff.getByRole("dialog");
  await dialog.getByRole("button", { name: "BANする" }).click();
  await expect(dialog.getByText("理由を書いてね")).toBeVisible();
  await dialog.getByLabel("理由（必須）").fill("ルール違反がつづいたため");
  await dialog.getByRole("button", { name: "BANする" }).click();
  await expect(staff.getByText(`${me.displayName}をBANしたよ`)).toBeVisible();
  await expect(staff.getByRole("button", { name: `${me.displayName}のメニュー` })).toBeHidden();

  // The banned member's open page closes by itself.
  await expect(page.getByText("このコミュニティには参加できなくなっているよ")).toBeVisible();
  await expect(page.getByText("理由: ルール違反がつづいたため")).toBeVisible();
  await expect(page.getByText("メンバー限定のおはなし")).toBeHidden();
  await page.goto(`/g/${community.handle}?tab=members`);
  await expect(page.getByText("ここから先はメンバーだけ")).toBeVisible();

  // The ban is on the staff's list and can be lifted.
  await staff.goto(`/g/${community.handle}/manage/bans`);
  const ban = staff.getByRole("article").filter({ hasText: me.handle });
  await expect(ban.getByText("ルール違反がつづいたため")).toBeVisible();
  await ban.getByRole("button", { name: "解除する" }).click();
  // It keeps its place, so that the next one does not come under the finger, until the page is opened again.
  await expect(ban.getByTestId("decided")).toHaveText("BANを解除したよ");
  await staff.reload();
  await expect(staff.getByText("BANされている人はいないよ")).toBeVisible();
  await staff.context().close();
});

test("the staff adds an anonymous channel, sets slow mode and a muted word; a held post waits in the queue", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const community = await createCommunity(request, me);
  const member = await createAccount(request, "member");
  await join(request, community, me, member);

  await page.goto(`/g/${community.handle}/manage/channels`);
  await page.getByRole("button", { name: "板を追加" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("板の名前").fill("ないしょ話");
  await dialog.getByRole("switch", { name: /匿名の板にする/ }).click();
  await dialog.getByRole("button", { name: "追加する" }).click();
  await expect(page.getByText("ないしょ話")).toBeVisible();
  await expect(page.getByText("匿名", { exact: true })).toBeVisible();

  await page.goto(`/g/${community.handle}/manage/safety`);
  await page.getByLabel("ことばを入力").fill("ばか");
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await expect(page.getByRole("button", { name: "「ばか」を消す" })).toBeVisible();

  // Slow mode on the first channel: members see how long they wait between posts.
  await page.locator(".rounded-card").filter({ hasText: "雑談" }).getByRole("combobox").click();
  await page.getByRole("option", { name: "30秒" }).click();
  await expect(page.getByText("保存したよ！").first()).toBeVisible();
  await page.goto(`/g/${community.handle}`);
  await page.getByRole("button", { name: /雑談/ }).click();
  await expect(page.getByText("スローモード: 30秒に1回投稿できるよ")).toBeVisible();

  // A member's post with the muted word is held: only they and the staff see it.
  const channelId = await firstChannelId(request, community, me);
  const held = await createThread(request, channelId, member, "ひどいことば", "ばかって言われた");
  await page.goto(`/g/${community.handle}/manage/queue`);
  const item = page.getByRole("article").filter({ hasText: "ひどいことば" });
  await expect(item.getByText("NGワード")).toBeVisible();
  await item.getByRole("button", { name: "もどす" }).click();
  await expect(item.getByTestId("decided")).toHaveText("投稿をもどしたよ");
  await openThread(page, community, held);
  await expect(page.getByRole("heading", { name: "ひどいことば" })).toBeVisible();
  await expect(page.getByText("確認待ち")).toBeHidden();
});

test("search results for a community and its thread land on the community's pages", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  const channelId = await firstChannelId(request, community, me);
  const word = `kensaku${unique()}`;
  const thread = await createThread(request, channelId, me, `${word} のスレッド`);

  // The address search builds for a thread hit: the short ID under `/g/<handle>/t/`.
  await openThread(page, community, thread);
  await expect(page.getByRole("heading", { name: `${word} のスレッド` })).toBeVisible();
  // The UUID works as well.
  await page.goto(`/g/${community.handle}/t/${thread.id}`);
  await expect(page.getByRole("heading", { name: `${word} のスレッド` })).toBeVisible();

  // Through the search page itself, once the index has caught up.
  await expect(async () => {
    const found = await rpc<{ hits?: { id: string }[] }>(
      request,
      `${SEARCH}/Search`,
      { query: word },
      me,
    );
    expect(JSON.stringify(found)).toContain(thread.id);
  }).toPass({ timeout: 30_000 });
  await page.goto(`/search?q=${word}`);
  const hit = page.getByRole("link", { name: new RegExp(word) }).first();
  await expect(hit).toHaveAttribute(
    "href",
    new RegExp(`/g/${community.handle}/t/${thread.shortId}$`),
  );
});

test("a reply notification opens the thread at that reply, even past the first page", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    `ながいスレッド ${unique()}`,
  );
  // More replies than the first page shows (30), then the one that is linked.
  for (let index = 1; index <= 34; index++)
    await rpc(request, `${BOARD}/CreateReply`, { threadId: thread.id, body: `メモ ${index}` }, me);
  const answer = `とどいたよ ${unique()}`;
  const { reply } = await rpc<{ reply: { id: string } }>(
    request,
    `${BOARD}/CreateReply`,
    { threadId: thread.id, body: answer },
    member,
  );

  // The thread's author is told; the server's link points at the reply.
  let entry: { title: string; path: string } | undefined;
  await expect
    .poll(
      async () => {
        const { notifications = [] } = await rpc<{
          notifications?: { kind: string; title: string; path: string }[];
        }>(request, "tokuly.notify.v1.InboxService/ListNotifications", {}, me);
        entry = notifications.find((each) => each.kind === "community.reply");
        return entry?.path ?? "";
      },
      { timeout: 20_000 },
    )
    .toContain(`reply=${reply.id}`);

  // From the inbox: the community's page (not a video channel), scrolled to the reply, highlighted.
  await page.goto("/notifications");
  await page
    .getByRole("listitem")
    .filter({ hasText: entry?.title ?? "" })
    .first()
    .getByRole("link")
    .click();
  await expect(page).toHaveURL(
    new RegExp(`/g/${community.handle}/t/${thread.shortId}\\?reply=${reply.id}$`),
  );
  const focused = page.locator('[data-testid="community-reply"][data-focused]');
  await expect(focused).toHaveCount(1);
  await expect(focused).toContainText(answer);
  await expect(focused).toBeInViewport();
});

test("the card of a profile leads to the communities that person shows", async ({
  page,
  request,
  me,
}) => {
  const aoi = await createAccount(request, "aoi");
  const shown = await createCommunity(request, aoi);
  const kept = await createCommunity(request, aoi);
  await rpc(
    request,
    `${COMMUNITY}/UpdateMembership`,
    { communityId: shown.id, showOnProfile: true },
    aoi,
  );
  await page.goto(`/u/${aoi.handle}`);
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: shown.name })).toBeVisible();
  await main.getByTestId("profile-communities-all").click();
  // Where the card itself says it leads.
  const { profile } = await rpc<{
    profile: { cards: { kind: string; path: string }[] };
  }>(request, "tokuly.identity.v1.ProfileService/GetProfile", { userId: aoi.userId }, me);
  const card = profile.cards.find((each) => each.kind === "community.memberships");
  await expect(page).toHaveURL(card?.path ?? "");
  await expect(main.getByTestId("person-filter")).toContainText(
    `${aoi.displayName} さんが参加中のコミュニティ`,
  );
  await expect(main.getByRole("link", { name: shown.name })).toBeVisible();
  await expect(main.getByRole("link", { name: kept.name })).toHaveCount(0);
  await main.getByRole("button", { name: "しぼりこみを解除" }).click();
  await expect(page).toHaveURL(/\/communities$/);
  await expect(main.getByTestId("person-filter")).toHaveCount(0);
});
