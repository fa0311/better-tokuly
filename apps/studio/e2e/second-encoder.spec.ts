import { expect } from "@playwright/test";
import {
  createAccount,
  createChannel,
  goLive,
  hasFfmpeg,
  rpc,
  signIn,
  startEncoder,
  test,
} from "./helpers";

test("the studio says why a second encoder is refused, and nothing in it moves", async ({
  page,
  request,
}, testInfo) => {
  test.skip(!hasFfmpeg(), "needs ffmpeg for the encoders");
  test.setTimeout(120_000);
  const streamer = await createAccount(request, "second");
  await createChannel(request, streamer, "ふたつめのエンコーダー");
  await signIn(page, request, streamer);
  const { streamId, stop } = await goLive(request, streamer, "ふたつの配信ソフト");
  try {
    await page.locator(`[data-testid="stream-row"][data-stream-id="${streamId}"]`).click();
    const state = page.getByTestId("encoder-state");
    await expect(state).toHaveAttribute("data-connected", "true");
    await expect(state).toHaveText("映像を受信中（RTMP）");
    const end = page.getByRole("button", { name: "配信を終了", exact: true });
    const places = async () => [await state.boundingBox(), await end.boundingBox()];
    const before = await places();

    // An application of theirs has a key of its own, and starts sending too.
    const { secret } = await rpc<{ secret: string }>(
      request,
      "tokuly.dev.v1.TokenService/CreateToken",
      { name: "encoder", scopes: ["live:broadcast"] },
      streamer,
    );
    const second = await startEncoder(request, { ...streamer, accessToken: secret }, streamId);
    try {
      await expect(state).toHaveText(
        "もうべつの配信ソフトやデバイスが映像を送っているから、あとからつないだほうはつながらなかったよ。",
      );
    } finally {
      second.kill();
    }
    expect(await places()).toEqual(before);
    await page.screenshot({ path: testInfo.outputPath("second-encoder.png") });
  } finally {
    await stop();
  }
});
