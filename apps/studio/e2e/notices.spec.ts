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

test("what happens while the window is behind others is told by the system, unless turned off", async ({
  page,
  request,
}, testInfo) => {
  test.skip(!hasFfmpeg(), "needs ffmpeg");
  test.setTimeout(120_000);
  // The system's notifications are noted instead of shown, and the window has or lacks the focus as asked.
  await page.addInitScript(() => {
    const told: string[] = [];
    let focus = false;
    class Noted {
      static permission = "granted";
      static requestPermission = async () => "granted";
      constructor(title: string, options?: { body?: string }) {
        told.push(`${title} ${options?.body ?? ""}`);
      }
    }
    Object.assign(window, { Notification: Noted, told, focusOn: (on: boolean) => (focus = on) });
    document.hasFocus = () => focus;
  });
  const told = () => page.evaluate(() => (window as unknown as { told: string[] }).told.join("\n"));
  const focus = (on: boolean) =>
    page.evaluate((o) => (window as unknown as { focusOn(on: boolean): void }).focusOn(o), on);

  const streamer = await createAccount(request, "told");
  const channelId = await createChannel(request, streamer, "お知らせてすと");
  const fan = await createAccount(request, "fan");
  const second = await createAccount(request, "second");
  const third = await createAccount(request, "third");
  await createChannel(request, fan, "おとなりの配信者");
  await grantCoins(request, fan);
  const subscribe = (as: typeof fan) =>
    rpc(request, "tokuly.video.v1.ChannelService/Subscribe", { channelId }, as);
  const ours = await goLive(request, streamer, "うしろで回っている配信");
  const theirs = await goLive(request, fan, "レイドしにくる配信");
  try {
    await signIn(page, request, streamer);
    await expect(
      page.locator(`[data-testid="stream-row"][data-stream-id="${ours.streamId}"]`),
    ).toBeVisible();
    // Another view: the stream on air is followed all the same.
    await page.getByRole("button", { name: "クリップ" }).click();

    await subscribe(fan);
    await expect.poll(told).toContain("チャンネル登録されたよ！ fanさんが");
    const handle = streamer.handle;
    await rpc(request, "tokuly.social.v1.FollowService/Follow", { handle }, fan);
    await expect.poll(told).toContain("フォローされたよ！ fanさんが");
    await rpc(
      request,
      "tokuly.live.v1.LiveGiftService/SendGift",
      { streamId: ours.streamId, coins: 50, message: "", idempotencyKey: `g-${ours.streamId}` },
      fan,
    );
    await expect.poll(told).toContain("ギフトが届いたよ！");
    await rpc(
      request,
      "tokuly.live.v1.LiveStreamService/RaidStream",
      { streamId: theirs.streamId, targetStreamId: ours.streamId },
      fan,
    );
    await expect.poll(told).toContain("レイドがきたよ！ おとなりの配信者 から");

    // Turned off, nothing is told.
    await page.getByRole("button", { name: "お知らせ" }).click();
    const dialog = page.getByRole("dialog", { name: "お知らせ" });
    const wanted = dialog.getByRole("checkbox");
    await expect(wanted).toBeChecked();
    await page.screenshot({ path: testInfo.outputPath("notices.png") });
    await wanted.uncheck();
    const before = await told();
    await subscribe(second);
    await page.waitForTimeout(3000);
    expect(await told()).toBe(before);

    // On again, but the streamer is looking at the window.
    await wanted.check();
    await focus(true);
    await subscribe(third);
    await page.waitForTimeout(3000);
    expect(await told()).toBe(before);
  } finally {
    await ours.stop();
    await theirs.stop();
  }
});
