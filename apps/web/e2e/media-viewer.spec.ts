import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { createCommunity, firstChannelId } from "./communities";
import { keepAsIs } from "./media";
import { promptReached } from "./moment-prompt";
import { postMoment } from "./moments";
import { discPicture, type Rgb, uploadPicture } from "./pictures";
import { openTalk, requireSecretTalks } from "./secret";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  createVerifiedAccount,
  dragDown,
  expect,
  has,
  needs,
  pressFocused,
  rpc,
  swipeAcross,
  swipeDown,
  test,
} from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel, uploadVideoFile } from "./videos";
import { isPicture, noteWith, photoIn, plays, pullDown, talkWith, viewerOf } from "./viewers";

/**
 * Every place of the web that shows a photo or a film full screen opens the one viewer, and it closes the
 * same ways wherever it was opened from.
 */
test.describe.configure({ timeout: 150_000 });

const BLUE: Rgb = [40, 120, 230];
const RED: Rgb = [230, 80, 70];
const picture = (color = BLUE) => discPicture("umi.png", color, 1600);

const chatPhotos = (request: APIRequestContext, me: Account, ...colors: Rgb[]) =>
  talkWith(
    request,
    me,
    (friend) =>
      Promise.all(
        colors.map((color) =>
          uploadPicture(request, friend, picture(color), "ASSET_PURPOSE_CHAT_IMAGE"),
        ),
      ),
    "きれいだった！",
  );

interface WayIn {
  name: string;
  /** Goes to where it is, and answers with what opens it. */
  go(page: Page, request: APIRequestContext, me: Account): Promise<Locator>;
  film?: true;
  /** It is offered to be saved. */
  saved: boolean;
  /** Another stands beside it. */
  several?: true;
}

const WAYS_IN: WayIn[] = [
  {
    name: "a talk's photo",
    saved: true,
    async go(page, request, me) {
      await page.goto(await chatPhotos(request, me, BLUE));
      return page.getByTestId("message").getByRole("button", { name: "写真をひらく" });
    },
  },
  {
    name: "a talk's film",
    film: true,
    saved: true,
    async go(page, request, me) {
      const film = makeTestVideo("umi", { width: 320, height: 180, seconds: 20 });
      await page.goto(
        await talkWith(request, me, async (friend) => [
          await uploadVideoFile(request, friend, film, "ASSET_PURPOSE_CHAT_VIDEO"),
        ]),
      );
      return page.getByTestId("message").getByRole("button", { name: "動画を再生" });
    },
  },
  {
    name: "what a talk shared",
    saved: true,
    async go(page, request, me) {
      await page.goto(await chatPhotos(request, me, BLUE));
      await page.getByRole("button", { name: "トークのメニュー" }).click();
      await page.getByRole("menuitem", { name: "メディア" }).click();
      return page
        .getByTestId("side-panel")
        .or(page.getByRole("dialog"))
        .getByRole("button", { name: "写真をひらく" });
    },
  },
  {
    name: "a secret talk's photo",
    saved: true,
    async go(page, request, me) {
      await requireSecretTalks(request, me);
      const friend = await createAccount(request, "aoi");
      await befriend(request, me, friend);
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        "tokuly.chat.v1.SecretTalkService/StartSecretTalk",
        { userId: friend.userId },
        me,
      );
      await rpc(
        request,
        "tokuly.chat.v1.ConversationService/RespondToRequest",
        { conversationId: conversation.id, accept: true },
        friend,
      );
      await openTalk(page, conversation.id);
      await page.getByTestId("photo-input").setInputFiles(picture());
      await keepAsIs(page);
      await page.getByRole("button", { name: "送信", exact: true }).click();
      const message = page.getByTestId("message");
      await expect(message).toHaveCount(1);
      await expect(message).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });
      return message.getByRole("button", { name: "写真をひらく" });
    },
  },
  {
    name: "a note's picture",
    saved: true,
    async go(page, request) {
      await page.goto(
        await noteWith(request, async (author) => [
          await uploadPicture(request, author, picture(), "ASSET_PURPOSE_NOTE_IMAGE"),
        ]),
      );
      return page.getByRole("button", { name: /写真を開く/ }).first();
    },
  },
  {
    name: "a comment's picture",
    saved: false,
    async go(page, request, me) {
      await makeVideoChannel(request, me, "放送部");
      const film = makeTestVideo("places", { width: 320, height: 180, seconds: 2 });
      const clip = await makeVideo(request, me, film, "文化祭のダンス");
      await rpc(
        request,
        "tokuly.engagement.v1.CommentService/CreateComment",
        {
          subject: { type: "SUBJECT_TYPE_VIDEO", id: clip.id },
          text: "ここ好き",
          imageAssetId: await uploadPicture(request, me, picture(), "ASSET_PURPOSE_COMMENT_IMAGE"),
        },
        me,
      );
      await page.goto(`/watch/${clip.shortId}`);
      return page.getByRole("button", { name: "画像を大きく見る" });
    },
  },
  {
    name: "a picture of a community's post",
    saved: false,
    async go(page, request, me) {
      const community = await createCommunity(request, me);
      const { thread } = await rpc<{ thread: { id: string } }>(
        request,
        "tokuly.community.v1.CommunityBoardService/CreateThread",
        {
          channelId: await firstChannelId(request, community, me),
          title: "海",
          body: "きれいだった！",
          assetIds: [await uploadPicture(request, me, picture(), "ASSET_PURPOSE_NOTE_IMAGE")],
        },
        me,
      );
      await page.goto(`/g/${community.handle}/t/${thread.id}`);
      return page.getByRole("button", { name: "画像1を大きく見る" });
    },
  },
  {
    name: "one's own moment",
    saved: true,
    several: true,
    async go(page, request, me) {
      promptReached([me]);
      await page.goto(`/moments/${await postMoment(request, me)}`);
      return page.getByTestId("moment-picture");
    },
  },
];

for (const { name, go, film = false, saved, several = false } of WAYS_IN)
  test(`${name} opens in the viewer, which closes by all that closes one`, async ({
    page,
    request,
    me,
  }, info) => {
    const small = await go(page, request, me);
    await expect(small).toBeVisible({ timeout: 60_000 });
    await isPicture(small.locator("img").first());
    await small.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("page.png") });
    const viewer = viewerOf(page);
    const url = page.url();
    const open = async () => {
      await pressFocused(small);
      await expect(viewer).toBeVisible();
      await (film ? plays(viewer) : isPicture(photoIn(viewer)));
      await atRest(viewer);
    };
    /** Closed, it leaves the page as it was, with the focus where the viewer was opened from. */
    const closed = async () => {
      await expect(viewer).toHaveCount(0);
      expect(page.url()).toBe(url);
      await expect(small).toBeVisible();
      await expect(small).toBeFocused();
    };

    await open();
    await page.screenshot({ path: info.outputPath("viewer.png") });
    await expect(viewer.getByRole("link", { name: "デバイスに保存" })).toHaveCount(saved ? 1 : 0);
    // One alone has no place among others, and no arrow to them.
    await expect(viewer.getByText("1 / 1")).toBeHidden();
    if (!several)
      for (const arrow of await viewer.getByRole("button", { name: /^(前へ|次へ)$/ }).all())
        await expect(arrow).toHaveCSS("opacity", "0");
    await viewer.getByRole("button", { name: "閉じる" }).click();
    await closed();

    await open();
    await page.keyboard.press("Escape");
    await closed();

    await open();
    await page.goBack();
    await closed();

    if (!film) {
      // Beside the photo: over it on a tall screen, at its left on a wide one.
      await open();
      const box = await photoIn(viewer).boundingBox();
      if (!box) throw new Error("no photo");
      const at =
        box.y > box.x ? { x: box.x + 60, y: box.y - 30 } : { x: box.x - 90, y: box.y + 200 };
      // On the photo itself it stays.
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(400);
      await expect(viewer).toBeVisible();
      await page.mouse.click(at.x, at.y);
      await closed();
    }

    if (has(page, "finger")) {
      await open();
      await pullDown(page, viewer);
      await closed();
    }
  });

test("the pictures of a note are gone through by keys, arrows and a finger", async ({
  page,
  request,
  me: _,
}, info) => {
  await page.goto(
    await noteWith(request, (author) =>
      Promise.all(
        [BLUE, RED, [70, 180, 90] as Rgb].map((color) =>
          uploadPicture(request, author, picture(color), "ASSET_PURPOSE_NOTE_IMAGE"),
        ),
      ),
    ),
  );
  await page.getByRole("button", { name: /写真を開く \(2/ }).click();
  const viewer = viewerOf(page);
  const place = (at: number) => expect(viewer.getByText(`${at} / 3`)).toBeVisible();
  await place(2);
  await isPicture(photoIn(viewer));
  await atRest(viewer);
  await page.screenshot({ path: info.outputPath("several.png") });
  await page.keyboard.press("ArrowRight");
  await place(3);
  // The last one: there is none after it.
  await atRest(viewer);
  await page.keyboard.press("ArrowRight");
  await place(3);
  await page.keyboard.press("ArrowLeft");
  await place(2);
  await atRest(viewer);
  const previous = viewer.getByRole("button", { name: "前へ" });
  if (info.project.name === "phone") await expect(previous).toBeHidden();
  else {
    await previous.click();
    await place(1);
    await expect(previous).toBeDisabled();
    // The keys are heard on, though the button that had the focus is off.
    await atRest(viewer);
    await page.keyboard.press("ArrowRight");
    await place(2);
  }
});

test("a photo is enlarged where it is pressed twice, moved about without closing, and is itself again", async ({
  page,
  request,
  me,
}, info) => {
  needs(page, "finger");
  await page.goto(await chatPhotos(request, me, BLUE));
  await page.getByTestId("message").getByRole("button", { name: "写真をひらく" }).click();
  const viewer = viewerOf(page);
  const photo = photoIn(viewer);
  await isPicture(photo);
  await atRest(viewer);
  const width = async () => (await photo.boundingBox())?.width ?? 0;
  const before = await width();
  await photo.dblclick();
  await expect.poll(width).toBeGreaterThan(before * 1.5);
  await atRest(viewer);
  await page.screenshot({ path: info.outputPath("enlarged.png") });
  const slide = viewer.locator(".yarl__slide_current");
  // Moved about the way it is larger than the screen; a drag down moves it too, and closes nothing.
  const wide = info.project.name === "phone";
  const at = async () => {
    const box = await photo.boundingBox();
    return (wide ? box?.x : box?.y) ?? 0;
  };
  const from = await at();
  if (wide) await swipeAcross(page, slide, -120);
  else await swipeDown(page, slide, -120);
  await expect.poll(at).toBeLessThan(from - 20);
  await dragDown(page, slide, 200);
  await page.waitForTimeout(400);
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("a friend's moment is looked at, and not offered to be saved", async ({
  page,
  request,
  me,
}) => {
  const friend = await createVerifiedAccount(request, "haru");
  await befriend(request, me, friend);
  promptReached([me, friend]);
  await postMoment(request, me);
  await page.goto(`/moments/${await postMoment(request, friend)}`);
  const viewer = viewerOf(page);
  // The one that is large is the one that opens; the two are gone through.
  await page.getByTestId("moment-inset").click();
  await page.getByTestId("moment-picture").click();
  await expect(viewer.getByText("2 / 2")).toBeVisible();
  await expect(viewer.getByRole("link")).toHaveCount(0);
});
