import { holdAnswers } from "./answers";
import { createCommunity } from "./communities";
import {
  type Account,
  befriend,
  createAccount,
  expect,
  needsOwnOrigin,
  rpc,
  signInAs,
  test,
} from "./support";

const CENTER = { lat: 35.6595, lng: 139.7005 };

test("a plan opens with the friend and with the place it was started from, and offers what comes next", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  const name = `たこ焼き屋 ${Date.now().toString(36)}`;
  const { place } = await rpc<{ place: { id: string } }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name,
      emoji: "🐙",
      label: "PLACE_LABEL_CUSTOM",
      center: CENTER,
      radiusMeters: 60,
      visibility: "VISIBILITY_PUBLIC",
      category: "food",
    },
    friend,
  );

  await page.goto(`/plans/new?invite=${friend.userId}`);
  await expect(page.getByText(friend.displayName).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("from-friend.png"), fullPage: true });

  await page.goto(`/places/${place.id}`);
  await page.getByRole("link", { name: "予定をつくる" }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/new\\?place=${place.id}`));
  await expect(page.getByLabel("どこで？")).toHaveValue(name);
  await page.screenshot({ path: testInfo.outputPath("from-place.png"), fullPage: true });
  await page.getByLabel("なにする？").fill("たこパ");
  await page.getByRole("button", { name: "この予定でさそう！" }).click();

  // The plan's page: its place leads to its sheet on the map, and the message offers the way there.
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await expect(
    page.locator("[data-sonner-toast]").getByRole("button", { name: "向かう" }),
  ).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("plan.png"), fullPage: true });
  await expect(page.getByRole("link", { name })).toHaveAttribute("href", `/map?place=${place.id}`);

  // In the list the same actions stand under the card.
  await page.goto("/plans");
  await expect(page.getByRole("link", { name: /たこパ/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("plans.png") });
});

test("a friends' and a community's plan carry their actions on their cards in a chat", async ({
  page,
  me,
  request,
}, testInfo) => {
  const origin = await needsOwnOrigin(request);
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "映画みよ",
      inviteeIds: [me.userId],
      place: { name: "映画館", location: CENTER },
    },
    friend,
  );
  const community = await createCommunity(request, friend);
  const theirs = await createCommunityPlan(request, friend, community.id);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  // The first by the address it had as an event: links to it are out there.
  for (const path of [`/g/${community.handle}/events/${theirs.id}`, `/plans/${plan.id}`])
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, text: origin + path, clientId: crypto.randomUUID() },
      friend,
    );

  await page.goto(`/chat/${conversation.id}`);
  const answer = page.getByRole("button", { name: "参加", exact: true }).last();
  await expect(answer).toBeVisible();
  await expect(page.getByRole("button", { name: "コミュニティに参加する" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("chat.png") });
  await answer.click();
  await page.getByRole("menuitem", { name: /行く！/ }).click();
  await expect(page.getByText("「行く！」で返事したよ")).toBeVisible();
});

test("a place that is only words, and one sent into a talk, have 経路 to a map app", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "カラオケ",
      inviteeIds: [me.userId],
      place: { name: "駅前カラオケ", address: "渋谷" },
    },
    friend,
  );
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: conversation.id,
      location: { position: CENTER, name: "ハチ公前" },
      clientId: crypto.randomUUID(),
    },
    friend,
  );
  // What a map app is asked for, without asking it.
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.opened = String(url);
      return null;
    };
  });
  const opened = (query: string) =>
    expect(page.locator("html")).toHaveAttribute(
      "data-opened",
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`,
    );

  await page.goto(`/plans/${plan.id}`);
  const directions = page.getByRole("button", { name: "経路", exact: true });
  await expect(directions).toBeVisible();
  await expect(page.getByRole("button", { name: "向かう", exact: true })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("plan-words.png"), fullPage: true });
  await directions.click();
  await opened("駅前カラオケ 渋谷");

  await page.goto(`/chat/${conversation.id}`);
  await page.getByTestId("location-card").click();
  await page.getByRole("dialog").getByRole("button", { name: "経路", exact: true }).click();
  await opened(`${CENTER.lat},${CENTER.lng}`);
  await page.screenshot({ path: testInfo.outputPath("talk-place.png") });
});

test("who is no member of the community joins from its plan, and can answer then", async ({
  page,
  me,
  request,
}, testInfo) => {
  const owner = await createAccount(request, "owner");
  const community = await createCommunity(request, owner);
  const theirs = await createCommunityPlan(request, owner, community.id);
  await signInAs(page, me);
  await page.goto(`/g/${community.handle}/events/${theirs.id}`);
  await expect(page).toHaveURL(new RegExp(`/plans/${theirs.id}$`));
  const joining = page.getByRole("main").getByRole("button", { name: "コミュニティに参加する" });
  await expect(joining).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("community-plan-before.png"), fullPage: true });
  await joining.click();
  await expect(page.getByRole("radio", { name: "行く！" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("community-plan-after.png"), fullPage: true });
});

test("a plan leads to itself on the map and the map back to it, and one that was called off says so there", async ({
  page,
  server,
  me,
  request,
}) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "夏のお祭り",
      emoji: "🎆",
      // Weeks away: no flag of mine is up for it yet.
      time: { startAt: new Date(Date.now() + 40 * 86_400_000).toISOString() },
      place: { name: "河川敷", location: CENTER },
      capacity: 5,
      inviteeIds: [me.userId],
    },
    friend,
  );
  const ofFriend = async () =>
    (
      await rpc<{ reels?: unknown[] }>(
        request,
        "tokuly.feed.v1.MapStoryService/ListMapStories",
        { userId: friend.userId },
        me,
      )
    ).reels?.length ?? 0;
  await expect.poll(ofFriend, { timeout: 20_000 }).toBe(1);
  const happenings = await holdAnswers(server, "tokuly.feed.v1.HappeningService/ListHappenings");
  await page.goto(`/plans/${plan.id}`);

  // The first answer moves nothing under it: the line to write has its room, and the words go with the answer.
  const words = page.getByRole("textbox", { name: "ひとこと" });
  await words.fill("ちょっとおくれる");
  await expect(page.getByRole("button", { name: "保存", exact: true })).toBeDisabled();
  // From the answers on: the press itself may scroll the page.
  const answers = page.getByRole("radiogroup", { name: "あなたの返事" });
  const under = async () =>
    ((await words.boundingBox())?.y ?? 0) - ((await answers.boundingBox())?.y ?? 0);
  const before = await under();
  const going = page.getByRole("radio", { name: /行く！/ });
  await going.click();
  await expect(page.getByText("「行く！」で返事したよ")).toBeVisible();
  await expect(page.getByText("ちょっとおくれる")).toBeVisible();
  expect(await under()).toBe(before);

  await page.getByRole("link", { name: "マップで見る" }).click();
  const sheet = page.getByTestId("flag-sheet");
  await expect(sheet).toContainText("夏のお祭り");
  // The address marks it until the map has what the friend did, which stands there then: it is there once.
  const mark = page.getByTestId("linked-point");
  await expect(mark).toHaveText("🎆");
  await happenings.release();
  await expect(page.getByTestId("happening").filter({ hasText: "夏のお祭り" })).toBeVisible();
  await expect(mark).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/map\\?plan=${plan.id}`));
  await sheet.getByRole("link", { name: /夏のお祭り/ }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/${plan.id}$`));

  await rpc(request, "tokuly.plans.v1.PlanService/CancelPlan", { planId: plan.id }, friend);
  await page.goto(`/map?plan=${plan.id}`);
  await expect(sheet).toContainText("中止");
  const names = await sheet.getByTestId("action-tiles").locator("a, button").allInnerTexts();
  expect(names[0]).not.toContain("向かう");
  expect(names.join()).toContain("向かう");
});

async function createCommunityPlan(
  request: Parameters<typeof rpc>[0],
  as: Account,
  communityId: string,
): Promise<{ id: string }> {
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      communityId,
      title: "テスト前の勉強会",
      time: { startAt: new Date(Date.now() + 3 * 86_400_000).toISOString() },
      place: { name: "図書室", location: CENTER },
    },
    as,
  );
  return plan;
}
