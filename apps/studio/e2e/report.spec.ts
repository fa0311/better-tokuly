import { expect } from "@playwright/test";
import {
  createAccount,
  createChannel,
  goLive,
  grantCoins,
  hasFfmpeg,
  rpc,
  signIn,
  test,
} from "./helpers";

test("a streamer reads how an ended stream went", async ({ page, request }, testInfo) => {
  // The stream goes on air from a real encoder: ffmpeg's test pattern over RTMP.
  test.skip(!hasFfmpeg(), "needs ffmpeg");
  const streamer = await createAccount(request, "report");
  await createChannel(request, streamer, "ふりかえりてすと");
  const viewer = await createAccount(request, "watcher");
  const { streamId, stop } = await goLive(request, streamer, "ふりかえり用の配信");
  try {
    // One line of chat and one gift; then the end.
    await grantCoins(request, viewer);
    await rpc(
      request,
      "tokuly.live.v1.LiveGiftService/SendGift",
      { streamId, coins: 50, message: "おつかれ！", idempotencyKey: `gift-${viewer.handle}` },
      viewer,
    );
    await rpc(
      request,
      "tokuly.live.v1.LiveChatService/SendChatMessage",
      { streamId, text: "おつかれさま！" },
      viewer,
    );
    await rpc(request, "tokuly.live.v1.LiveStreamService/EndStream", { streamId }, streamer);
  } finally {
    await stop();
  }

  await signIn(page, request, streamer);
  // Every stream that was, with what happened in it, and the gifts of all of them.
  await page.getByRole("button", { name: "配信のふりかえり" }).click();
  const view = page.getByTestId("reports-view");
  const row = view.locator(`[data-testid="report-row"][data-stream-id="${streamId}"]`);
  await expect(row).toContainText("ふりかえり用の配信");
  await expect(row.getByRole("cell").last()).toHaveText("50");
  await expect(view.getByTestId("gifts-total")).toContainText("50");
  await expect(view.getByTestId("gift-row")).toContainText("ふりかえり用の配信");
  await page.screenshot({ path: testInfo.outputPath("reports.png") });

  // A row leads to the stream and its whole report.
  await row.getByRole("button").click();
  const report = page.getByTestId("report");
  await expect(report).toContainText("配信のふりかえり");
  // The line and the gift, which the chat shows too.
  await expect(report.getByTestId("report-chat")).toContainText("2");
  await expect(report.getByTestId("report-peak")).toBeVisible();
  // How to broadcast (the app or an encoder) is gone with the stream.
  await expect(page.getByTestId("broadcast")).toHaveCount(0);
});
