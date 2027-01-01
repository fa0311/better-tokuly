import { fromBinary, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { video } from "@tokuly/api";
import { answerChecks, CHECK } from "./checked";
import { createCommunity } from "./communities";
import { cropToFrame, keepAsIs, mediaEditor } from "./media";
import { discPicture, uploadPicture } from "./pictures";
import type { Server } from "./server";
import { draftPack } from "./stamp-packs";
import {
  type Account,
  adminAccount,
  befriend,
  createAccount,
  expect,
  rpc,
  signInAs,
  test,
} from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

/**
 * Every form that takes a picture says that it is being checked, in the picture's own box, and
 * every place that shows the viewer's own picture says it while the picture is withheld (#2213).
 */

type State = (typeof CHECK)[keyof typeof CHECK];

const picture = (name = "sky.png", size = 480) => discPicture(name, [79, 195, 255], size);

/** The editor, where the form has one: the picture as it is, or cut to the form's frame. */
async function useIt(page: Page): Promise<void> {
  const editor = mediaEditor(page);
  await editor.or(page.getByTestId("upload-veil")).first().waitFor();
  if (!(await editor.isVisible())) return;
  if (await editor.getByRole("button", { name: "そのまま使う" }).isVisible()) await keepAsIs(page);
  else await cropToFrame(page);
}

interface Form {
  name: string;
  /** Opens the form and answers with its file input's test ID or label. */
  open(
    page: Page,
    request: APIRequestContext,
    me: Account,
  ): Promise<{ id?: string; label?: string }>;
}

const FORMS: Form[] = [
  {
    name: "a community's icon",
    async open(page) {
      await page.goto("/communities/new");
      return { label: "アイコン" };
    },
  },
  {
    name: "a plan's cover",
    async open(page, request, me) {
      const community = await createCommunity(request, me);
      await page.goto(`/g/${community.handle}?tab=events`);
      await page.getByTestId("nothing-communityPlans").getByRole("link").click();
      return { id: "media-library" };
    },
  },
  {
    name: "an emoji",
    async open(page) {
      await page.goto("/emoji/new-emoji");
      return { id: "emoji-file" };
    },
  },
  {
    name: "a place's photo",
    async open(page) {
      await page.goto("/places/new");
      return { id: "media-library" };
    },
  },
  {
    name: "a day's memo",
    async open(page) {
      const day = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      await page.goto(`/lookback/${day}`);
      return { id: "media-library" };
    },
  },
  {
    name: "a channel of notes",
    async open(page) {
      await page.goto("/notes/channels");
      await page
        .getByRole("button", { name: /トピックをつくる/ })
        .first()
        .click();
      return { id: "channel-banner-input" };
    },
  },
  {
    name: "a channel of videos",
    async open(page, request, me) {
      const channel = await makeVideoChannel(request, me, "放送部");
      await page.goto(`/studio/channels/${channel.id}`);
      return { id: "media-library" };
    },
  },
  {
    name: "a stream's thumbnail",
    async open(page, request, me) {
      await makeVideoChannel(request, me, "放送部");
      await page.goto("/studio/live/new");
      await page.getByRole("button", { name: "設定", exact: true }).click();
      return { id: "media-library" };
    },
  },
  {
    name: "a group's icon",
    async open(page, request, me) {
      const [one, two] = [await createAccount(request, "one"), await createAccount(request, "two")];
      await befriend(request, me, one);
      await befriend(request, me, two);
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        "tokuly.chat.v1.ConversationService/CreateGroup",
        { name: "文化祭", memberIds: [one.userId, two.userId] },
        me,
      );
      await page.goto(`/chat/${conversation.id}`);
      await page.getByRole("button", { name: "文化祭のトーク情報" }).first().click();
      return { id: "group-icon-input" };
    },
  },
  {
    name: "an app's icon",
    async open(page) {
      await page.goto("/developers/apps");
      await page.getByRole("button", { name: "登録する", exact: true }).first().click();
      return { id: "media-library" };
    },
  },
  {
    name: "an announcement's header image",
    async open(page, request) {
      await signInAs(page, await adminAccount(request));
      await page.goto("/admin/announcements/new");
      return { id: "media-library" };
    },
  },
  {
    name: "a stamp of a pack",
    async open(page, request, me) {
      const pack = await draftPack(request, me, { stamps: 1 });
      await page.goto(`/stamps/studio/${pack.shortId}`);
      return { label: "ファイルを追加" };
    },
  },
  {
    name: "a picture of the profile book",
    async open(page) {
      await page.goto("/settings/profile-book");
      await page
        .getByRole("button", { name: /推しを追加|推しを足す/ })
        .first()
        .click();
      return { id: "media-library" };
    },
  },
];

for (const form of FORMS)
  test(`${form.name} says that it is being checked`, async ({
    page,
    request,
    me,
    server,
  }, info) => {
    test.setTimeout(90_000);
    let state: State = CHECK.waiting;
    const { id, label } = await form.open(page, request, me);
    const input = label ? page.getByLabel(label, { exact: true }) : page.getByTestId(id ?? "");
    await input.first().waitFor({ state: "attached" });
    await answerChecks(
      server,
      () => undefined,
      () => state,
    );
    await input.first().setInputFiles(picture());
    await useIt(page);
    const veil = page.getByTestId("upload-veil").first();
    await expect(veil).toHaveText("確認中");
    await veil.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("checked.png") });
    state = CHECK.shown;
    await expect(page.getByTestId("upload-veil")).toHaveCount(0);
  });

/** One of the viewer's own pictures that was shown and is withheld now. */
async function withheld(
  server: Server,
  request: APIRequestContext,
  me: Account,
  purpose: string,
): Promise<string> {
  const id = await uploadPicture(request, me, picture(), `ASSET_PURPOSE_${purpose}`);
  await answerChecks(
    server,
    () => id,
    () => CHECK.withheldPicture,
  );
  return id;
}
const mark = (page: Page) => page.getByTestId("being-checked");

test("a chat message, in the talk and full screen, says that its picture is withheld", async ({
  page,
  request,
  me,
  server,
}, info) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const id = await withheld(server, request, me, "CHAT_IMAGE");
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId: conversation.id, clientId: crypto.randomUUID(), attachmentAssetIds: [id] },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  await expect(mark(page).first()).toContainText("確認中");
  await page.screenshot({ path: info.outputPath("talk.png") });
  await page.getByRole("button", { name: "写真をひらく" }).last().click();
  await expect(page.locator(".yarl__slide").getByTestId("being-checked").first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("full.png") });
});

test("a comment and a quoted note say that their picture is withheld", async ({
  page,
  request,
  me,
  server,
}, info) => {
  const id = await withheld(server, request, me, "NOTE_IMAGE");
  const service = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${service}/GetNoteRules`, {}, me);
  await rpc(request, `${service}/AgreeToNoteRules`, { version }, me);
  const note = async (body: object) =>
    (
      await rpc<{ note: { id: string } }>(
        request,
        `${service}/CreateNote`,
        { visibility: "VISIBILITY_PUBLIC", ...body },
        me,
      )
    ).note.id;
  const first = await note({ text: "夏の空", assetIds: [id] });
  const quoting = await note({ text: "これすき", quoteOfId: first });
  await page.goto(`/notes/${quoting}`);
  await expect(page.getByTestId("quote").getByTestId("being-checked").first()).toContainText(
    "確認中",
  );
  await page.screenshot({ path: info.outputPath("quote.png") });
});

test("a comment says that its picture is withheld", async ({ page, request, me, server }, info) => {
  test.setTimeout(150_000);
  await makeVideoChannel(request, me, "放送部");
  const file = makeTestVideo("places", { width: 320, height: 180, seconds: 2 });
  const clip = await makeVideo(request, me, file, "文化祭のダンス");
  const id = await withheld(server, request, me, "COMMENT_IMAGE");
  await rpc(
    request,
    "tokuly.engagement.v1.CommentService/CreateComment",
    { subject: { type: "SUBJECT_TYPE_VIDEO", id: clip.id }, text: "ここ好き", imageAssetId: id },
    me,
  );
  await page.goto(`/watch/${clip.shortId}`);
  const comment = page.getByText("ここ好き").first();
  await comment.scrollIntoViewIfNeeded();
  await expect(mark(page).first()).toContainText("確認中");
  await mark(page)
    .first()
    .evaluate((box) => box.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: info.outputPath("comment.png") });
});

test("a question and an answer say to their sender alone that their picture is withheld", async ({
  page,
  request,
  me,
  server,
}, info) => {
  const box = "tokuly.ask.v1.QuestionBoxService";
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  for (const owner of [me, friend]) {
    const open = { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN", allowImages: true };
    await rpc(request, `${box}/UpdateSettings`, open, owner);
  }
  const asked = (by: Account, of: Account, text: string, imageAssetId: string) =>
    rpc(request, `${box}/AskQuestion`, { user: of.userId, text, imageAssetId }, by);
  const mine = await withheld(server, request, me, "NOTE_IMAGE");
  await asked(me, friend, "この空どこ？", mine);
  await page.goto("/ask/sent");
  await expect(mark(page).first()).toContainText("確認中");
  await page.screenshot({ path: info.outputPath("sent.png") });

  // Somebody else's picture that answers nobody says nothing, and is not asked about.
  const theirs = await withheld(server, request, friend, "NOTE_IMAGE");
  await asked(friend, me, "これ食べた？", theirs);
  const inbox = async () =>
    (
      await rpc<{ questions?: { id: string }[] }>(
        request,
        `${box}/ListInbox`,
        { folder: "QUESTION_FOLDER_INBOX" },
        me,
      )
    ).questions ?? [];
  await expect.poll(async () => (await inbox()).length, { timeout: 30_000 }).toBe(1);
  const gone = page.waitForResponse((answer) => answer.url().includes(theirs));
  await page.goto("/ask/inbox");
  await expect(page.getByText("これ食べた？")).toBeVisible();
  expect((await gone).status()).toBe(404);
  await expect(page.locator(`img[src*="${theirs}"]`)).toHaveCount(0);
  await expect(page.getByTestId("missing-picture")).toHaveCount(1);
  await expect(mark(page)).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("received.png") });

  const questionId = (await inbox())[0]!.id;
  const given = await withheld(server, request, me, "NOTE_IMAGE");
  const answer = { questionId, text: "食べた！", imageAssetId: given };
  await rpc(
    request,
    `${box}/AnswerQuestion`,
    { ...answer, audience: "ANSWER_AUDIENCE_PUBLIC" },
    me,
  );
  await page.goto(`/ask/q/${questionId}`);
  await expect(mark(page)).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("answer.png") });
});

test("a community's banner and icon say that they are withheld", async ({
  page,
  request,
  me,
  server,
}, info) => {
  const community = await createCommunity(request, me);
  const id = await withheld(server, request, me, "COMMUNITY_BANNER");
  await rpc(
    request,
    "tokuly.community.v1.CommunityService/UpdateCommunity",
    { communityId: community.id, bannerAssetId: id },
    me,
  );
  await page.goto(`/g/${community.handle}`);
  await expect(mark(page).first()).toContainText("確認中");
  await page.screenshot({ path: info.outputPath("community.png") });
  await page.goto(`/g/${community.handle}/manage/settings`);
  await expect(mark(page).first()).toContainText("確認中");
  await mark(page).first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("form.png") });
});

test("a channel's banner says that it is withheld", async ({ page, request, me, server }, info) => {
  const channel = await makeVideoChannel(request, me, "放送部");
  const id = await withheld(server, request, me, "CHANNEL_BANNER");
  await rpc(
    request,
    "tokuly.video.v1.ChannelService/UpdateChannel",
    { channelId: channel.id, bannerAssetId: id },
    me,
  );
  await page.goto(`/c/${channel.handle}`);
  await expect(mark(page).first()).toContainText("確認中");
  await page.screenshot({ path: info.outputPath("channel.png") });
});

test("the studio's list of videos says that one is being checked", async ({
  page,
  request,
  me,
  server,
}, info) => {
  test.setTimeout(150_000);
  await makeVideoChannel(request, me, "放送部");
  const file = makeTestVideo("listed", { width: 320, height: 180, seconds: 2 });
  const { id } = await makeVideo(request, me, file, "文化祭のダンス");
  const { video: made } = await rpc<{ video: { studio: { assetId: string } } }>(
    request,
    "tokuly.video.v1.VideoService/GetVideo",
    { videoId: id },
    me,
  );
  await answerChecks(
    server,
    () => made.studio.assetId,
    () => CHECK.waiting,
  );
  await server.route("**/tokuly.video.v1.*/ListStudioVideos*", async (route) => {
    const response = await route.fetch();
    const read = fromBinary(video.ListStudioVideosResponseSchema, await response.body());
    for (const each of read.videos) each.processing = video.ProcessingState.PROCESSING;
    await route.fulfill({
      response,
      body: Buffer.from(toBinary(video.ListStudioVideosResponseSchema, read)),
    });
  });
  await page.goto("/studio/videos");
  await expect(page.getByTestId("studio-video").getByTestId("video-state")).toContainText("確認中");
  await page.screenshot({ path: info.outputPath("list.png") });
});
