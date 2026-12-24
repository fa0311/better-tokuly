import fs from "node:fs";
import path from "node:path";
import type { APIRequestContext } from "@playwright/test";
import { type Account, createAccount, expect, refusedForGuest, rpc, test } from "./support";

// Someone without an account opens the page of one public thing and reads it; what takes an
// account opens the one sign-up prompt, and every other page asks to sign in
// (`src/features/guest`, `routes/_app.tsx`).

const NOTES = "tokuly.notes.v1.NoteService";
const CHANNELS = "tokuly.video.v1.ChannelService";
const VIDEOS = "tokuly.video.v1.VideoService";
const MEDIA = "tokuly.media.v1.MediaService";
const CLIPS = "tokuly.live.v1.ClipService";

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

async function post(request: APIRequestContext, as: Account, text: string): Promise<string> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, as);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, as);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_PUBLIC" },
    as,
  );
  return note.id;
}

/** A published video for everyone on a channel of `owner`. */
async function publish(request: APIRequestContext, owner: Account, title: string) {
  const { channel } = await rpc<{ channel: { summary: { handle: string } } }>(
    request,
    `${CHANNELS}/CreateChannel`,
    { handle: `ch_${tag()}`, name: `ゲストのチャンネル${tag()}` },
    owner,
  );
  const file = path.join(import.meta.dirname, "fixtures", "remote-clip.mp4");
  const bytes = fs.readFileSync(file);
  const upload = await rpc<{
    uploadId: string;
    putUrl: string;
    putHeaders?: Record<string, string>;
  }>(
    request,
    `${MEDIA}/CreateUpload`,
    {
      purpose: "ASSET_PURPOSE_VIDEO",
      fileName: path.basename(file),
      contentType: "video/mp4",
      sizeBytes: String(bytes.length),
    },
    owner,
  );
  const put = await request.put(upload.putUrl, { data: bytes, headers: upload.putHeaders ?? {} });
  expect(put.ok(), "upload of the test video").toBeTruthy();
  const { asset } = await rpc<{ asset: { id: string } }>(
    request,
    `${MEDIA}/CompleteUpload`,
    { uploadId: upload.uploadId },
    owner,
  );
  const created = await rpc<{ video: { summary: { id: string } } }>(
    request,
    `${VIDEOS}/CreateVideo`,
    { assetId: asset.id, title, visibility: "VISIBILITY_PUBLIC" },
    owner,
  );
  const videoId = created.video.summary.id;
  await expect(async () => {
    const current = await rpc<{ video: { summary: { processing: string } } }>(
      request,
      `${VIDEOS}/GetVideo`,
      { videoId },
      owner,
    );
    expect(current.video.summary.processing).toBe("PROCESSING_STATE_READY");
  }).toPass({ timeout: 90_000 });
  await rpc(request, `${VIDEOS}/PublishVideo`, { videoId }, owner);
  return { videoId, channel: channel.summary.handle };
}

test("a guest reads a public note and profile, is asked to sign up for an action, and comes back after signing in", async ({
  page,
  request,
}) => {
  const author = await createAccount(request, "author");
  const text = `e2e だれでも読めるノート ${tag()}`;
  const noteId = await post(request, author, text);

  const refused = refusedForGuest(page);
  await page.goto(`/notes/${noteId}`);
  await expect(page.getByTestId("guest-shell")).toBeVisible();
  await expect(page.getByText(text)).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(refused, "reads a guest may not make").toEqual([]);

  // An action that takes an account: the one prompt, without the refusal's own toast.
  await page.getByRole("button", { name: "いいね" }).first().click();
  const prompt = page.getByRole("dialog", { name: "アカウントをつくってつづけよう！" });
  await expect(prompt).toBeVisible();
  await expect(page.getByText("ログインが必要だよ")).toBeHidden();
  // Back closes the prompt and stays on the note.
  await page.goBack();
  await expect(prompt).toBeHidden();
  await expect(page.getByText(text)).toBeVisible();

  // The byline opens the author's profile, read-only too.
  await page.goto(`/u/${author.handle}`);
  await expect(page.getByRole("heading", { name: author.displayName })).toBeVisible();
  await page.waitForLoadState("networkidle");
  // The like above asked before sending: nothing so far was refused, a profile's reads included.
  expect(refused, "reads a guest may not make").toEqual([]);
  await page.getByRole("button", { name: "ともだちになる" }).click();
  await expect(prompt).toBeVisible();

  // The way in comes back to the page it was pressed on.
  await prompt.getByTestId("guest-sign-in").click();
  await expect(page).toHaveURL(new RegExp(`/login\\?redirect=%2Fu%2F${author.handle}$`));
  await page.getByLabel("メールアドレス または ハンドル").fill(author.handle);
  await page.getByLabel("パスワード", { exact: true }).fill("correct horse battery");
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${author.handle}$`));
  await expect(page.getByTestId("guest-shell")).toBeHidden();
});

test("a guest gets no profile of somebody strangers cannot find, and every page that is not a public thing asks to sign in", async ({
  page,
  request,
}) => {
  const hidden = await createAccount(request, "hidden");
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { discoverableTo: "AUDIENCE_NOBODY" } },
    hidden,
  );
  await page.goto(`/u/${hidden.handle}`);
  await expect(page.getByText("ユーザーが見つからないよ")).toBeVisible();
  await expect(page.getByText(hidden.handle)).toBeHidden();

  await page.goto("/map");
  await expect(page).toHaveURL(/\/login\?redirect=%2Fmap$/);

  // The logo of a guest's page leads to the front page, not to the sign-in form.
  await page.goto(`/u/${hidden.handle}`);
  await page.getByTestId("guest-shell").getByRole("link", { name: "Tokuly" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("a guest watches a public video and opens its channel", async ({ page, request }) => {
  test.slow();
  const owner = await createAccount(request, "creator");
  const title = `e2e ゲストが見る動画 ${tag()}`;
  const { videoId, channel } = await publish(request, owner, title);

  const refused = refusedForGuest(page);
  await page.goto(`/watch/${videoId}`);
  await expect(page.getByTestId("guest-shell")).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(refused, "reads a guest may not make").toEqual([]);
  await page.getByRole("button", { name: "登録", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "アカウントをつくってつづけよう！" }),
  ).toBeVisible();
  await page.goBack();

  // The subscription was sent and refused, which opened the prompt; the channel reads nothing more.
  refused.length = 0;
  await page.goto(`/c/${channel}`);
  await expect(page.getByText(title)).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(refused, "reads a guest may not make").toEqual([]);
});

test("a guest plays a clip of a public video", async ({ page, request }) => {
  test.slow();
  const owner = await createAccount(request, "clipper");
  const { videoId } = await publish(request, owner, `e2e クリップの元 ${tag()}`);
  const title = `e2e ゲストのクリップ ${tag()}`;
  const { clip } = await rpc<{ clip: { id: string; shortId: string } }>(
    request,
    `${CLIPS}/CreateClip`,
    { videoId, title, startSeconds: 0.5, durationSeconds: 2 },
    owner,
  );
  await expect(async () => {
    const current = await rpc<{ clip: { status: string } }>(request, `${CLIPS}/GetClip`, {
      clipId: clip.id,
    });
    expect(current.clip.status).toBe("CLIP_STATUS_READY");
  }).toPass({ timeout: 90_000 });

  const refused = refusedForGuest(page);
  await page.goto(`/clip/${clip.shortId}`);
  await expect(page.getByTestId("guest-shell")).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  // It plays by itself, to the end: two seconds of the video.
  await expect(page.getByTestId("video-player")).toHaveAttribute("data-state", "ended", {
    timeout: 20_000,
  });
  expect(refused, "reads a guest may not make").toEqual([]);

  await page.getByRole("button", { name: "いいね" }).first().click();
  await expect(
    page.getByRole("dialog", { name: "アカウントをつくってつづけよう！" }),
  ).toBeVisible();
});
