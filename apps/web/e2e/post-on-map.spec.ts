import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, make, rpc, test } from "./support";

/** A post leads to its spot on the map, and its card there has the post's own actions. */

/** Far from where the browser says it is, so that the map has to go there. */
const SPOT = { lat: 35.7101, lng: 139.8107 };
const NOTES = "tokuly.notes.v1.NoteService";

/** Who has not agreed yet is asked before they write or answer. */
async function agreeToRules(request: APIRequestContext, who: Account) {
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, who);
}

/** A note posted where its author is, on the map unless told otherwise. */
async function postNote(
  request: APIRequestContext,
  who: Account,
  text: string,
  { visibility = "VISIBILITY_FRIENDS", onMap = true } = {},
): Promise<string> {
  const sample = {
    position: SPOT,
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  };
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, who);
  await agreeToRules(request, who);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { visibility, text, onMap },
    who,
  );
  return note.id;
}

const menuOf = (page: Page) =>
  page.getByTestId("note").first().getByRole("button", { name: "メニュー" });
const showOnMap = (page: Page) => page.getByRole("menuitem", { name: "マップで見る" });
const card = (page: Page) => page.getByTestId("post-card");

/** Whether the spot is on the screen, and not behind the card. */
const spotInView = (page: Page) =>
  page.evaluate(({ lat, lng }) => {
    type Projecting = { project(at: [number, number]): { x: number; y: number } };
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & { tokulyMap?: Projecting })
      | null;
    const at = holder?.tokulyMap?.project([lng, lat]);
    const card = document.querySelector('[data-testid="post-card"]')?.getBoundingClientRect();
    if (!at || !card || !holder) return false;
    const { left, top } = holder.getBoundingClientRect();
    const [x, y] = [at.x + left, at.y + top];
    const behind = x >= card.left && x <= card.right && y >= card.top && y <= card.bottom;
    return !behind && x > 0 && y > 0 && x < window.innerWidth && y < window.innerHeight;
  }, SPOT);

test("a friend's note leads to its spot on the map, is answered there, and back leads to it again", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const note = await postNote(request, aoi, "スカイツリーなう");
  await agreeToRules(request, me);

  await page.goto(`/notes/${note}`);
  await menuOf(page).click();
  await showOnMap(page).click();
  await expect(page).toHaveURL(new RegExp(`/map\\?post=note(%3A|:)${note}$`));
  await expect(card(page)).toContainText("スカイツリーなう", { timeout: 30_000 });
  await expect.poll(() => spotInView(page), { timeout: 15_000 }).toBe(true);

  const tiles = card(page).getByTestId("action-tiles");
  // What is offered is in the model's order; the map is where we are already.
  await expect(tiles.getByRole("button", { name: "返信する" })).toBeVisible();
  await expect(tiles.getByText("マップで見る")).toHaveCount(0);

  // Reacting, without leaving the map.
  await expect(card(page).getByTestId("post-react")).toBeVisible();

  await tiles.getByRole("button", { name: "シェア" }).click();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  await page.keyboard.press("Escape");

  await tiles.getByRole("button", { name: "返信する" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox").first()).toBeVisible();
  await page.getByRole("dialog").getByRole("textbox").first().fill("いいなあ");
  await page.getByRole("dialog").getByRole("button", { name: "返信する" }).click();
  await expect(card(page)).toBeVisible();

  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveCount(0);
  // Back closes the card, and once more leaves the map for where I came from.
  await page.goBack();
  await expect(card(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/notes/${note}$`));
});

test("the author takes a note off the map there, and it is offered nowhere after", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const note = await postNote(request, me, "展望台");
  await page.goto(`/map?post=note:${note}`);
  await expect(card(page)).toContainText("展望台", { timeout: 30_000 });
  await card(page).getByRole("button", { name: "地図から外す" }).click();
  await expect(page.getByText("地図から外したよ")).toBeVisible();
  await expect(card(page)).toHaveCount(0);

  await page.goto(`/notes/${note}`);
  await menuOf(page).click();
  await expect(page.getByRole("menuitem", { name: "リンクをコピー" })).toBeVisible();
  await expect(showOnMap(page)).toHaveCount(0);
});

test("the author deletes a note from its card on the map", async ({ page, me, request }) => {
  test.setTimeout(90_000);
  const note = await postNote(request, me, "まちがえた");
  await page.goto(`/map?post=note:${note}`);
  await expect(card(page)).toBeVisible({ timeout: 30_000 });
  await card(page).getByRole("button", { name: "削除する" }).click();
  await page
    .getByRole("dialog", { name: /ノート.*削除/ })
    .getByRole("button", { name: "削除" })
    .click();
  await expect(card(page)).toHaveCount(0);
  await expect
    .poll(() =>
      rpc(request, `${NOTES}/GetNote`, { noteId: note }, me).then(
        () => 1,
        () => 0,
      ),
    )
    .toBe(0);
});

test("who the map does not show it to is not offered it, and its address says one line", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  // Public, so that I may read the note itself; but its author and I are no friends.
  const stranger = await createAccount(request, "Stranger");
  const note = await postNote(request, stranger, "だれでもどうぞ", {
    visibility: "VISIBILITY_PUBLIC",
  });
  expect(me.userId).not.toBe(stranger.userId);
  await page.goto(`/notes/${note}`);
  await menuOf(page).click();
  await expect(page.getByRole("menuitem", { name: "リンクをコピー" })).toBeVisible();
  await expect(showOnMap(page)).toHaveCount(0);
  await page.goto(`/map?post=note:${note}`);
  await expect(page.getByText("いまはマップで見られないよ")).toBeVisible({ timeout: 30_000 });
  await expect(card(page)).toHaveCount(0);
});

test("the card of a link to it leads to the map too, and nothing in it moves for that", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const note = await postNote(request, aoi, "ソラマチ");
  const origin = new URL(test.info().project.use.baseURL ?? "http://localhost").origin;
  const naming = await postNote(request, me, `見て ${origin}/notes/${note}`, { onMap: false });
  await page.goto(`/notes/${naming}`);
  const link = page.getByTestId("link-card").first();
  await expect(link).toContainText("ソラマチ");
  const onMap = page.getByTestId("link-card-on-map");
  await expect(onMap).toBeVisible();
  // In the corner of the card, however wide the card is here.
  const [outer, inner] = [await link.boundingBox(), await onMap.boundingBox()];
  expect(Math.abs(outer!.x + outer!.width - (inner!.x + inner!.width))).toBeLessThanOrEqual(1);
  await onMap.click();
  await expect(card(page)).toContainText("ソラマチ", { timeout: 30_000 });
});

test("a note goes where its author is as they write, not where the last map left them", async ({
  page,
  context,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  await agreeToRules(request, me);
  await page.goto("/map");
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  await expect(pin).toBeVisible({ timeout: 30_000 });
  await page.goto("/notes?tab=home");
  await context.setGeolocation({ latitude: SPOT.lat, longitude: SPOT.lng, accuracy: 10 });

  const told = page.waitForResponse((answer) => answer.url().includes("ReportLocations"));
  await make(page, "ノートを書く");
  await told;
  const composer = page.getByTestId("composer");
  await composer.getByRole("textbox", { name: "今何してる？" }).fill("ここにいるよ");
  await expect(page.getByTestId("on-the-map").getByRole("switch")).toBeChecked();
  await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();

  const { happenings } = await rpc<{
    happenings: { activity: { where: { point: { lat: number; lng: number } } } }[];
  }>(request, "tokuly.feed.v1.HappeningService/ListHappenings", {}, me);
  const point = happenings[0]?.activity.where.point;
  expect(point?.lat).toBeCloseTo(SPOT.lat, 3);
  expect(point?.lng).toBeCloseTo(SPOT.lng, 3);
});
