import { expect } from "@playwright/test";
import { createAccount, createChannel, goLive, hasFfmpeg, rpc, signIn, test } from "./helpers";

test("a streamer cuts clips from a stream on air and from its archive, renames and deletes one", async ({
  page,
  request,
}, testInfo) => {
  test.skip(!hasFfmpeg(), "needs ffmpeg");
  test.setTimeout(180_000);
  const streamer = await createAccount(request, "clipper");
  await createChannel(request, streamer, "クリップてすと");
  const { streamId, stop } = await goLive(request, streamer, "名場面だらけの配信");
  try {
    await signIn(page, request, streamer);
    await page.locator(`[data-testid="stream-row"][data-stream-id="${streamId}"]`).click();
    // A few seconds on air, so that there is something to cut.
    await page.waitForTimeout(8000);
    const clips = page.getByTestId("clips");
    await clips.getByRole("button", { name: "クリップを作る" }).click();
    const editor = page.getByTestId("clip-editor");
    await expect(editor.getByTestId("clip-length")).toBeVisible();
    // The handles move by the keyboard too: the end five tenths earlier.
    const end = editor.getByRole("slider", { name: "ここまで" });
    const length = async () =>
      Number.parseFloat((await editor.getByTestId("clip-length").textContent()) ?? "");
    const before = await length();
    await end.focus();
    for (let press = 0; press < 5; press++) await page.keyboard.press("ArrowLeft");
    await expect.poll(length).toBeCloseTo(before - 0.5, 1);
    await editor.getByRole("button", { name: "この範囲をプレビュー" }).click();
    await expect
      .poll(() =>
        editor
          .getByTestId("recording")
          .evaluate((video) => Number.isFinite((video as HTMLVideoElement).duration)),
      )
      .toBe(true);
    await page.screenshot({ path: testInfo.outputPath("clip-live.png") });
    await editor.getByLabel("タイトル").fill("いまの見た？");
    await editor.getByRole("button", { name: "クリップを公開する" }).click();
    // The clip's own window opens, and plays it once it is cut.
    const clip = page.getByTestId("clip");
    await expect(clip).toContainText("いまの見た？");
    await expect(clip).toHaveAttribute("data-status", "2", { timeout: 60_000 });
    await expect
      .poll(() =>
        clip
          .getByTestId("recording")
          .evaluate((video) => (video as HTMLVideoElement).readyState >= 2),
      )
      .toBe(true);
    await page.screenshot({ path: testInfo.outputPath("clip.png") });

    await clip.getByRole("button", { name: "タイトルを変える" }).click();
    await clip.getByLabel("タイトル").fill("伝説の瞬間");
    await clip.getByRole("button", { name: "保存" }).click();
    await expect(clip.getByRole("heading", { name: "伝説の瞬間" })).toBeVisible();
    await page.getByRole("button", { name: "閉じる" }).click();
    await expect(clips.getByTestId("clip-card")).toContainText("伝説の瞬間");
    await rpc(request, "tokuly.live.v1.LiveStreamService/EndStream", { streamId }, streamer);
  } finally {
    await stop();
  }

  // Once it is over, its archive is what clips are cut from.
  await expect(page.getByTestId("archive")).toHaveAttribute("data-status", "ready", {
    timeout: 60_000,
  });
  await page.getByTestId("clips").getByRole("button", { name: "クリップを作る" }).click();
  const editor = page.getByTestId("clip-editor");
  await expect(editor).toBeVisible({ timeout: 60_000 });
  await expect
    .poll(() =>
      editor
        .getByTestId("recording")
        .evaluate((video) => (video as HTMLVideoElement).readyState >= 1),
    )
    .toBe(true);
  await page.screenshot({ path: testInfo.outputPath("clip-archive.png") });
  await editor.getByLabel("タイトル").fill("アーカイブから");
  await editor.getByRole("button", { name: "クリップを公開する" }).click();
  await expect(page.getByTestId("clip")).toContainText("アーカイブから");
  await page.getByRole("button", { name: "閉じる" }).click();

  // Every clip of the channel; one is deleted.
  await page.getByRole("button", { name: "クリップ", exact: true }).click();
  const all = page.getByTestId("clips-view");
  await expect(all.getByTestId("clip-card")).toHaveCount(2);
  await page.screenshot({ path: testInfo.outputPath("clips.png") });
  await all.getByTestId("clip-card").filter({ hasText: "伝説の瞬間" }).click();
  await page.getByTestId("clip").getByRole("button", { name: "クリップを削除" }).click();
  await page
    .getByRole("dialog", { name: "このクリップを削除する？" })
    .getByRole("button", { name: "クリップを削除" })
    .click();
  await expect(page.getByText("クリップを削除したよ")).toBeVisible();
  await expect(all.getByTestId("clip-card")).toHaveCount(1);
});
