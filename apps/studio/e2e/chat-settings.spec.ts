import { fromBinary } from "@bufbuild/protobuf";
import { expect } from "@playwright/test";
import { live } from "@tokuly/api";
import { createAccount, createChannel, personalStamp, rpc, signIn, test } from "./helpers";

const STREAMS = "tokuly.live.v1.LiveStreamService";

test("a streamer sets every rule of the chat and sends a stamp", async ({
  page,
  request,
}, testInfo) => {
  const streamer = await createAccount(request, "rules");
  const channelId = await createChannel(request, streamer, "ルールてすと");
  await personalStamp(request, streamer, "あおまる");
  const { stream } = await rpc<{ stream: { summary: { id: string } } }>(
    request,
    `${STREAMS}/CreateStream`,
    { channelId, title: "まったり雑談", visibility: "VISIBILITY_PUBLIC" },
    streamer,
  );
  const streamId = stream.summary.id;
  await signIn(page, request, streamer);
  await page.getByTestId("stream-row").first().click();

  // A stamp of their own, from the picker, lands in the chat.
  await page.getByRole("button", { name: "スタンプ", exact: true }).click();
  const picker = page.getByTestId("stamp-picker");
  await picker.getByRole("tab", { name: "じぶんのスタンプ" }).click();
  const stamp = picker.getByRole("button", { name: "あおまる" });
  await expect(stamp).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("stamp-picker.png") });
  await stamp.click();
  await expect(picker).toHaveCount(0);
  await expect(page.getByTestId("chat-line").getByRole("img", { name: "あおまる" })).toBeVisible();

  // Every rule at once: subscribers, a minute apart, no links, no stamps.
  await page.getByRole("button", { name: "チャットの設定" }).click();
  const settings = page.getByTestId("chat-settings");
  const save = settings.getByRole("button", { name: "保存する" });
  await expect(save).toBeDisabled();
  await settings.getByLabel("書き込める人").selectOption({ label: "登録者のみ" });
  await settings.getByLabel("低速モード").selectOption({ label: "1分" });
  await settings.getByLabel("リンクを許可する").uncheck();
  await settings.getByLabel("スタンプを許可する").uncheck();
  await page.screenshot({ path: testInfo.outputPath("chat-settings.png") });
  await save.click();
  await expect(page.getByText("チャットの設定を保存したよ")).toBeVisible();
  await expect(settings).toHaveCount(0);
  const read = await rpc<{ stream: { chat: Record<string, unknown> } }>(
    request,
    `${STREAMS}/GetStream`,
    { streamId },
    streamer,
  );
  expect(read.stream.chat).toMatchObject({
    enabled: true,
    audience: "CHAT_AUDIENCE_SUBSCRIBERS",
    slowModeSeconds: 60,
    linkPolicy: "LINK_POLICY_BLOCK",
  });
  expect(read.stream.chat.stampsEnabled ?? false).toBe(false);
  // The panel follows: the quick choice shows the minute, and stamps cannot be sent.
  await expect(page.getByTestId("slow-mode")).toHaveValue("60");
  await expect(page.getByRole("button", { name: "スタンプ", exact: true })).toBeDisabled();
});

test("a planned stream's link is copied when it is made, and later from its page", async ({
  page,
  request,
}, testInfo) => {
  const streamer = await createAccount(request, "linker");
  await createChannel(request, streamer, "リンクてすと");
  await signIn(page, request, streamer);

  await page.getByRole("button", { name: "配信を作る" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("タイトル").fill("金曜の夜の予約配信");
  await dialog.getByLabel("日時を決めて予約する").check();
  await dialog.getByRole("button", { name: "配信を予約する" }).click();
  await expect(page.getByTestId("stream-view")).toBeVisible();

  const copied = () => page.evaluate(() => navigator.clipboard.readText());
  const toast = page.locator("[data-sonner-toast]");
  await page.screenshot({ path: testInfo.outputPath("scheduled.png") });
  await toast.getByRole("button", { name: "リンクをコピー" }).click();
  await expect.poll(copied).toMatch(/\/live\/[\w-]+$/);
  const link = await copied();

  await page.evaluate(() => navigator.clipboard.writeText(""));
  await page.getByTestId("stream-view").getByRole("button", { name: "リンクをコピー" }).click();
  await expect.poll(copied).toBe(link);
});

test("a stream is made on the map when the streamer says so", async ({
  page,
  request,
}, testInfo) => {
  const streamer = await createAccount(request, "mapper");
  await createChannel(request, streamer, "ちずてすと");
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat: 35.7101, lng: 139.8107 },
          accuracyMeters: 10,
          recordedAt: new Date().toISOString(),
        },
      ],
    },
    streamer,
  );
  await signIn(page, request, streamer);
  await page.getByRole("button", { name: "配信を作る" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("タイトル").fill("スカイツリーのふもとから");
  const onMap = dialog.getByTestId("on-the-map");
  await expect(onMap.getByRole("checkbox")).toBeEnabled();
  // A planned stream is not put on the map: the line stays where it is and says why.
  await dialog.getByLabel("日時を決めて予約する").check();
  await expect(onMap.getByRole("checkbox")).toBeDisabled();
  await expect(onMap).toContainText("あとで公開するものにはつかないよ");
  await dialog.getByLabel("日時を決めて予約する").uncheck();
  await onMap.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("on-the-map.png") });
  const sent = page.waitForRequest((call) => call.url().endsWith("/CreateStream"));
  await onMap.getByRole("checkbox").setChecked(true);
  await dialog.getByRole("button", { name: "配信を作る" }).click();
  const body = (await sent).postDataBuffer() ?? new Uint8Array();
  const made = fromBinary(live.CreateStreamRequestSchema, body);
  expect(made.title).toBe("スカイツリーのふもとから");
  expect(made.onMap).toBe(true);
  await expect(page.getByTestId("stream-view")).toBeVisible();
});
