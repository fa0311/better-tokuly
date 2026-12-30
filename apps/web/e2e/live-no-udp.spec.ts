import { createChannel, createStream, FAKE_CAMERA, goLiveFromEncoder } from "./streams";
import { expect as baseExpect, test } from "./support";

// A network that lets no UDP through: Chrome sends WebRTC over a proxy or TCP only, as by the setting of
// that name (`chrome_command_line_pref_store.cc`), and the media server listens on UDP.

// Going live and the media server take a while on a busy machine.
const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 180_000 });

test.use({
  launchOptions: {
    args: [
      ...FAKE_CAMERA.launchOptions.args,
      "--webrtc-ip-handling-policy=disable_non_proxied_udp",
    ],
  },
});

test("the picture does not wait until WebRTC is given up, and stays when it is", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: true });
  const stop = await goLiveFromEncoder(request, me, stream);
  try {
    await page.goto(`/live/${stream.shortId}`);
    const player = page.getByTestId("live-player");
    const realtime = page.getByRole("button", { name: "低遅延モード" });
    await expect(player).toHaveAttribute("data-playing", "true");
    await expect(player).toHaveAttribute("data-transport", "hls");
    await expect(realtime).toHaveAttribute("aria-pressed", "true");
    await expect(realtime).toHaveAttribute("aria-pressed", "false");
    await expect(player).toHaveAttribute("data-playing", "true");
  } finally {
    stop();
  }
});
