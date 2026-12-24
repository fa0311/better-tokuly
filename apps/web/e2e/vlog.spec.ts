import { readFile } from "node:fs/promises";
import type { APIRequestContext } from "@playwright/test";
import { postVlog } from "./moments";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

// A vlog is an upload the server processes before it is posted.
test.describe.configure({ timeout: 150_000 });

// Chrome's fake camera and microphone stand in for the device's: the browser films by itself.
test.use({
  permissions: ["geolocation", "notifications", "camera", "microphone"],
  launchOptions: {
    args: [
      "--disable-dev-shm-usage",
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});

const SHORT = "2秒Vlogを撮る";

test("two seconds are filmed in the browser, posted with a word, and play as one's day", async ({
  page,
  me,
  request,
}) => {
  await page.goto("/vlog");
  await expect(page.getByTestId("nothing-friendsVlogs")).toBeVisible();
  await page.getByRole("link", { name: SHORT }).click();

  const camera = page.getByTestId("general-camera");
  const record = camera.getByRole("button", { name: "録画する" });
  await expect(record).toBeEnabled({ timeout: 20_000 });
  await record.click();
  // It stops by itself after two seconds, and nothing asks to trim it.
  await expect(camera).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId("vlog-preview")).toBeVisible();
  await page.getByRole("textbox", { name: "ひとこと" }).fill("帰り道");
  await page.getByRole("button", { name: "のせる", exact: true }).click();

  await expect(page).toHaveURL(/\/vlog\?tab=mine$/, { timeout: 90_000 });
  const mine = page.getByTestId("my-vlogs");
  await expect(mine.getByTestId("vlog-tile")).toHaveCount(1);
  await expect(mine.getByText("帰り道")).toBeVisible();
  await expect(page.getByTestId("vlog-day")).toContainText("きょう");
  await expect(page.getByTestId("vlog-day")).toContainText("1本");

  const { year, month } = todayInTokyo();
  const { days } = await rpc<{ days: { count: number }[] }>(
    request,
    "tokuly.moments.v1.VlogService/GetVlogCalendar",
    { year, month },
    me,
  );
  expect(days).toMatchObject([{ count: 1 }]);

  // The day plays through and closes by itself after its last clip.
  await mine.getByRole("button", { name: "つづけて再生" }).click();
  await expect(page.getByTestId("vlog-player-place")).toContainText("1 / 1");
  await expect
    .poll(() =>
      page
        .getByTestId("vlog-player-clip")
        .evaluate((video: HTMLVideoElement) => video.currentTime)
        .catch(() => 1),
    )
    .toBeGreaterThan(0);
  await expect(page.getByTestId("vlog-player")).toBeHidden({ timeout: 15_000 });
});

test("a filter and a drawing become part of the clip", async ({ page, me, request }) => {
  await page.goto("/vlog/new");
  const camera = page.getByTestId("general-camera");
  const record = camera.getByRole("button", { name: "録画する" });
  await expect(record).toBeEnabled({ timeout: 20_000 });
  await record.click();
  await expect(camera).toBeHidden({ timeout: 10_000 });

  await page.getByRole("radio", { name: "モノクロ" }).click();
  const pen = page.getByRole("radio", { name: "ピンク" });
  await pen.click();
  const canvas = page.getByTestId("vlog-canvas");
  const lines = canvas.locator("path");
  const box = (await canvas.boundingBox())!;
  const draw = async (down: number) => {
    const y = box.y + box.height * down;
    await page.mouse.move(box.x + box.width * 0.2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, y, { steps: 8 });
    await page.mouse.up();
  };
  await draw(0.5);
  await draw(0.7);
  await expect(lines).toHaveCount(2);
  await page.getByRole("button", { name: "ひとつ戻す" }).click();
  await expect(lines).toHaveCount(1);
  // The pen is put down: the clip takes no more lines.
  await pen.click();
  await draw(0.3);
  await expect(lines).toHaveCount(1);

  await page.getByRole("button", { name: "のせる", exact: true }).click();
  await expect(page).toHaveURL(/\/vlog\?tab=mine$/, { timeout: 90_000 });
  const { year, month, day } = todayInTokyo();
  const date = [year, month, day].map((part) => String(part).padStart(2, "0")).join("-");
  const { vlogs } = await rpc<{ vlogs: { video: { poster: { url: string } } }[] }>(
    request,
    "tokuly.moments.v1.VlogService/ListMyVlogs",
    { date },
    me,
  );
  const poster = await request.get(vlogs[0]!.video.poster.url);
  const [line, beside] = await page.evaluate(
    async (bytes) => {
      const picture = await createImageBitmap(new Blob([Uint8Array.from(bytes)]));
      const canvas = new OffscreenCanvas(picture.width, picture.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(picture, 0, 0);
      const at = (y: number) => [
        ...context.getImageData(picture.width / 2, picture.height * y, 1, 1).data,
      ];
      return [at(0.5), at(0.75)];
    },
    [...(await poster.body())],
  );
  // Pink where it was drawn, grey everywhere else.
  expect(line![0]! - line![1]!).toBeGreaterThan(120);
  expect(Math.max(...beside!.slice(0, 3)) - Math.min(...beside!.slice(0, 3))).toBeLessThan(12);
});

test("friends' vlogs stand by the hour, and a reply is written on one's page", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await postVlog(request, aoi, { caption: "おひる" });
  await postVlog(request, aoi, { caption: "デザート" });

  await page.goto("/vlog");
  const hours = page.getByTestId("vlog-hour");
  await expect(hours.first().getByRole("heading")).toHaveText(/^きょう \d+時$/);
  await expect(page.getByTestId("vlog-tile")).toHaveCount(2);
  // The newest first.
  await expect(page.getByTestId("vlog-tile").first()).toContainText("デザート");
  await page.getByTestId("vlog-tile").last().click();

  await expect(page.getByTestId("vlog-detail").getByText("おひる")).toBeVisible();
  const box = page.locator("#comments").getByRole("textbox");
  await box.fill("おいしそう！");
  await box.press("Control+Enter");
  await expect(
    page.locator("#comments").getByTestId("comment-text").getByText("おいしそう！"),
  ).toBeVisible();
});

test("a group chat's vlogs stack by the hour, are filmed for it, and play in order", async ({
  page,
  me,
  request,
}) => {
  await page.goto("/vlog");
  await page.getByRole("tab", { name: "グループ" }).click();
  await expect(page.getByTestId("nothing-vlogGroups")).toBeVisible();

  // Mei is Aoi's friend, not mine.
  const [aoi, mei] = [await createAccount(request, "Aoi"), await createAccount(request, "Mei")];
  await befriend(request, me, aoi);
  await befriend(request, aoi, mei);
  const group = await createGroup(request, aoi, "放課後", [me, mei]);
  await postVlog(request, mei, { caption: "部活", group });

  await page.goto("/vlog?tab=groups");
  await expect(page).toHaveURL(new RegExp(`group=${group}$`));
  const list = page.getByTestId("group-vlogs");
  await expect(list.getByRole("combobox", { name: "グループチャット" })).toContainText("放課後");
  await expect(list.getByTestId("vlog-tile")).toHaveText(/Mei.*部活/);

  await page.getByTestId("vlog-capture").click();
  const camera = page.getByTestId("general-camera");
  const record = camera.getByRole("button", { name: "録画する" });
  await expect(record).toBeEnabled({ timeout: 20_000 });
  await record.click();
  await expect(camera).toBeHidden({ timeout: 10_000 });
  await expect(page.getByRole("combobox", { name: "グループチャット" })).toContainText("放課後");
  await page.getByRole("textbox", { name: "ひとこと" }).fill("帰り道");
  await page.getByRole("button", { name: "のせる", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`tab=groups&group=${group}$`), { timeout: 90_000 });
  await expect(list.getByTestId("vlog-tile")).toHaveCount(2);
  await expect(list.getByTestId("vlog-tile").first()).toContainText("帰り道");

  // From the first one on, each with who filmed it.
  await list.getByRole("button", { name: "みんなのをつづけて再生" }).click();
  const player = page.getByTestId("vlog-player");
  await expect(player).toContainText("Mei");
  await expect(player.getByTestId("vlog-player-place")).toContainText("1 / 2");
  await expect(player.getByTestId("vlog-player-place")).toContainText("2 / 2", { timeout: 15_000 });
  await expect(player).toBeHidden({ timeout: 15_000 });

  // A vlog that comes in while the page is open joins the list.
  await postVlog(request, aoi, { caption: "おやつ", group });
  await expect(list.getByTestId("vlog-tile")).toHaveCount(3);
});

test("the calendar leads to a day of one's own, and back", async ({ page, me, request }) => {
  await postVlog(request, me, { caption: "あさ" });
  // Opened by its address: the words made outside a component are there too.
  await page.goto("/vlog?tab=mine");
  await expect(page.getByTestId("vlog-day")).toHaveText(/^きょう/);
  await expect(page.getByTestId("vlog-hour").getByRole("heading")).toHaveText(/^\d+時$/);
  await expect(page.getByTestId("vlog-tile")).toHaveCount(1);
  await page.getByRole("button", { name: "前の日" }).click();
  await expect(page).toHaveURL(/day=\d{4}-\d\d-\d\d$/);
  await expect(page.getByText("この日はまだ撮ってないよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "つづけて再生" })).toBeDisabled();

  await page.getByTestId("vlog-day").click();
  const { year, month, day } = todayInTokyo();
  const calendar = page.getByTestId("vlog-calendar");
  // Yesterday may be in the month before.
  const today = calendar.getByTestId(
    `vlog-calendar-${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  );
  if (day === 1) await calendar.getByRole("button", { name: "次の月" }).click();
  await today.click();
  await expect(page).toHaveURL(/\/vlog\?tab=mine$/);
  await expect(page.getByTestId("vlog-tile")).toHaveCount(1);
});

test("a day is made into one video and saved", async ({ page, me, request }) => {
  await postVlog(request, me, { caption: "あさ" });
  await postVlog(request, me, { caption: "ひる" });
  await page.goto("/vlog?tab=mine");
  await page.getByRole("button", { name: "1日を1本の動画にする" }).click();
  const save = page.getByRole("button", { name: "1日の動画を保存" });
  await expect(save).toBeVisible({ timeout: 60_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
  expect(download.suggestedFilename()).toMatch(/^vlog-\d{4}-\d\d-\d\d\.mp4$/);
  // Both clips, a second and a half each.
  const seconds = await page.evaluate(
    async (bytes) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(new Blob([Uint8Array.from(bytes)], { type: "video/mp4" }));
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = reject;
      });
      return video.duration;
    },
    [...(await readFile(await download.path()))],
  );
  expect(seconds).toBeGreaterThan(2.5);
  expect(seconds).toBeLessThan(4);

  // Another clip: the day's video is made anew.
  await postVlog(request, me, { caption: "よる" });
  await expect(page.getByRole("button", { name: "1日を1本の動画にする" })).toBeVisible();
});

test("without a camera the page says so and offers the library", async ({ page, me: _me }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { value: undefined });
  });
  await page.goto("/vlog/new");
  const camera = page.getByTestId("general-camera");
  await expect(camera.getByRole("button", { name: "ライブラリから選ぶ" })).toBeVisible();
  await expect(camera.getByRole("button", { name: "端末のカメラで撮る" })).toBeVisible();
  await expect(camera.getByRole("button", { name: "録画する" })).toHaveCount(0);
});

/** A group chat of `owner`'s with these people in it. */
async function createGroup(
  request: APIRequestContext,
  owner: Account,
  name: string,
  members: Account[],
): Promise<string> {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name, memberIds: members.map(({ userId }) => userId) },
    owner,
  );
  return conversation.id;
}

/** Today where the test accounts live. */
function todayInTokyo() {
  const now = new Date(Date.now() + 9 * 3600_000);
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate() };
}
