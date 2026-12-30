import { expect } from "@playwright/test";
import { createAccount, createChannel, goLive, hasFfmpeg, rpc, signIn, test } from "./helpers";

test("a streamer watches their stream as viewers get it, and reaches its archive once over", async ({
  page,
  request,
}, testInfo) => {
  test.skip(!hasFfmpeg(), "needs ffmpeg for the encoder");
  test.setTimeout(240_000);
  const streamer = await createAccount(request, "monitor");
  await createChannel(request, streamer, "モニターてすと");
  await signIn(page, request, streamer);
  // An encoder (ffmpeg's test pattern over RTMP), as OBS would send it.
  const { streamId, stop } = await goLive(request, streamer, "モニターで確認する配信");
  try {
    await page.locator(`[data-testid="stream-row"][data-stream-id="${streamId}"]`).click();

    // The monitor plays what viewers get: low latency first (the stream's setting), silent.
    const monitor = page.getByTestId("monitor");
    const video = monitor.getByTestId("monitor-video");
    await expect(video).toHaveAttribute("data-transport", "webrtc", { timeout: 30_000 });
    await expect(video).toHaveAttribute("data-playing", "true", { timeout: 30_000 });
    await expect(monitor.getByTestId("monitor-latency")).toHaveText("遅延ほぼなし");
    await expect(monitor.getByRole("button", { name: "音を出す" })).toBeVisible();
    await expect(monitor).toContainText("視聴者は低遅延で見ているよ");

    // Over HLS too, with how far behind it is.
    await monitor.getByRole("button", { name: "HLS" }).click();
    await expect(video).toHaveAttribute("data-transport", "hls");
    await expect(video).toHaveAttribute("data-playing", "true", { timeout: 45_000 });
    await expect(monitor.getByTestId("monitor-latency")).toHaveText(/遅延 約\d+秒/, {
      timeout: 30_000,
    });
    await page.screenshot({ path: testInfo.outputPath("monitor-live.png") });
  } finally {
    await stop();
  }

  // Over: the monitor goes, the archive is made, and it opens on the web.
  await expect(page.getByTestId("monitor")).toHaveCount(0, { timeout: 30_000 });
  const archive = page.getByTestId("archive");
  await expect(archive).toHaveAttribute("data-status", "ready", { timeout: 150_000 });
  const read = await rpc<{ stream: { archiveVideoId?: string; summary: { shortId: string } } }>(
    request,
    "tokuly.live.v1.LiveStreamService/GetStream",
    { streamId },
    streamer,
  );
  expect(read.stream.archiveVideoId).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath("archive-ready.png") });
  const opened = page.waitForEvent("popup");
  await archive.getByRole("button", { name: "アーカイブを見る" }).click();
  expect(new URL((await opened).url()).pathname).toBe(`/live/${read.stream.summary.shortId}`);
});

for (const { sound, way, viewers } of [
  { sound: "aac", way: "hls", viewers: "音が Opus じゃないから、視聴者は HLS で見ているよ" },
  { sound: "opus", way: "webrtc", viewers: "視聴者は低遅延で見ているよ" },
] as const)
  test(`the monitor of a low-latency stream has its sound, as viewers get it (${sound})`, async ({
    page,
    request,
  }) => {
    test.skip(!hasFfmpeg(), "needs ffmpeg for the encoder");
    test.setTimeout(150_000);
    const streamer = await createAccount(request, "monitor");
    await createChannel(request, streamer, "モニターてすと");
    await signIn(page, request, streamer);
    const { streamId, stop } = await goLive(request, streamer, "音を確認する配信", sound);
    try {
      await page.locator(`[data-testid="stream-row"][data-stream-id="${streamId}"]`).click();
      const monitor = page.getByTestId("monitor");
      const video = monitor.getByTestId("monitor-video");
      await expect(video).toHaveAttribute("data-playing", "true", { timeout: 30_000 });
      await expect(video).toHaveAttribute("data-transport", way);
      await expect(monitor).toContainText(viewers);
      const heard = () =>
        video.evaluate((stage) => {
          const [hls, realtime] = stage.querySelectorAll("video");
          const decoded = (hls as unknown as { webkitAudioDecodedByteCount: number })
            .webkitAudioDecodedByteCount;
          const tracks = (realtime?.srcObject as MediaStream | null)?.getAudioTracks() ?? [];
          return {
            hls: !hls?.muted && decoded > 0,
            webrtc: !realtime?.muted && tracks.some((it) => it.enabled && !it.muted),
          };
        });
      expect(await heard()).toEqual({ hls: false, webrtc: false });
      await monitor.getByRole("button", { name: "音を出す" }).click();
      await expect.poll(heard).toEqual({ hls: way === "hls", webrtc: way === "webrtc" });

      // Asked for WebRTC: what plays goes on, with its sound.
      await monitor.getByRole("button", { name: "低遅延(WebRTC)" }).click();
      await page.waitForTimeout(2000);
      await expect(video).toHaveAttribute("data-playing", "true");
      await expect(video).toHaveAttribute("data-transport", way);
      expect(await heard()).toEqual({ hls: way === "hls", webrtc: way === "webrtc" });
    } finally {
      await stop();
    }
  });
