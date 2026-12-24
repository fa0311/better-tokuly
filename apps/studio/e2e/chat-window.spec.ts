import { expect } from "@playwright/test";
import {
  createAccount,
  createChannel,
  goLive,
  hasFfmpeg,
  personalStamp,
  rpc,
  signIn,
  test,
} from "./helpers";

test("the chat has a window of its own, which works while the main one shows something else", async ({
  page,
  request,
}, testInfo) => {
  test.skip(!hasFfmpeg(), "needs ffmpeg");
  test.setTimeout(120_000);
  const streamer = await createAccount(request, "beside");
  await createChannel(request, streamer, "となりのチャット");
  await personalStamp(request, streamer, "みぎどなり");
  const fan = await createAccount(request, "viewer");
  const { streamId, stop } = await goLive(request, streamer, "ゲームのとなりで読むチャット");
  const say = (text: string) =>
    rpc(request, "tokuly.live.v1.LiveChatService/SendChatMessage", { streamId, text }, fan);
  try {
    await signIn(page, request, streamer);
    await page.locator(`[data-testid="stream-row"][data-stream-id="${streamId}"]`).click();
    const opened = page.waitForEvent("popup");
    await page.getByRole("button", { name: "チャットを別のウィンドウで開く" }).click();
    const beside = await opened;
    await expect(beside).toHaveTitle("チャット · ゲームのとなりで読むチャット");
    const lines = beside.getByTestId("chat-line");

    // The main window looks at something else; the chat goes on, both ways.
    await page.getByRole("button", { name: "クリップ" }).first().click();
    await say("よこから見てるよ！");
    await expect(lines.filter({ hasText: "よこから見てるよ！" })).toBeVisible();
    await beside.getByRole("textbox", { name: "チャットにメッセージを書く" }).fill("ようこそ！");
    await beside.keyboard.press("Enter");
    await expect(lines.filter({ hasText: "ようこそ！" })).toBeVisible();

    // What opens over the chat opens in its window.
    await beside.getByRole("button", { name: "スタンプ" }).click();
    await expect(beside.getByTestId("stamp-picker")).toBeVisible();
    await beside.screenshot({ path: testInfo.outputPath("chat-window-stamps.png") });
    await beside.keyboard.press("Escape");
    await beside.getByRole("button", { name: "チャットの設定" }).click();
    await expect(beside.getByTestId("chat-settings")).toBeVisible();
    await beside.keyboard.press("Escape");
    await expect(beside.getByTestId("chat-settings")).toBeHidden();
    await beside.screenshot({ path: testInfo.outputPath("chat-window.png") });

    // The button that opened it closes it, and it can be opened again.
    await page.getByRole("button", { name: "配信", exact: true }).click();
    const toggle = page.getByRole("button", { name: "チャットのウィンドウを閉じる" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.screenshot({ path: testInfo.outputPath("chat-window-main.png") });
    const closed = beside.waitForEvent("close");
    await toggle.click();
    await closed;
    const again = page.waitForEvent("popup");
    await page.getByRole("button", { name: "チャットを別のウィンドウで開く" }).click();
    const second = await again;
    await expect(second.getByTestId("chat-line")).toHaveCount(2);
    // Closed by the person: the button knows.
    await second.close();
    await expect(
      page.getByRole("button", { name: "チャットを別のウィンドウで開く" }),
    ).toBeVisible();
  } finally {
    await stop();
  }
});
