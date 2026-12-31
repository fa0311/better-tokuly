import { promptReached } from "./moment-prompt";
import { postMoment, postVlog } from "./moments";
import { discPicture, uploadPicture } from "./pictures";
import { befriend, createAccount, expect, rpc, test } from "./support";

// The row of today above ともだち, and the same row on the map. A vlog waits for its processing.
test.describe.configure({ timeout: 180_000 });

test("a friend's story, moment and vlog play under one ring, in ノート and on the map", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  promptReached([me, aoi]);
  const picture = await uploadPicture(
    request,
    aoi,
    discPicture("story.png", [79, 195, 255], 256),
    "ASSET_PURPOSE_STORY",
  );
  await rpc(
    request,
    "tokuly.notes.v1.StoryService/CreateStory",
    { title: "あさごはん", items: [{ assetId: picture, caption: "" }] },
    aoi,
  );
  await postMoment(request, aoi, { caption: "渋谷なう" });
  await postVlog(request, aoi, { caption: "帰り道" });

  await page.goto("/notes");
  const row = page.getByTestId("day-row");
  const ring = row.getByTestId("day-reel");
  await expect(ring).toHaveCount(1, { timeout: 30_000 });
  await expect(ring).toContainText("Aoi");
  await expect(ring).toHaveAttribute("data-unseen", "true");

  // In the order they were posted; the moment is locked until mine is out.
  const watched = page.waitForResponse(/StoryService\/MarkStoryViewed/);
  await ring.click();
  const viewer = page.getByTestId("story-viewer");
  const next = async () => {
    const box = (await viewer.getByTestId("story-stage").boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.9, box.y + box.height * 0.8);
  };
  await expect(viewer.getByText("あさごはん")).toBeVisible();
  // Watched once its picture is up, not before.
  await watched;
  await next();
  await expect(viewer.getByText("自分の瞬間をシェアするとみえるよ！")).toBeVisible();
  await expect(viewer.getByText("渋谷なう")).toHaveCount(0);
  await viewer.getByRole("button", { name: "閉じる" }).click();

  await postMoment(request, me, { caption: "わたしの瞬間" });
  await page.goto("/map");
  // The same row, with me in it, and the same player.
  await expect(row.getByTestId("day-reel")).toHaveCount(2, { timeout: 30_000 });
  await row.getByRole("button", { name: "Aoiの今日の投稿（3件）" }).click();
  // The story was watched: it goes on from the moment.
  await expect(viewer.getByTestId("viewer-kind")).toHaveText("いまの瞬間", { timeout: 15_000 });
  await expect(viewer.getByText("渋谷なう")).toBeVisible();
  await viewer.getByRole("button", { name: "写真をいれかえる" }).click();
  await expect(viewer.getByRole("img", { name: "内カメの写真" }).first()).toBeVisible();
  // It goes on by itself once its time is over. That time runs only in frames that are drawn, and a busy machine
  // draws a few a second: its bar goes on as long as it runs.
  const played = () =>
    viewer
      .getByRole("progressbar")
      .locator("span > span")
      .nth(1)
      .evaluate((bar) => new DOMMatrix(getComputedStyle(bar).transform).a);
  for (let at = 0; at < 1; at = await played())
    await expect.poll(played, { timeout: 15_000 }).toBeGreaterThan(at);
  await expect(viewer.getByTestId("viewer-kind")).toHaveText("2秒Vlog", { timeout: 15_000 });
  await expect(viewer.getByText("帰り道")).toBeVisible();
  // After the last piece it closes by itself, or goes on to the next person; everything was watched.
  await expect(row.locator("[data-unseen=true]")).toHaveCount(0, { timeout: 20_000 });

  await page.goto("/notes");
  await expect(ring).toHaveAttribute("data-unseen", "false", { timeout: 30_000 });
  await page.getByTestId("day-reel-own").click();
  await expect(viewer.getByText("わたしの瞬間")).toBeVisible();
  await viewer.getByTestId("viewer-page").click();
  await expect(page).toHaveURL(/\/moments\/[0-9a-f-]+$/);
  await expect(viewer).toHaveCount(0);
});

test("who posts while the row is looked at comes in at its end, and pushes nobody", async ({
  page,
  me,
  request,
}) => {
  const post = async (who: typeof me, title: string) => {
    const assetId = await uploadPicture(
      request,
      who,
      discPicture("story.png", [79, 195, 255], 256),
      "ASSET_PURPOSE_STORY",
    );
    const items = [{ assetId, caption: "" }];
    await rpc(request, "tokuly.notes.v1.StoryService/CreateStory", { title, items }, who);
  };
  const [aoi, ren] = [await createAccount(request, "Aoi"), await createAccount(request, "Ren")];
  for (const friend of [aoi, ren]) await befriend(request, me, friend);
  await post(aoi, "あさごはん");
  await page.goto("/notes");
  const row = page.getByTestId("day-row");
  const ring = row.getByTestId("day-reel");
  await expect(ring).toHaveCount(1, { timeout: 30_000 });
  const before = await ring.boundingBox();

  await post(ren, "ひるごはん");
  await expect(ring).toHaveCount(2, { timeout: 30_000 });
  await expect(ring.first()).toContainText("Aoi");
  expect(await ring.first().boundingBox()).toEqual(before);

  // Drawn afresh under the player: who posted last is first.
  await ring.first().click();
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer.getByText("あさごはん")).toBeVisible();
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(ring.first()).toContainText("Ren");
});

test("いまの瞬間 and 2秒Vlog are pages of ノート", async ({ page, me: _me }) => {
  for (const [name, address] of [
    ["いまの瞬間", "/moments"],
    ["2秒Vlog", "/vlog"],
  ] as const) {
    await page.goto("/notes");
    await page.getByTestId("section-switcher-notes").getByRole("link", { name }).click();
    await expect(page).toHaveURL(new RegExp(`${address}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ノート");
  }
});
