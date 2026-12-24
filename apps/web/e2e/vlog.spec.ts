import { postVlog } from "./moments";
import { befriend, createAccount, expect, rpc, test } from "./support";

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

test("friends' vlogs stand by the hour, and a reply is written on one's page", async ({
  page,
  me,
  request,
  browser,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await postVlog(request, browser, aoi, { caption: "おひる" });
  await postVlog(request, browser, aoi, { caption: "デザート" });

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
  await expect(page.locator("#comments").getByText("おいしそう！")).toBeVisible();
});

test("the calendar leads to a day of one's own, and back", async ({
  page,
  me,
  request,
  browser,
}) => {
  await postVlog(request, browser, me, { caption: "あさ" });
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

/** Today where the test accounts live. */
function todayInTokyo() {
  const now = new Date(Date.now() + 9 * 3600_000);
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate() };
}
