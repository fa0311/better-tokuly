import type { APIRequestContext, Page } from "@playwright/test";
import { createCommunity, join } from "./communities";
import {
  type Account,
  befriend,
  createAccount,
  createSharingAccount,
  expect,
  rpc,
  shareHere,
  shareLocation,
  signInAs,
  test,
} from "./support";

// What friends plan and do together, from the map: the card of a plan's flag, of friends or of a community, a
// gathering, and the friends in a group chat.

/** Where the browser is (the Playwright config's geolocation). */
const HERE = { lat: 35.6595, lng: 139.7005 };
const THERE = { lat: HERE.lat + 0.004, lng: HERE.lng + 0.003 };

const at = (point: { lat: number; lng: number }, minutesAgo = 0) => ({
  position: point,
  accuracyMeters: 10,
  recordedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
});

const report = (
  request: APIRequestContext,
  who: Account,
  ...samples: ReturnType<typeof at>[]
): Promise<unknown> =>
  rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, who);

/** Opens the map with the browser's own position on it: a fresh account is asked once. */
async function openMap(page: Page, path = "/map") {
  await page.goto(path);
  await shareHere(page);
}

/** Two friends of mine side by side for four minutes (the server wants two). */
async function gather(request: APIRequestContext, me: Account): Promise<[Account, Account]> {
  const hina = await createSharingAccount(request, "Hina");
  const kai = await createSharingAccount(request, "Kai");
  await befriend(request, me, hina);
  await befriend(request, me, kai);
  await befriend(request, hina, kai);
  for (const minutesAgo of [4.5, 3.5, 2.5, 1.5, 0.5]) {
    await report(request, hina, at(THERE, minutesAgo));
    await report(
      request,
      kai,
      at({ lat: THERE.lat + 0.00003, lng: THERE.lng + 0.00003 }, minutesAgo - 0.3),
    );
  }
  return [hina, kai];
}

test.beforeEach(({ request, me }) => shareLocation(request, me));

test("a plan's flag opens its card, where it is answered", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  await rpc(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "花火みよ",
      emoji: "🎆",
      inviteeIds: [me.userId],
      time: { startAt: new Date(Date.now() + 5 * 3_600_000).toISOString() },
      place: { name: "河川敷", location: THERE },
    },
    friend,
  );

  await openMap(page);
  const flag = page.getByTestId("happening").filter({ hasText: "花火みよ" });
  await flag.press("Enter");
  const sheet = page.getByTestId("flag-sheet");
  await expect(sheet.getByRole("heading", { name: "花火みよ" })).toBeVisible();
  const tiles = sheet.getByTestId("action-tiles").getByRole("button");
  await expect(tiles).toHaveText(["参加", "向かう", "コメント", "シェアする"]);
  for (const tile of await tiles.all()) await expect(tile).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: testInfo.outputPath("plan-flag.png") });

  const tile = await tiles.first().boundingBox();
  await tiles.first().click();
  await page.getByRole("menuitem", { name: /行く！/ }).click();
  await expect(page.getByText("「行く！」で返事したよ")).toBeVisible();
  await expect(sheet.getByRole("link").getByText("行く", { exact: false })).toBeVisible();
  // Answered in place: the card is still open, and nothing in it moved.
  await expect.poll(async () => (await tiles.first().boundingBox())?.y).toBe(tile?.y);

  await sheet.getByRole("link", { name: /予定のページを見る/ }).click();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
});

test("a friend on their way to a plan is on its flag and its page, and leads to the map", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await createSharingAccount(request, "Mio");
  await befriend(request, me, friend);
  await report(request, friend, at({ lat: HERE.lat - 0.004, lng: HERE.lng }));
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "花火みよ",
      emoji: "🎆",
      inviteeIds: [me.userId],
      time: { startAt: new Date(Date.now() + 3_600_000).toISOString() },
      place: { name: "河川敷", location: THERE },
    },
    friend,
  );

  await openMap(page);
  await page.getByTestId("happening").filter({ hasText: "花火みよ" }).press("Enter");
  const sheet = page.getByTestId("flag-sheet");
  const tile = sheet.getByRole("button", { name: "向かう" });
  // Once the card has come to rest: it springs in.
  let before = await tile.boundingBox();
  await expect(async () => {
    const last = before;
    await page.waitForTimeout(300);
    before = await tile.boundingBox();
    expect(before).toEqual(last);
  }).toPass();
  // They set off while the card is open, as soon as the server has placed them.
  await expect(async () => {
    await rpc(
      request,
      "tokuly.geo.v1.TripService/StartTrip",
      { destination: { planId: plan.id }, mode: "TRAVEL_MODE_WALK" },
      friend,
    );
  }).toPass();
  const coming = sheet.getByTestId("on-the-way");
  await expect(coming).toHaveText(/あと\d+分/);
  await expect(coming).toBeInViewport({ ratio: 1 });
  expect((await tile.boundingBox())?.y).toBe(before?.y);
  await page.screenshot({ path: testInfo.outputPath("plan-flag-coming.png") });

  await page.goto(`/plans/${plan.id}`);
  const row = page.getByRole("listitem").filter({ hasText: "Mio" });
  await expect(row.getByTestId("on-the-way")).toHaveText(/あと\d+分/);
  await row.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("plan-page-coming.png") });
  await row.getByTestId("on-the-way").click();
  await expect(page.getByTestId("friend-sheet")).toBeVisible({ timeout: 30_000 });
});

test("a community's plan has a flag, whose card has the member's answer", async ({
  page,
  me,
  request,
}, testInfo) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner);
  await join(request, community, owner, me);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      communityId: community.id,
      title: "テスト前の勉強会",
      time: { startAt: new Date(Date.now() + 5 * 3_600_000).toISOString() },
      place: { name: "図書室", location: THERE },
    },
    owner,
  );
  await rpc(
    request,
    "tokuly.plans.v1.PlanService/RespondToPlan",
    { planId: plan.id, rsvp: "RSVP_INTERESTED" },
    me,
  );
  await signInAs(page, me);

  await openMap(page);
  await page.getByTestId("happening").filter({ hasText: "テスト前の勉強会" }).press("Enter");
  const sheet = page.getByTestId("flag-sheet");
  const tiles = sheet.getByTestId("action-tiles").getByRole("button");
  await expect(tiles).toHaveText(["返事を変える", "向かう", "コメント", "シェアする"]);
  await page.screenshot({ path: testInfo.outputPath("community-flag.png") });
  await tiles.first().click();
  await page.getByRole("menuitem", { name: "行く！" }).click();
  await expect(sheet.getByRole("link").getByText("行く", { exact: true })).toBeVisible();
  await expect(sheet.getByRole("link", { name: /予定のページを見る/ })).toHaveAttribute(
    "href",
    `/plans/${plan.id}`,
  );
});

test("a friend's plan is on the map once, as in their reel, and back from its page leads to the reel", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const community = await createCommunity(request, aoi);
  await join(request, community, aoi, me);
  const DAY = 24 * 3_600_000;
  const make = (title: string, startsIn: number, whose: object) =>
    rpc(
      request,
      "tokuly.plans.v1.PlanService/CreatePlan",
      {
        title,
        time: { startAt: new Date(Date.now() + startsIn).toISOString() },
        place: { name: "河川敷", location: THERE },
        ...whose,
      },
      aoi,
    );
  // A flag of mine; one of mine whose flag is not up yet; one that is no plan of mine: I never answered.
  const titles = ["あしたの花火", "来週のお花見", "部のたこ焼き"] as const;
  await make(titles[0], DAY, { inviteeIds: [me.userId] });
  await make(titles[1], 8 * DAY, { inviteeIds: [me.userId] });
  await make(titles[2], DAY, { communityId: community.id });
  const inReel = async () =>
    (
      await rpc<{ reels?: { items?: unknown[] }[] }>(
        request,
        "tokuly.feed.v1.MapStoryService/ListMapStories",
        { userId: aoi.userId },
        me,
      )
    ).reels?.[0]?.items?.length ?? 0;
  await expect.poll(inReel, { timeout: 20_000 }).toBe(titles.length);

  await openMap(page);
  // They stand at one spot: one bubble, which lists each plan once.
  const bubble = page.getByTestId("happening").filter({ hasText: titles[0] });
  await expect(bubble).toContainText("ほか2件", { timeout: 20_000 });
  await bubble.press("Enter");
  const lines = page.getByTestId("happenings-panel").getByTestId("happening-row");
  await expect(lines).toHaveCount(titles.length);
  for (const title of titles) await expect(lines.filter({ hasText: title })).toHaveCount(1);
  // Back from the page of a line leads to the list.
  await lines.filter({ hasText: titles[2] }).getByRole("button").first().click();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await expect(lines).toHaveCount(0);
  await page.goBack();
  await expect(lines).toHaveCount(titles.length);

  await page.goto(`/map?reel=${aoi.userId}`);
  const panel = page.getByTestId("story-panel");
  const item = panel.getByTestId("story-item");
  await panel.getByRole("button", { name: "一時停止" }).click();
  while (await panel.getByRole("button", { name: "まえへ" }).isEnabled())
    await panel.getByRole("button", { name: "まえへ" }).click();
  for (const [nth, title] of titles.entries()) {
    if (nth > 0) await panel.getByRole("button", { name: "つぎへ" }).click();
    await expect(item).toContainText(title);
  }
  await panel.getByRole("button", { name: "ひらく" }).click();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await page.goBack();
  await expect(item).toContainText(titles[2]);
});

test("a plan with everyone in a gathering, there, is two taps from the map", async ({
  page,
  me,
  request,
}, testInfo) => {
  const [hina, kai] = await gather(request, me);
  await openMap(page);
  await page.getByTestId("gathering-pin").press("Enter");
  const sheet = page.getByTestId("gathering-sheet");
  await expect(sheet.getByTestId("action-tiles").getByRole("button")).toHaveText("向かう");
  await page.screenshot({ path: testInfo.outputPath("gathering.png") });
  await sheet.getByRole("link", { name: "予定をつくる" }).click();
  await expect(page).toHaveURL(/\/plans\/new\?/);
  for (const friend of [hina, kai])
    await expect(page.getByText(friend.displayName).first()).toBeVisible();
  await expect(page.getByLabel("どこで？")).not.toHaveValue("");
  await page.screenshot({ path: testInfo.outputPath("from-gathering.png"), fullPage: true });
});

test("a group's friends are seen on the map, and nobody else in it", async ({
  page,
  me,
  request,
}, testInfo) => {
  const near = await createSharingAccount(request, "Hina");
  const far = await createSharingAccount(request, "Kai");
  const outside = await createSharingAccount(request, "Mei");
  const stranger = await createSharingAccount(request, "Sora");
  for (const friend of [near, far, outside]) await befriend(request, me, friend);
  await befriend(request, near, stranger);
  await befriend(request, near, far);
  await report(request, near, at(THERE));
  await report(request, far, at({ lat: HERE.lat, lng: HERE.lng - 0.08 }));
  await report(request, outside, at({ lat: HERE.lat + 0.3, lng: HERE.lng }));
  await report(request, stranger, at(THERE));
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [me.userId, far.userId, stranger.userId] },
    near,
  );

  await openMap(page);
  await page.goto(`/chat/${conversation.id}`);
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "マップで見る" }).click();
  const list = page.getByTestId("friend-list");
  await expect(list.getByTestId("friend-row")).toHaveCount(2);
  await expect(list.getByText(near.displayName)).toBeVisible();
  await expect(list.getByText(far.displayName)).toBeVisible();
  await expect(page.getByText(stranger.displayName)).toHaveCount(0);
  for (const friend of [near, far])
    await expect(
      page.locator(`[data-testid="friend-pin"][data-user-id="${friend.userId}"]`),
    ).toBeInViewport();
  await expect(page).toHaveURL(/\/map$/);
  await page.screenshot({ path: testInfo.outputPath("group.png") });
});

for (const language of ["ja", "en"] as const)
  test(`somebody who sets off, moves on and goes out of sight moves nothing on the plan's page (${language})`, async ({
    page,
    baseURL,
    me,
    request,
  }, testInfo) => {
    const friend = await createSharingAccount(request, "Mio");
    await befriend(request, me, friend);
    await report(request, friend, at({ lat: HERE.lat - 0.02, lng: HERE.lng }));
    const { plan } = await rpc<{ plan: { id: string } }>(
      request,
      "tokuly.plans.v1.PlanService/CreatePlan",
      {
        title: "花火みよ",
        emoji: "🎆",
        inviteeIds: [me.userId],
        time: { startAt: new Date(Date.now() + 3_600_000).toISOString() },
        place: { name: "河川敷", location: THERE },
      },
      friend,
    );
    await rpc(
      request,
      "tokuly.plans.v1.PlanService/RespondToPlan",
      {
        planId: plan.id,
        rsvp: "RSVP_GOING",
        // One line beside the face alone.
        comment: "シートとお菓子をもっていくね",
      },
      friend,
    );
    await page.context().addCookies([{ name: "tokuly_lang", value: language, url: baseURL ?? "" }]);
    await page.goto(`/plans/${plan.id}`);
    const row = page.getByRole("listitem").filter({ hasText: "シートとお菓子" });
    await expect(row).toBeVisible();
    await row.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    const size = async () => (await row.boundingBox())?.height;
    const before = await size();
    await page.screenshot({ path: testInfo.outputPath(`plan-${language}-0-before.png`) });

    await rpc(
      request,
      "tokuly.geo.v1.TripService/StartTrip",
      { destination: { planId: plan.id }, mode: "TRAVEL_MODE_WALK" },
      friend,
    );
    const chip = row.getByTestId("on-the-way");
    await expect(chip).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`plan-${language}-1-coming.png`) });
    const first = await chip.textContent();
    expect.soft(await size(), "set off").toBe(before);

    await report(request, friend, at({ lat: HERE.lat - 0.008, lng: HERE.lng }));
    await expect(chip).not.toHaveText(first ?? "");
    await page.screenshot({ path: testInfo.outputPath(`plan-${language}-2-nearer.png`) });
    expect.soft(await size(), "nearer").toBe(before);

    // Out of sight, without a reload.
    await rpc(
      request,
      "tokuly.geo.v1.LocationService/SetGhostMode",
      { userIds: [me.userId], mode: "GHOST_MODE_FROZEN" },
      friend,
    );
    await expect(chip).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath(`plan-${language}-3-gone.png`) });
    expect.soft(await size(), "gone").toBe(before);
  });
