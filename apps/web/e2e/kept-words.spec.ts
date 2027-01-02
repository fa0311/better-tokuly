import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { holdAnswers } from "./answers";
import { createCommunity, createThread, firstChannelId, join, unique } from "./communities";
import { keepAsIs } from "./media";
import { promptReached } from "./moment-prompt";
import { postMoment } from "./moments";
import { discPicture, uploadPicture } from "./pictures";
import { pushes } from "./races";
import { createChannel, createStream } from "./streams";
import { type Account, befriend, createAccount, expect, rpc, saved, test } from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

// Words typed where something is answered are kept until they are sent, one draft per thing answered, and
// nothing asks about them (`src/lib/drafts.ts`). Talks and notes have theirs in `chat.spec.ts` and `unsent-words.spec.ts`.

interface Place {
  /** What there is to answer: the address of its page. */
  at(request: APIRequestContext, me: Account, other: Account): Promise<string>;
  /** Where the words go, once its page is open. */
  field(page: Page): Locator;
  /** What opens the field, where it is not there from the start. */
  open?(page: Page): Promise<void>;
  /** Sends the words; without one the case ends with them kept. */
  send?(page: Page): Promise<void>;
  /** Says that they were sent and goes to where they stand then, where that is not the page itself. */
  sent?(page: Page): Promise<void>;
  /** What was sent stands in the field from then on, or there is no field any more. */
  once?: true;
}

const comments = (page: Page) => page.getByTestId("comment-thread");
const PLAYLISTS = "tokuly.video.v1.PlaylistService";
const COMMENTS = "tokuly.engagement.v1.CommentService";

/** A page with a comment by `owner`, and their `answers` to it. */
async function commented(
  request: APIRequestContext,
  owner: Account,
  answers: string[] = [],
): Promise<string> {
  const { playlist } = await rpc<{ playlist: { id: string; shortId: string } }>(
    request,
    `${PLAYLISTS}/CreatePlaylist`,
    { title: unique(), visibility: "VISIBILITY_PUBLIC" },
    owner,
  );
  const say = (text: string, parentId?: string) =>
    rpc<{ comment: { id: string } }>(
      request,
      `${COMMENTS}/CreateComment`,
      { subject: { type: "SUBJECT_TYPE_PLAYLIST", id: playlist.id }, text, parentId },
      owner,
    );
  const { comment } = await say("さいしょのコメント");
  for (const answer of answers) await say(answer, comment.id);
  return `/playlist/${playlist.shortId}`;
}

const STORIES = "tokuly.notes.v1.StoryService";
const NOTES = "tokuly.notes.v1.NoteService";
const BOARD = "tokuly.community.v1.CommunityBoardService";

/** 「編集する」 in the menu of `own`, one's own comment or answer. */
async function change(page: Page, own: Locator, menu: string | RegExp): Promise<void> {
  await own.getByRole("button", { name: menu }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
}

/** A thread `other` started in a community `me` is in. */
async function threadOf(request: APIRequestContext, me: Account, other: Account) {
  const community = await createCommunity(request, other);
  await join(request, community, other, me);
  const channel = await firstChannelId(request, community, other);
  const thread = await createThread(request, channel, other, "きいて");
  return { id: thread.id, path: `/g/${community.handle}/t/${thread.shortId}` };
}

const openBox = (request: APIRequestContext, owner: Account) =>
  rpc(
    request,
    "tokuly.ask.v1.QuestionBoxService/UpdateSettings",
    { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN" },
    owner,
  );

const PLACES: Record<string, Place> = {
  "a comment": {
    at: (request, _, other) => commented(request, other),
    field: (page) => comments(page).getByLabel("コメントを書く…"),
    send: (page) => comments(page).getByRole("button", { name: "コメント", exact: true }).click(),
    // It may stand in the thread before the answer to its sending is here; until then the words are kept.
    sent: (page) => expect(comments(page).getByLabel("コメントを書く…")).toHaveValue(""),
  },
  "an answer to a comment": {
    at: (request, _, other) => commented(request, other),
    field: (page) => comments(page).getByLabel("返信を書く…"),
    open: async (page) => {
      const comment = comments(page).getByTestId("comment").first();
      await comment.hover();
      await comment.getByRole("button", { name: "返信する" }).click();
    },
    send: (page) =>
      comments(page)
        .getByTestId("comment-composer")
        .last()
        .getByRole("button", { name: "返信", exact: true })
        .click(),
    // As above; then the field goes.
    sent: (page) => expect(comments(page).getByLabel("返信を書く…")).toBeHidden(),
  },
  "an answer in a community's thread": {
    at: async (request, me, other) => (await threadOf(request, me, other)).path,
    field: (page) => page.getByRole("region", { name: "返信を書く" }).getByRole("textbox"),
    send: (page) => page.getByRole("button", { name: "返信する", exact: true }).click(),
  },
  "new words for one's own comment": {
    at: (request, me) => commented(request, me),
    field: (page) => comments(page).getByLabel("編集する"),
    open: (page) => change(page, comments(page).getByTestId("comment").first(), "その他"),
    once: true,
    send: (page) => comments(page).getByRole("button", { name: "保存する", exact: true }).click(),
  },
  "new words for one's own answer in a thread": {
    at: async (request, me, other) => {
      const { id, path } = await threadOf(request, me, other);
      await rpc(request, `${BOARD}/CreateReply`, { threadId: id, body: "さいしょのへんじ" }, me);
      return path;
    },
    field: (page) => page.getByTestId("community-reply").getByRole("textbox"),
    open: (page) => change(page, page.getByTestId("community-reply"), /メニュー/),
    once: true,
    send: (page) =>
      page
        .getByTestId("community-reply")
        .getByRole("button", { name: "保存する", exact: true })
        .click(),
  },
  "new words for one's own message": {
    at: async (request, me, other) => {
      await befriend(request, me, other);
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        "tokuly.chat.v1.ConversationService/OpenDirect",
        { userId: other.userId },
        me,
      );
      await rpc(
        request,
        "tokuly.chat.v1.MessageService/SendMessage",
        { conversationId: conversation.id, text: "さいしょのひとこと", clientId: unique() },
        me,
      );
      return `/chat/${conversation.id}`;
    },
    // Not the talk's own draft, which is in the same field.
    field: (page) =>
      page
        .getByTestId("composer")
        .filter({ has: page.getByTestId("editing-bar") })
        .getByRole("textbox"),
    open: async (page) => {
      // Its own words, or those it was changed to.
      await page
        .getByTestId("message")
        .getByText(/^(さいしょのひとこと|まだとちゅう)/)
        .click({ button: "right" });
      await page.getByRole("menuitem", { name: "編集" }).click();
    },
    send: (page) => page.getByRole("button", { name: "保存", exact: true }).click(),
    once: true,
  },
  "the quick answer under a note": {
    at: async (request, me, other) => {
      for (const account of [me, other]) {
        const { version } = await rpc<{ version: number }>(
          request,
          `${NOTES}/GetNoteRules`,
          {},
          account,
        );
        await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, account);
      }
      const { note } = await rpc<{ note: { id: string } }>(
        request,
        `${NOTES}/CreateNote`,
        { text: "きょうのノート", visibility: "VISIBILITY_PUBLIC" },
        other,
      );
      return `/notes/${note.id}`;
    },
    field: (page) => page.getByTestId("reply-box").getByRole("textbox"),
    send: (page) => page.getByTestId("reply-box").getByRole("textbox").press("Control+Enter"),
  },
  "the answer to a story": {
    at: async (request, me, other) => {
      await befriend(request, me, other);
      const { story } = await rpc<{ story: { id: string } }>(
        request,
        `${STORIES}/CreateStory`,
        {
          title: "きのう",
          items: [
            {
              assetId: await uploadPicture(
                request,
                other,
                discPicture("kept-story"),
                "ASSET_PURPOSE_STORY",
              ),
            },
          ],
        },
        other,
      );
      return `/stories/${story.id}`;
    },
    field: (page) => page.getByTestId("story-reply").getByRole("textbox"),
  },
  "a question to somebody's box": {
    at: async (request, _, other) => {
      await openBox(request, other);
      return `/ask/u/${other.handle}`;
    },
    field: (page) => page.getByLabel("質問を書いてね"),
    send: (page) => page.getByRole("button", { name: "質問を送る" }).click(),
    sent: async (page) => {
      await expect(page.getByTestId("ask-sent")).toBeVisible();
      await page.goto("/ask/sent");
    },
  },
  "the answer to a question": {
    at: async (request, me, other) => {
      const text = `好きな色は？ ${unique()}`;
      await openBox(request, me);
      await rpc(
        request,
        "tokuly.ask.v1.QuestionBoxService/AskQuestion",
        { user: me.userId, text },
        other,
      );
      await expect(async () => {
        const { questions = [] } = await rpc<{ questions?: { text: string }[] }>(
          request,
          "tokuly.ask.v1.QuestionBoxService/ListInbox",
          { folder: "QUESTION_FOLDER_INBOX" },
          me,
        );
        expect(questions.map((question) => question.text)).toContain(text);
      }).toPass({ timeout: 20_000 });
      return "/ask/inbox";
    },
    open: (page) => page.getByRole("button", { name: "答える", exact: true }).click(),
    field: (page) => page.getByLabel("回答を書いてね"),
    send: (page) =>
      page.getByRole("dialog").getByRole("button", { name: "回答する", exact: true }).click(),
    sent: async (page) => {
      await expect(page.getByRole("dialog")).toBeHidden();
      await page.goto("/ask/inbox?tab=answered");
    },
    once: true,
  },
  "what is said to a friend's prompt": {
    at: async (request, me, other) => {
      await befriend(request, me, other);
      const { prompt } = await rpc<{ prompt: { id: string } }>(
        request,
        "tokuly.ask.v1.PromptService/CreatePrompt",
        { text: "わたしの第一印象は？", emoji: "👀" },
        other,
      );
      return `/ask/prompts/${prompt.id}`;
    },
    field: (page) => page.getByRole("main").getByRole("textbox"),
  },
  "a line in the chat of a broadcast": {
    at: async (request, _, other) => {
      await createChannel(request, other);
      return `/live/${(await createStream(request, other, { visibility: "VISIBILITY_PUBLIC" })).id}`;
    },
    field: (page) => page.getByLabel("チャットにメッセージを書く"),
  },
};

const question = (page: Page) =>
  page.getByRole("dialog", { name: /とちゅうのまま閉じる？|保存していない変更があるよ/ });

for (const [what, { at, field, open, send, sent, once }] of Object.entries(PLACES))
  test(`${what} is kept until it is sent, and nothing asks about it`, async ({
    page,
    me,
    request,
  }) => {
    const path = await at(request, me, await createAccount(request, "other"));
    const come = async () => {
      await page.goto(path);
      await open?.(page);
      await expect(field(page)).toBeVisible();
    };
    await come();
    await field(page).fill("まだとちゅう");
    // Within the app, at once after the last key.
    await page.goBack();
    await expect(question(page)).toBeHidden();
    await come();
    await expect(field(page)).toHaveValue("まだとちゅう");
    await page.reload();
    await open?.(page);
    await expect(field(page)).toHaveValue("まだとちゅう");
    if (!send) return;
    await send(page);
    await sent?.(page);
    // Outside the field, whose first words are its text in the page as well.
    await expect(
      page
        .getByText("まだとちゅう")
        .and(page.locator(":not(textarea)"))
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    if (once) return;
    await come();
    await expect(field(page)).toHaveValue("");
  });

for (const [what, method] of [
  ["a comment", `${COMMENTS}/CreateComment`],
  ["an answer in a community's thread", `${BOARD}/CreateReply`],
  ["the quick answer under a note", `${NOTES}/CreateNote`],
  ["a question to somebody's box", "tokuly.ask.v1.QuestionBoxService/AskQuestion"],
] as const)
  test(`what is typed while ${what} is on its way stays when it arrives`, async ({
    page,
    server,
    me,
    request,
  }) => {
    const { at, field, send } = PLACES[what]!;
    await page.goto(await at(request, me, await createAccount(request, "other")));
    await field(page).fill("まだとちゅう");
    const answers = await holdAnswers(server, method);
    await send!(page);
    await expect.poll(answers.held).toBe(1);
    await field(page).press("End");
    await field(page).pressSequentially("、それと");
    await answers.release();
    await expect(field(page)).toHaveValue("、それと");
    await page.reload();
    await expect(field(page)).toHaveValue("、それと");
  });

for (const [what, method] of [
  ["new words for one's own comment", `${COMMENTS}/UpdateComment`],
  ["new words for one's own answer in a thread", `${BOARD}/UpdateReply`],
  ["new words for one's own message", "tokuly.chat.v1.MessageService/EditMessage"],
] as const)
  test(`${what} stay in the field whole when more is typed while they are being saved`, async ({
    page,
    server,
    me,
    request,
  }) => {
    const { at, field, open, send } = PLACES[what]!;
    await page.goto(await at(request, me, await createAccount(request, "other")));
    await open!(page);
    await field(page).fill("まだとちゅう");
    const answers = await holdAnswers(server, method);
    await send!(page);
    await expect.poll(answers.held).toBe(1);
    await field(page).press("End");
    await field(page).pressSequentially("、それと");
    await answers.release();
    await expect(field(page)).toHaveValue("まだとちゅう、それと");
    await page.reload();
    await open!(page);
    await expect(field(page)).toHaveValue("まだとちゅう、それと");
    await send!(page);
    await expect(field(page)).toBeHidden();
    await expect(
      page.getByText("まだとちゅう、それと").filter({ visible: true }).first(),
    ).toBeVisible();
  });

test("a thread's change stays open when more of it is changed while it is being saved", async ({
  page,
  server,
  me,
  request,
}) => {
  const { path } = await threadOf(request, await createAccount(request, "other"), me);
  await page.goto(path);
  await page.getByRole("button", { name: "スレッドのメニュー" }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
  const dialog = page.getByRole("dialog", { name: "スレッドを編集" });
  const save = dialog.getByRole("button", { name: "保存する", exact: true });
  const body = dialog.getByLabel("本文");
  await body.fill("まだとちゅう");
  const answers = await holdAnswers(server, `${BOARD}/UpdateThread`);
  await save.click();
  await expect.poll(answers.held).toBe(1);
  await body.press("End");
  await body.pressSequentially("、それと");
  await answers.release();
  await expect(body).toHaveValue("まだとちゅう、それと");
  // Nothing keeps these words: closing over them asks.
  await page.keyboard.press("Escape");
  await expect(question(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(question(page)).toBeHidden();
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("まだとちゅう、それと")).toBeVisible();
});

/** Forms of typed words that change something: where each is, and what tells its server. */
const FORMS: Record<
  string,
  {
    path(request: APIRequestContext, me: Account): Promise<string>;
    /** Opens the form and gives back what it is in; a page has it from the start. */
    open(page: Page): Promise<Locator>;
    words(form: Locator): Locator;
    save: string;
    method: string;
    /** It is a page, which stays once it is saved. */
    page?: true;
  }
> = {
  "a note": {
    path: async (request, me) => {
      const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
      await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
      await rpc(request, `${NOTES}/CreateNote`, { text: "さいしょのノート" }, me);
      return `/u/${me.handle}`;
    },
    open: async (page) => {
      const note = page.getByTestId("note").first();
      await note.getByRole("button", { name: "メニュー" }).click();
      await page.getByRole("menuitem", { name: "編集する" }).click();
      return page.getByRole("dialog");
    },
    words: (form) => form.getByRole("textbox").first(),
    save: "保存する",
    method: `${NOTES}/EditNote`,
  },
  "a plan": {
    path: async (request, me) => {
      const service = "tokuly.plans.v1.PlanService";
      const { plan } = await rpc<{ plan: { id: string } }>(
        request,
        `${service}/CreatePlan`,
        { title: "カラオケ" },
        me,
      );
      return `/plans/${plan.id}`;
    },
    open: async (page) => {
      await page.getByRole("button", { name: "予定のメニュー" }).click();
      await page.getByRole("menuitem", { name: "編集する" }).click();
      return page.getByRole("dialog", { name: "予定を編集" });
    },
    words: (form) => form.getByLabel("なにする？"),
    save: "保存する",
    method: "tokuly.plans.v1.PlanService/UpdatePlan",
  },
  "a broadcast": {
    path: async (request, me) => {
      const channelId = await createChannel(request, me);
      const { shortId } = await createStream(request, me, { channelId });
      return `/studio/live/${shortId}`;
    },
    open: async (page) => {
      await page.getByRole("button", { name: "設定", exact: true }).click();
      return page.getByRole("dialog").filter({ has: page.getByTestId("stage-settings") });
    },
    words: (form) => form.getByLabel("説明"),
    save: "保存する",
    method: "tokuly.live.v1.LiveStreamService/UpdateStream",
  },
  "one's own profile": {
    path: async () => "/settings/profile",
    // The first form of the page; those of the profile book are under it.
    open: async (page) => page.getByRole("main").locator("form").first(),
    words: (form) => form.getByLabel("ひとこと", { exact: true }),
    save: "保存する",
    method: "tokuly.identity.v1.AccountService/UpdateProfile",
    page: true,
  },
};
for (const [what, { path, open, words, save, method, page: stays }] of Object.entries(FORMS))
  test(`the form of ${what} keeps what is typed while it is being saved`, async ({
    page,
    server,
    me,
    request,
  }) => {
    await page.goto(await path(request, me));
    const form = await open(page);
    const send = form.getByRole("button", { name: save, exact: true });
    await words(form).fill("まだとちゅう");
    const answers = await holdAnswers(server, method);
    await send.click();
    await expect.poll(answers.held).toBe(1);
    await words(form).fill("まだとちゅう、それと");
    await answers.release();
    await expect(words(form)).toHaveValue("まだとちゅう、それと");
    if (!stays) {
      // Nothing keeps these words: closing over them asks.
      await page.keyboard.press("Escape");
      await expect(question(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(question(page)).toBeHidden();
    }
    await saved(page, method, () => send.click());
    if (!stays) await expect(form).toBeHidden();
    await page.reload();
    await expect(words(await open(page))).toHaveValue("まだとちゅう、それと");
  });

/** Fields that add to a list and stay for the next one, one of each kind: what is added, and what tells its server. */
const ADDERS: Record<
  string,
  {
    /** Goes to the field and gives back what it is in. */
    open(page: Page, request: APIRequestContext, me: Account): Promise<Locator>;
    label: string | RegExp;
    add: string;
    method: string;
  }
> = {
  "a word not to see in notes": {
    open: async (page) => {
      await page.goto("/settings/notes");
      return page.getByRole("main");
    },
    label: "言葉を追加",
    add: "追加",
    method: "tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
  },
  "a thing for a plan": {
    open: async (page, request, me) => {
      const service = "tokuly.plans.v1.PlanService";
      const title = { title: "カラオケ" };
      const { plan } = await rpc<{ plan: { id: string } }>(
        request,
        `${service}/CreatePlan`,
        title,
        me,
      );
      await page.goto(`/plans/${plan.id}`);
      return page.locator("section").filter({ has: page.getByLabel(/^持ち物を追加/) });
    },
    label: /^持ち物を追加/,
    add: "追加",
    method: "tokuly.plans.v1.PlanService/AddChecklistItem",
  },
  "a collection to put something in": {
    open: async (page, request, me) => {
      const { playlist } = await rpc<{ playlist: { id: string } }>(
        request,
        `${PLAYLISTS}/CreatePlaylist`,
        { title: unique(), visibility: "VISIBILITY_PUBLIC" },
        me,
      );
      const subject = { type: "SUBJECT_TYPE_PLAYLIST", id: playlist.id };
      await rpc(request, "tokuly.engagement.v1.BookmarkService/AddBookmark", { subject }, me);
      await page.goto("/bookmarks");
      await page
        .getByTestId("bookmark")
        .getByRole("button", { name: "コレクション", exact: true })
        .click();
      return page.getByRole("dialog");
    },
    label: "新しいコレクション",
    add: "つくる",
    method: "tokuly.engagement.v1.BookmarkService/CreateCollection",
  },
};
for (const [what, { open, label, add, method }] of Object.entries(ADDERS))
  test(`what is typed for the next one while ${what} is being added stays, and is added by itself`, async ({
    page,
    server,
    me,
    request,
  }) => {
    const place = await open(page, request, me);
    const field = place.getByLabel(label);
    const press = () => place.getByRole("button", { name: add, exact: true }).click();
    await field.fill("まだとちゅう");
    const answers = await holdAnswers(server, method);
    await press();
    await expect.poll(answers.held).toBe(1);
    await field.fill("まだとちゅうおにぎりとおちゃ");
    await answers.release();
    await expect(field).toHaveValue("おにぎりとおちゃ");
    await expect(place.getByText("まだとちゅう", { exact: true })).toBeVisible();
    await saved(page, method, press);
    await expect(field).toHaveValue("");
    await expect(place.getByText("おにぎりとおちゃ", { exact: true })).toBeVisible();
  });

test("the caret stays in what is typed for the next word when the one before it has left the field", async ({
  page,
  server,
  me,
  request,
}) => {
  const { open, label, add, method } = ADDERS["a word not to see in notes"]!;
  const place = await open(page, request, me);
  const field = place.getByLabel(label);
  await field.fill("まだとちゅう");
  const answers = await holdAnswers(server, method);
  await place.getByRole("button", { name: add, exact: true }).click();
  await expect.poll(answers.held).toBe(1);
  await field.fill("まだとちゅうおにぎりちゃ");
  await field.press("ArrowLeft");
  await field.press("ArrowLeft");
  await answers.release();
  await expect(field).toHaveValue("おにぎりちゃ");
  await page.keyboard.type("とお");
  await expect(field).toHaveValue("おにぎりとおちゃ");
});

test("the name of the next moderator typed while one is being added stays, and is added by itself", async ({
  page,
  server,
  me,
  request,
}) => {
  const service = "tokuly.notes.v1.NoteChannelService";
  const [first, next] = [
    await createAccount(request, "first"),
    await createAccount(request, "next"),
  ];
  const { channel } = await rpc<{ channel: { id: string } }>(
    request,
    `${service}/CreateChannel`,
    { name: unique() },
    me,
  );
  await page.goto(`/notes/channels/${channel.id}`);
  await page.getByRole("button", { name: "設定" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("tab", { name: "モデレーター" }).click();
  const field = dialog.getByRole("textbox", { name: "ユーザー名で追加" });
  const add = dialog.getByRole("button", { name: "追加" });
  await field.fill(first.handle);
  const answers = await holdAnswers(server, `${service}/AddChannelModerator`);
  await add.click();
  await expect.poll(answers.held).toBe(1);
  // Written in the place of the one before, letter by letter.
  await field.fill("");
  await field.pressSequentially(next.handle);
  await answers.release();
  await expect(field).toHaveValue(next.handle);
  await expect(dialog.getByText(`@${first.handle}`)).toBeVisible();
  await add.click();
  await expect(dialog.getByText(`@${next.handle}`)).toBeVisible();
  await expect(field).toHaveValue("");
});

test("another amount typed while a month's limit is being saved stays whole", async ({
  page,
  server,
  me: _me,
}) => {
  const method = "tokuly.wallet.v1.WalletService/SetSpendingLimit";
  await page.goto("/wallet/limit");
  const field = page.getByLabel("金額を入力（円）");
  const save = page.getByRole("button", { name: "この上限にする" });
  const own = page.getByTestId("spending-limit-own");
  await field.fill("500");
  const answers = await holdAnswers(server, method);
  await save.click();
  await expect.poll(answers.held).toBe(1);
  await field.pressSequentially("0");
  await answers.release();
  await expect(own).toContainText("500");
  await expect(field).toHaveValue("5000");
  await expect(field).toBeFocused();
  await save.click();
  await expect(own).toContainText("5,000");
  await expect(field).toHaveValue("");
});

const BOX = "tokuly.ask.v1.QuestionBoxService";
for (const [what, method] of [
  ["a question to somebody's box", "AskQuestion"],
  ["the answer to a question", "AnswerQuestion"],
] as const)
  test(`${what} that could not be sent is kept`, async ({ page, server, me, request }) => {
    const { at, field, open, send } = PLACES[what]!;
    await page.goto(await at(request, me, await createAccount(request, "other")));
    await open?.(page);
    await field(page).fill("まだとちゅう");
    await server.route(`**/${BOX}/${method}`, (route) => route.abort());
    const refused = page.waitForEvent("requestfailed", (it) => it.url().endsWith(method));
    await send!(page);
    await refused;
    await expect(field(page)).toHaveValue("まだとちゅう");
    await page.reload();
    await open?.(page);
    await expect(field(page)).toHaveValue("まだとちゅう");
  });

/** What is written, and what then stands beside it: kept nowhere, so leaving asks once. */
const ATTACHED: Record<string, Pick<Place, "at" | "field"> & { input: string }> = {
  "a comment": { ...PLACES["a comment"]!, input: "comment-image" },
  "an answer in a community's thread": {
    ...PLACES["an answer in a community's thread"]!,
    input: "media-library",
  },
};
for (const [what, { at, field, input }] of Object.entries(ATTACHED))
  test(`a picture beside ${what} is asked about, and the words are kept all the same`, async ({
    page,
    me,
    request,
  }) => {
    const path = await at(request, me, await createAccount(request, "other"));
    await page.goto(path);
    await field(page).fill("まだとちゅう");
    await page.getByTestId(input).setInputFiles(discPicture("kept-words"));
    await keepAsIs(page);
    const picture = page.getByRole("button", { name: /画像を(外す|はずす)/ });
    await expect(picture).toBeVisible();
    const elsewhere = page
      .getByRole("navigation", { name: "main" })
      .getByRole("link", { name: /^チャット/ })
      .filter({ visible: true });
    await elsewhere.click();
    await question(page).getByRole("button", { name: "つづける" }).click();
    await expect(picture).toBeVisible();
    await elsewhere.click();
    await question(page).getByRole("button", { name: "やめる" }).click();
    await expect(field(page)).toBeHidden();
    await page.goto(path);
    await expect(field(page)).toHaveValue("まだとちゅう");
    await expect(picture).toBeHidden();
  });

test("another comment is answered instead only after a question over the picture", async ({
  page,
  me,
  request,
}) => {
  // The viewer's own comment with an answer under it: one composer serves both.
  const path = await commented(request, me, ["ひとつめの返信"]);
  await page.goto(path);
  const thread = comments(page);
  const top = thread.getByTestId("comment").first();
  await top.getByRole("button", { name: "返信 1件" }).click();
  await top.getByRole("button", { name: "返信する" }).first().click();
  const field = thread.getByLabel("返信を書く…");
  await field.fill("まだとちゅう");
  await thread.getByTestId("comment-image").last().setInputFiles(discPicture("kept-answer"));
  await keepAsIs(page);
  const picture = page.getByRole("button", { name: /画像を(外す|はずす)/ });
  await expect(picture).toBeVisible();
  const other = thread.getByTestId("comment").filter({ hasText: "ひとつめの返信" }).last();
  await other.getByRole("button", { name: "返信する" }).click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(picture).toBeVisible();
  await expect(field).toHaveValue("まだとちゅう");
  await other.getByRole("button", { name: "返信する" }).click();
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(picture).toBeHidden();
  // It begins with who is answered.
  await expect(field).toHaveValue(/^@\S+ $/);
  await top.getByRole("button", { name: "返信する" }).first().click();
  await expect(question(page)).toBeHidden();
  await expect(field).toHaveValue("まだとちゅう");
});

test("a new thread's picture is asked about like its words, and what is given up is gone", async ({
  page,
  me,
  request,
}) => {
  const community = await createCommunity(request, me);
  await page.goto(`/g/${community.handle}`);
  const begin = () =>
    page.getByTestId("action-tiles").getByRole("button", { name: "スレッド作成" }).click();
  const form = page.getByRole("dialog").filter({ has: page.getByLabel("本文") });
  const picture = form.getByRole("button", { name: /画像を(外す|はずす)/ });
  await begin();
  await page.getByTestId("media-library").setInputFiles(discPicture("kept-thread"));
  await keepAsIs(page);
  await expect(picture).toBeVisible();
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(picture).toBeVisible();
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(form).toBeHidden();
  await begin();
  await expect(form).toBeVisible();
  await expect(picture).toBeHidden();
});

test("answers to a community's questions are kept, and only the code beside them is asked about", async ({
  page,
  me: _me,
  request,
}) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner, {
    visibility: "RESTRICTED",
    joinQuestions: ["すきなねこは？", "いつ来られる？"],
  });
  const form = page.getByRole("dialog").filter({ has: page.getByLabel("招待コード") });
  const come = async () => {
    await page.goto(`/g/${community.handle}`);
    await page.getByRole("button", { name: "参加を申請" }).first().click();
    await expect(form).toBeVisible();
  };
  await come();
  await form.getByLabel("すきなねこは？").fill("まだとちゅう");
  await form.getByLabel("いつ来られる？").fill("まいにち");
  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();
  await expect(question(page)).toBeHidden();
  // Opened again on the same page, and on the page loaded anew.
  await page.getByRole("button", { name: "参加を申請" }).first().click();
  await expect(form.getByLabel("すきなねこは？")).toHaveValue("まだとちゅう");

  await come();
  await expect(form.getByLabel("すきなねこは？")).toHaveValue("まだとちゅう");
  await expect(form.getByLabel("いつ来られる？")).toHaveValue("まいにち");
  await form.getByLabel("招待コード").fill("abc");
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(form).toBeHidden();
  await page.getByRole("button", { name: "参加を申請" }).first().click();
  await expect(form.getByLabel("招待コード")).toHaveValue("");
  await expect(form.getByLabel("すきなねこは？")).toHaveValue("まだとちゅう");

  await form.getByRole("button", { name: "リクエストを送る" }).click();
  await expect(form).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => JSON.stringify({ ...localStorage })))
    .not.toContain("まだとちゅう");
});

for (const away of [false, true])
  test(`the words for a talk go with it when one is removed from it${away ? " while the page is closed, not when it is hidden" : ""}`, async ({
    page,
    me,
    request,
  }) => {
    const owner = await createAccount(request, "owner");
    await befriend(request, me, owner);
    const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
    const group = async (name: string) => {
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        `${CONVERSATIONS}/CreateGroup`,
        { name, memberIds: [me.userId] },
        owner,
      );
      return { conversationId: conversation.id };
    };
    const stored = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
    const field = page.getByTestId("composer").getByRole("textbox");
    const write = async ({ conversationId }: { conversationId: string }, words: string) => {
      await page.goto(`/chat/${conversationId}`);
      await field.fill(words);
      await expect.poll(stored).toContain(words);
    };
    const [over, hidden] = [await group("放課後メンバー"), await group("ひるやすみ")];
    await write(hidden, "あとでおくる");
    await write(over, "まだとちゅう");
    if (away) await page.goto("about:blank");
    await rpc(request, `${CONVERSATIONS}/HideConversation`, hidden, me);
    await rpc(request, `${CONVERSATIONS}/RemoveMember`, { ...over, userId: me.userId }, owner);
    if (away) await page.goto(`/chat/${hidden.conversationId}`);
    if (away) await expect(field).toHaveValue("あとでおくる");
    await expect.poll(stored).not.toContain("まだとちゅう");
    expect(await stored()).toContain("あとでおくる");
  });

/** What passes or is taken down by its author, or by oneself, with where it is answered and how it goes. */
const TAKEN_DOWN: Record<
  string,
  Pick<Place, "at" | "field" | "open"> & {
    /** Takes it down, on the page it is answered on or as its author elsewhere. */
    down(page: Page, request: APIRequestContext, other: Account, path: string): Promise<unknown>;
  }
> = {
  note: {
    ...(PLACES["the quick answer under a note"] as Place),
    down: (_, request, other, path) =>
      rpc(request, `${NOTES}/DeleteNote`, { noteId: path.split("/").at(-1) }, other),
  },
  story: {
    ...(PLACES["the answer to a story"] as Place),
    down: (_, request, other, path) =>
      rpc(request, `${STORIES}/DeleteStory`, { storyId: path.split("/").at(-1) }, other),
  },
  moment: {
    at: async (request, me, other) => {
      await befriend(request, me, other);
      promptReached([me, other]);
      await postMoment(request, me);
      return `/moments/${await postMoment(request, other)}`;
    },
    open: (page) =>
      page.getByTestId("moment-detail").getByRole("button", { name: "返信する" }).click(),
    field: (page) => page.getByTestId("answer").getByRole("textbox"),
    down: (_, request, other, path) =>
      rpc(
        request,
        "tokuly.moments.v1.MomentService/DeleteMoment",
        { momentId: path.split("/").at(-1) },
        other,
      ),
  },
  "comment of one's own": {
    ...(PLACES["new words for one's own comment"] as Place),
    down: async (page) => {
      await page.reload();
      const comment = comments(page).getByTestId("comment").first();
      await comment.getByRole("button", { name: "その他" }).click();
      await page.getByRole("menuitem", { name: "削除する" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
    },
  },
};

for (const [what, { at, field, open, down }] of Object.entries(TAKEN_DOWN))
  test(`the words over a ${what} go with it when it is deleted`, async ({ page, me, request }) => {
    const other = await createAccount(request, "other");
    const path = await at(request, me, other);
    const stored = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
    await page.goto(path);
    await open?.(page);
    await field(page).fill("まだとちゅう");
    await expect.poll(stored).toContain("まだとちゅう");
    await down(page, request, other, path);
    await expect.poll(stored).not.toContain("まだとちゅう");
  });

for (const [when, away] of Object.entries({
  "while another page is open": false,
  "while no page is": true,
}))
  test(`the words over a note go with it when it is deleted ${when}`, async ({
    page,
    me,
    request,
  }) => {
    const other = await createAccount(request, "other");
    const { at, field, down } = TAKEN_DOWN.note as (typeof TAKEN_DOWN)[string];
    const path = await at(request, me, other);
    const stored = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
    const told = await pushes(page, path.split("/").at(-1));
    await page.goto(path);
    await field(page).fill("まだとちゅう");
    await expect.poll(stored).toContain("まだとちゅう");
    const before = told();
    await page.goto(away ? "about:blank" : "/settings");
    // The page that is open now hears of the note.
    if (!away) await expect.poll(told, { timeout: 20_000 }).toBeGreaterThan(before);
    await down(page, request, other, path);
    if (away) await page.goto("/settings");
    await expect.poll(stored, { timeout: 15_000 }).not.toContain("まだとちゅう");
  });

test("the chat of a watch party keeps a line that was not sent", async ({ page, me, request }) => {
  test.setTimeout(150_000);
  const file = makeTestVideo("kept-words", { width: 320, height: 180, seconds: 6 });
  await makeVideoChannel(request, me, "のこすチャンネル");
  const video = await makeVideo(request, me, file, "のこす動画");
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { session } = await rpc<{ session: { party: { code: string } } }>(
    request,
    "tokuly.video.v1.WatchPartyService/CreateParty",
    { videoId: video.id },
    friend,
  );
  const come = async () => {
    await page.goto(`/join/party/${session.party.code}`);
    const enter = page.getByRole("button", { name: "参加する！" });
    const room = page.getByTestId("party-room");
    await expect(enter.or(room)).toBeVisible();
    if (await enter.isVisible()) await enter.click();
    await expect(room).toBeVisible();
  };
  const line = page.getByTestId("composer").getByRole("textbox");
  await come();
  await line.fill("まだとちゅう");
  await come();
  await expect(line).toHaveValue("まだとちゅう");
});

test("what an older version wrote down of secret talks goes as the page opens, signed out too", async ({
  page,
}) => {
  // Once this page has started: one that is still starting would take over itself what is put here.
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    // Two accounts: the first opened a secret talk in this browser, which made its database.
    localStorage.setItem("tokuly.chat.draft.one.talk", "ひみつ");
    localStorage.setItem("tokuly.chat.draft.two.talk", "ふつう");
    await new Promise((resolve, reject) => {
      const request = indexedDB.open("tokuly-secret-one", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("kv");
      request.onerror = reject;
      request.onsuccess = () => {
        request.result.close();
        resolve(null);
      };
    });
  });
  await page.reload();
  const drafts = () =>
    page.evaluate(() =>
      Object.entries(localStorage)
        .filter(([key]) => /draft/.test(key))
        .map(([key, value]) => `${key} ${JSON.parse(value).talk?.text}`),
    );
  await expect.poll(() => drafts().catch(() => [])).toEqual(["tokuly.drafts.two ふつう"]);
});
