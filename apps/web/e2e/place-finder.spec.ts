import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  type Account,
  befriend,
  createAccount,
  expect,
  make,
  mapAtRest,
  rpc,
  test,
} from "./support";

/** One way to find a place (#3055): the same field and rows wherever a place is asked for. */

const word = () => `みつけ${Math.random().toString(36).slice(2, 8)}`;

async function placeOf(
  request: APIRequestContext,
  owner: Account,
  name: string,
  visibility: "PRIVATE" | "FRIENDS" | "PUBLIC",
) {
  const { place } = await rpc<{ place: { id: string; name: string } }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name,
      emoji: "🐙",
      label: "PLACE_LABEL_CUSTOM",
      center: { lat: 35.66 + Math.random() * 0.08, lng: 139.6 + Math.random() * 0.15 },
      radiusMeters: 60,
      visibility: `VISIBILITY_${visibility}`,
    },
    owner,
  );
  return place;
}

/** Mine and a friend's, which share a word. */
async function twoPlaces(request: APIRequestContext, me: Account) {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const shared = word();
  const mine = await placeOf(request, me, `${shared}わたし`, "PRIVATE");
  const theirs = await placeOf(request, friend, `${shared}あおい`, "FRIENDS");
  return { friend, shared, mine, theirs };
}

const finder = (page: Page) => page.getByTestId("place-finder");
const field = (page: Page) => finder(page).getByRole("searchbox", { name: "場所をさがす" });
/** Where the field is laid out in its dialog, and the dialog's height, whatever slides meanwhile. */
const fieldInDialog = (page: Page) =>
  field(page).evaluate((input) => {
    const dialog = input.closest<HTMLElement>("[role=dialog]");
    let top = 0;
    for (
      let at: Element | null = input;
      at instanceof HTMLElement && at !== dialog;
      at = at.offsetParent
    )
      top += at.offsetTop;
    return [top, dialog?.offsetHeight];
  });
/** Types words, and waits until the list is theirs: until then it holds one's own places, and a press there is lost. */
async function look(page: Page, words: string): Promise<void> {
  const atRest = finder(page).getByRole("region", { name: "じぶんの場所" });
  await expect(atRest).toBeVisible();
  await field(page).fill(words);
  await expect(atRest).toHaveCount(0);
}
const row = (scope: Locator, name: string) => scope.getByRole("button", { name }).first();

test("a trip finds any place I may see as I type, shows it on the map first, and goes there", async ({
  page,
  request,
  me,
}) => {
  const { shared, mine, theirs } = await twoPlaces(request, me);
  await page.goto("/map?panel=trips");
  await page.getByRole("button", { name: "おでかけをはじめる" }).first().click();
  // My own places stand there before anything is typed.
  await expect(finder(page).getByRole("region", { name: "じぶんの場所" })).toContainText(mine.name);

  await field(page).fill(shared);
  await expect(row(finder(page), theirs.name)).toBeVisible();
  await expect(finder(page).getByRole("listitem").first()).toContainText(mine.name);

  const before = await fieldInDialog(page);
  await finder(page)
    .getByRole("button", { name: `${theirs.name} · マップで見る` })
    .click();
  await expect(page.getByTestId("found-on-map")).toContainText(theirs.name);
  await expect(page.getByTestId("found-on-map").locator("img")).toBeVisible({ timeout: 40_000 });
  expect(await fieldInDialog(page)).toEqual(before);
  await page.getByRole("button", { name: "もどる", exact: true }).click();
  await finder(page)
    .getByRole("button", { name: `${theirs.name} · マップで見る` })
    .click();
  await page.getByRole("button", { name: "ここにする" }).click();
  await expect(page.getByRole("dialog")).toContainText(`${theirs.name}へ向かう`);
});

test("a plan takes a place from the finder, without a friend's own, or any words", async ({
  page,
  request,
  me,
}) => {
  const { shared, mine, theirs } = await twoPlaces(request, me);
  await page.goto("/plans/new");
  await page.getByRole("button", { name: "場所をさがす" }).click();
  await look(page, shared);
  await expect(row(finder(page), mine.name)).toBeVisible();
  await expect(finder(page)).not.toContainText(theirs.name);
  await row(finder(page), mine.name).click();
  const place = page.getByRole("textbox", { name: "どこで？" });
  await expect(place).toHaveValue(mine.name);
  await page.getByRole("textbox", { name: "なにする？" }).fill("たこパ");
  const sent = page.waitForRequest(/PlanService\/CreatePlan$/);
  await page.getByRole("button", { name: "この予定でさそう！" }).click();
  expect((await sent).postDataBuffer()?.toString("latin1")).toContain(mine.id);
});

test("nothing of a plan's form moves as the map of its pin comes", async ({
  page,
  server,
  request,
  me,
}) => {
  const { shared, mine } = await twoPlaces(request, me);
  const asked = Promise.withResolvers<void>();
  const held = Promise.withResolvers<void>();
  await server.route(/\/pin-map(-[\w-]{8}\.js|\.tsx)(\?|$)/, async (route) => {
    asked.resolve();
    await held.promise;
    return route.fallback();
  });
  await page.goto("/plans/new");
  const find = page.getByRole("button", { name: "場所をさがす" });
  await find.click();
  await look(page, shared);
  await row(finder(page), mine.name).click();
  await expect(finder(page)).toHaveCount(0);
  await asked.promise;

  const invite = page.getByRole("button", { name: "この予定でさそう！" });
  const between = async () => {
    const [from, to] = [await find.boundingBox(), await invite.boundingBox()];
    return from && to && to.y - from.y;
  };
  await expect(page.getByRole("button", { name: "ピンをはずす" })).toBeVisible();
  const before = await between();
  expect(before).toBeGreaterThan(0);
  held.resolve();
  await expect(page.getByText("📍")).toBeVisible();
  expect(await between()).toBe(before);
});

test("a check-in without a position takes a place that is looked for", async ({
  page,
  request,
  me,
  context,
}) => {
  await context.clearPermissions();
  const { shared, theirs } = await twoPlaces(request, me);
  await page.goto("/places");
  await make(page, "チェックイン");
  const later = page.getByRole("dialog", { name: "位置情報をつかってもいい？" });
  await later.getByRole("button", { name: "あとで" }).click();
  const dialog = page.getByRole("dialog", { name: "いまここ！" });
  await expect(dialog.getByRole("button", { name: "チェックイン！" })).toBeDisabled();
  await dialog.getByRole("button", { name: "ほかの場所をさがす" }).click();
  await field(page).fill(shared);
  await row(finder(page), theirs.name).click();
  await expect(dialog.getByRole("button", { name: theirs.name })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await dialog.getByRole("button", { name: "チェックイン！" }).click();
  await expect(page.getByText("チェックインしたよ！")).toBeVisible();
  const { visits } = await rpc<{ visits?: { place?: { id: string } }[] }>(
    request,
    "tokuly.geo.v1.HistoryService/ListVisits",
    {},
    me,
  );
  expect(visits?.[0]?.place?.id).toBe(theirs.id);
});

test("an alert watches a place that is looked for", async ({ page, request, me }) => {
  const { friend, shared } = await twoPlaces(request, me);
  const stranger = await createAccount(request, "Stranger");
  const open = await placeOf(request, stranger, `${shared}みんな`, "PUBLIC");
  await page.goto("/map?panel=safety");
  await mapAtRest(page);
  await page.getByTestId("safety-panel").getByRole("button", { name: "追加" }).click();
  const dialog = page.getByRole("dialog", { name: "着いたら・出たら教えて" });
  await dialog.getByRole("button", { name: "えらぶ" }).click();
  await page.getByRole("button", { name: /Aoi/ }).last().click();
  await dialog.getByRole("button", { name: "ほかの場所をさがす" }).click();
  await field(page).fill(shared);
  await row(finder(page), open.name).click();
  await expect(dialog.getByRole("combobox")).toContainText(open.name);
  await dialog.getByRole("button", { name: "設定する" }).click();
  await expect(page.getByText("設定したよ！")).toBeVisible();
  const { mine } = await rpc<{ mine?: { subject?: { id: string } }[] }>(
    request,
    "tokuly.geo.v1.SafetyService/ListPlaceAlerts",
    {},
    me,
  );
  expect(JSON.stringify(mine)).toContain(friend.userId);
});

test("an area found by its name keeps it on the map, and can be checked in at and added", async ({
  page,
  me: _me,
}) => {
  await page.goto("/places?tab=search&q=札幌");
  const area = finder(page).getByRole("link", { name: /札幌/ }).first();
  await expect(area).toHaveAttribute("href", /\/map\?at=.*name=/);
  await area.click();
  const sheet = page.getByTestId("point-sheet");
  await expect(sheet.getByRole("heading", { name: /札幌/ })).toBeVisible();
  const tiles = sheet.getByTestId("action-tiles");
  await expect(tiles.getByRole("link", { name: "場所を追加" })).toHaveAttribute(
    "href",
    /name=%E6%9C%AD%E5%B9%8C/,
  );
  await tiles.getByRole("button", { name: "チェックイン" }).click();
  await page.getByTestId("here-submit").click();
  await expect(page.getByText("チェックインしたよ！")).toBeVisible();
});
