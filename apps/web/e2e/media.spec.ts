import type { APIRequestContext, Page } from "@playwright/test";
import { chromeArgs, fakeDevices } from "./machine-gate";
import { addMediaSheet, chooseFromLibrary, mediaEditor } from "./media";
import { discPicture } from "./pictures";
import { type Account, atRest, befriend, createAccount, expect, make, rpc, test } from "./support";

// Adding media is the same on every surface: one sheet (撮る, ライブラリから選ぶ, ファイル), the
// general camera and the editor. Chrome's fake camera stands in for the device's.
test.use({
  permissions: ["geolocation", "notifications", "camera", "microphone"],
  launchOptions: { args: chromeArgs(...fakeDevices) },
});

const NOTES = "tokuly.notes.v1.NoteService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const MESSAGES = "tokuly.chat.v1.MessageService";

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

async function agreeToNoteRules(request: APIRequestContext, account: Account): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
}

async function conversationWithFriend(request: APIRequestContext, me: Account): Promise<string> {
  const friend = await createAccount(request, "mika");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/OpenDirect`,
    { userId: friend.userId },
    me,
  );
  return conversation.id;
}

async function openConversation(page: Page, conversationId: string): Promise<void> {
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("composer")).toBeVisible();
}

/** Opens the chat composer's add-media sheet (from its menu). */
async function openChatSheet(page: Page): Promise<void> {
  await page.getByTestId("composer").getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "写真・ファイル" }).click();
  await expect(addMediaSheet(page)).toBeVisible();
}

/** The general camera, open from the sheet, once its preview shows a picture. */
async function openCamera(page: Page) {
  await addMediaSheet(page).getByRole("button", { name: /^撮る/ }).click();
  const camera = page.getByTestId("general-camera");
  await expect(camera.getByTestId("camera-preview")).toBeVisible();
  await expect(camera.getByRole("button", { name: "撮る", exact: true })).toBeEnabled({
    timeout: 15_000,
  });
  return camera;
}

test("a note's picture is taken with the camera, cropped and turned, then posted", async ({
  page,
  me,
  request,
}) => {
  await agreeToNoteRules(request, me);
  await page.goto("/notes?tab=home");
  await make(page, "ノートを書く");
  await page.getByRole("button", { name: "写真・動画をつける" }).click();

  // The sheet says what the note takes before anything is chosen.
  const sheet = addMediaSheet(page);
  await expect(sheet).toContainText("写真・動画");
  await expect(sheet).toContainText("10件まで");
  await expect(sheet.getByRole("button", { name: /ファイル/ })).toHaveCount(0);

  const camera = await openCamera(page);
  // Zoom: the levels the camera offers, by button (pinching does the same).
  await expect(camera.getByRole("group", { name: "ズーム" })).toBeVisible();
  await camera.getByRole("button", { name: "2倍" }).click();
  await camera.getByRole("button", { name: "撮る", exact: true }).click();
  await expect(camera).toHaveCount(0);

  // Straight into the editor: crop and turn, then the picture is used.
  const editor = mediaEditor(page);
  // Where its lines are while the editor is at rest: the picture's new shape moves none of them.
  const reset = editor.getByRole("button", { name: "もとにもどす" });
  await atRest(reset);
  const before = await reset.boundingBox();
  await editor.getByRole("button", { name: "切りとる" }).click();
  await editor.getByRole("button", { name: "回転" }).click();
  await editor.getByRole("radio", { name: "正方形" }).click();
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor.getByTestId("editor-preview")).toBeVisible();
  // The pointer was left over it, and a button under the pointer is lifted by a pixel.
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await reset.boundingBox())?.y).toBeCloseTo(before!.y, 0);
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor).toHaveCount(0);

  await expect(page.locator('[data-testid="upload"][data-status="ready"]')).toBeVisible({
    timeout: 60_000,
  });
  const text = `e2e カメラで撮った ${tag()}`;
  await page.getByTestId("composer").getByRole("textbox", { name: "今何してる？" }).fill(text);
  await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
  const posted = page.locator('[data-testid="note"]', { hasText: text });
  await expect(posted.getByRole("button", { name: /写真を開く/ }).locator("img")).toBeVisible();
});

test("a chat video is recorded with the camera, trimmed and sent", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(120_000);
  const conversationId = await conversationWithFriend(request, me);
  await openConversation(page, conversationId);
  await openChatSheet(page);
  // Chat also takes any file.
  await expect(addMediaSheet(page).getByRole("button", { name: /ファイル/ })).toBeVisible();

  const camera = await openCamera(page);
  await camera.getByRole("radio", { name: "動画" }).click();
  const record = camera.getByRole("button", { name: "録画する" });
  await expect(record).toBeEnabled({ timeout: 15_000 });
  await record.click();
  await expect(camera.getByRole("timer")).toBeVisible();
  await page.waitForTimeout(2_500);
  await camera.getByRole("button", { name: "録画をとめる" }).click();
  await expect(camera).toHaveCount(0);

  // A video gets the trim: the part kept, then it is in the composer.
  const editor = mediaEditor(page);
  await expect(editor.getByTestId("trim-tool")).toBeVisible();
  await expect(editor.getByText(/を使うよ/)).toBeVisible({ timeout: 15_000 });
  // The start moves half a second in; the cut is made in the browser.
  const start = editor.getByRole("slider", { name: "使うところ" }).first();
  for (let step = 0; step < 5; step++) await start.press("ArrowRight");
  await expect(editor.getByText(/0:00\.5 〜/)).toBeVisible();
  await editor.getByRole("button", { name: "これでOK" }).click();
  // Copied in a moment, or encoded anew where the next key frame is too far off, as in a recording made
  // on a busy machine: then it takes as long as it takes, and the page says how far it is.
  const progress = async () => (await editor.getByText(/切りとり中…/).allTextContents())[0];
  for (let last = await progress(); last !== undefined; last = await progress())
    await expect.poll(progress, { message: "the cut goes on" }).not.toBe(last);
  await expect(page.getByTestId("attachment-chip")).toHaveCount(1);

  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(async () => {
    const { messages } = await rpc<{
      messages?: { attachments?: { kind: string; status?: string }[] }[];
    }>(request, `${MESSAGES}/ListMessages`, { conversationId }, me);
    // A video the server made ready: a cut that lost its picture is sound alone in a video's
    // file, which the server refuses.
    expect(messages?.flatMap((message) => message.attachments ?? [])).toContainEqual(
      expect.objectContaining({ kind: "ASSET_KIND_VIDEO", status: "ASSET_STATUS_READY" }),
    );
  }).toPass({ timeout: 60_000 });
});

test("a chat picture chosen from the library loses its background before it is sent", async ({
  page,
  me,
  request,
}) => {
  const conversationId = await conversationWithFriend(request, me);
  await openConversation(page, conversationId);
  await chooseFromLibrary(
    page,
    () => openChatSheet(page),
    discPicture("neko.png", [230, 40, 60], 240),
  );

  const editor = mediaEditor(page);
  await editor.getByRole("button", { name: "背景を消す" }).click();
  await expect(editor.getByTestId("cutout-stage")).toBeVisible();
  // The server's model where it runs, the colour of the corners otherwise: one undoable step.
  await editor.getByRole("button", { name: "背景を消す" }).click();
  await expect(editor.getByRole("button", { name: "もとに戻す" })).toBeEnabled({ timeout: 30_000 });
  await editor.getByRole("button", { name: "これでOK" }).click();
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(page.getByTestId("attachment-chip")).toHaveCount(1);
  await expect(page.getByTestId("attachment-chip").locator("img")).toHaveAttribute(
    "alt",
    /\.webp$/,
  );
});

test.describe("before the browser allows the camera", () => {
  test("the camera explains itself first and opens from a tap on the explanation", async ({
    page,
    me,
    request,
  }) => {
    // Chrome's fake prompt reports the camera as allowed; a browser that has not been asked yet
    // answers "prompt".
    await page.addInitScript(() => {
      const query = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (descriptor) =>
        descriptor.name === ("camera" as PermissionName)
          ? Promise.resolve({ state: "prompt" } as PermissionStatus)
          : query(descriptor);
    });
    const conversationId = await conversationWithFriend(request, me);
    await openConversation(page, conversationId);
    await openChatSheet(page);
    await addMediaSheet(page).getByRole("button", { name: /^撮る/ }).click();
    const camera = page.getByTestId("general-camera");
    await expect(camera.getByTestId("permission-camera")).toHaveAttribute("data-state", "ask");
    await expect(camera.getByTestId("camera-preview")).toHaveCount(0);
    await camera.getByRole("button", { name: "許可する" }).click();
    await expect(camera.getByTestId("camera-preview")).toBeVisible();
    await camera.getByRole("button", { name: "とじる" }).click();
    await expect(camera).toHaveCount(0);
  });
});
