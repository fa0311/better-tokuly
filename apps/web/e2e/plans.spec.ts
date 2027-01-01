import type { Browser, Page, TestInfo } from "@playwright/test";
import { createCommunity } from "./communities";
import { holdAnswers, pushes } from "./races";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  expect,
  rpc,
  signInAs,
  test,
  tokyoDay,
} from "./support";

const FREE = "tokuly.plans.v1.FreeService";
const PLAN = "tokuly.plans.v1.PlanService";
const POLL = "tokuly.plans.v1.PollService";
const ANNIVERSARY = "tokuly.plans.v1.AnniversaryService";

/** A second person's browser, signed in, at the size of the running project. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await signInAs(page, account);
  return page;
}

/** `YYYY-MM-DD` of the day `offset` days from now, in Tokyo (where the browsers of these tests are). */
test("the plan form says what is wrong under each field before sending", async ({
  page,
  me: _me,
}) => {
  await page.goto("/plans/new");
  // A day, but none chosen; and a capacity of nobody.
  await page.getByRole("radio", { name: "日にちだけ" }).click();
  await page.getByRole("button", { name: "こまかい設定" }).click();
  await page.getByLabel("定員").fill("0");
  await page.getByRole("button", { name: "この予定でさそう！" }).click();
  await expect(page.getByText("タイトルを書いてね")).toBeVisible();
  await expect(page.getByText("日にちをえらんでね")).toBeVisible();
  await expect(page.getByText("定員は1〜100,000人にしてね")).toBeVisible();
  await expect(page).toHaveURL(/\/plans\/new$/);

  // Fixed, the words go.
  await page.getByLabel("なにする？").fill("放課後カラオケ");
  await page.getByLabel("日にち").fill(tokyoDay(3));
  await page.getByLabel("定員").fill("8");
  await expect(page.getByText("日にちをえらんでね")).toBeHidden();
  await expect(page.getByText("定員は1〜100,000人にしてね")).toBeHidden();
});

test("ひま: two taps set it, a friend sees it live and answers in one tap", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const friendPage = await browserOf(browser, testInfo, friend);
  await friendPage.goto("/plans");
  await expect(friendPage.getByText("今はみんな忙しいみたい")).toBeVisible();

  await page.goto("/plans");
  await page.getByRole("button", { name: /^ひま！/ }).click();
  await page.getByRole("button", { name: /^今ひま/ }).click();
  await expect(page.getByRole("main").getByRole("link", { name: "ひま中" })).toBeVisible();
  // It says that it ends by itself.
  await page.goto("/plans/free");
  await expect(page.getByTestId("my-free-status")).toContainText("ひま中！");
  await expect(page.getByTestId("my-free-status")).toContainText(/あと.+で自動で消えるよ/);

  // The friend's strip shows it without a reload.
  const tile = friendPage.getByTestId("free-friend").filter({ hasText: me.displayName });
  await expect(tile).toBeVisible();
  await tile.getByRole("button", { name: "あそぼ！" }).click();
  // What follows the answer: a sheet offering a chat or a plan for the two.
  const sheet = friendPage.getByRole("dialog");
  await expect(sheet.getByText("「あそぼ！」を送ったよ")).toBeVisible();
  await expect(sheet.getByRole("button", { name: "予定をたてる" })).toBeVisible();
  await sheet.getByRole("button", { name: "閉じる", exact: true }).click();
  await expect(tile.getByRole("button", { name: "送った" })).toBeVisible();

  // The answer arrives live on the owner's page.
  await expect(page.getByText("「あそぼ！」が来てるよ")).toBeVisible();
  await expect(page.getByRole("main").getByText(friend.displayName).first()).toBeVisible();

  // Ending it early takes it off the friend's strip.
  await page.getByRole("button", { name: "おわりにする" }).click();
  await expect(page.getByText("今、ひま？")).toBeVisible();
  await expect(friendPage.getByTestId("free-friend")).toHaveCount(0);
  await friendPage.context().close();
});

test("a plan: created with a friend invited, the friend answers, the checklist and the cost split add up", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);

  await page.goto("/plans/new");
  await page.getByLabel("なにする？").fill("放課後カラオケ");
  await page.getByRole("button", { name: "🎤" }).click();
  await page.getByRole("radio", { name: "日にちだけ" }).click();
  await page.getByLabel("日にち").fill(tokyoDay(3));
  // What a place takes stands there before it has a name: writing it pushes nothing down.
  const address = page.getByRole("textbox", { name: "住所" });
  const pin = page.getByRole("switch", { name: "地図にピンを立てる" });
  await expect(address).toBeDisabled();
  await expect(pin).toBeDisabled();
  const high = () => page.locator("form").evaluate((form) => form.scrollHeight);
  const before = await high();
  await page.getByLabel("どこで？").fill("カラオケ館");
  await expect(address).toBeEnabled();
  await expect(pin).toBeEnabled();
  expect(await high()).toBe(before);
  await page.getByRole("button", { name: "ともだちをさそう" }).click();
  await page.getByRole("button", { name: new RegExp(friend.displayName), pressed: false }).click();
  await page.getByRole("button", { name: /これでOK/ }).click();
  await page.getByRole("button", { name: "この予定でさそう！" }).click();

  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "放課後カラオケ", level: 2 })).toBeVisible();
  await expect(page.getByText("カラオケ館")).toBeVisible();
  await expect(page.getByText("まだ返事なし · 1")).toBeVisible();
  const planId = page.url().split("/").pop() as string;

  // The friend finds the invitation and answers; the host sees it without a reload.
  const friendPage = await browserOf(browser, testInfo, friend);
  await friendPage.goto("/plans");
  await friendPage.getByRole("link", { name: /放課後カラオケ/ }).click();
  await friendPage.getByRole("radio", { name: /行く！/ }).click();
  await expect(friendPage.getByText("「行く！」で返事したよ")).toBeVisible();
  await expect(page.getByText("行く · 2")).toBeVisible();

  // 持ち物: the host adds, the friend takes it, the host sees who brings it.
  await page.getByLabel(/持ち物を追加/).fill("おかし");
  await page.getByRole("button", { name: "追加", exact: true }).click();
  const item = friendPage.getByTestId("checklist-item").filter({ hasText: "おかし" });
  await item.getByRole("button", { name: "持ってく" }).click();
  await expect(page.getByTestId("checklist-item").filter({ hasText: "おかし" })).toContainText(
    friend.displayName,
  );
  await page.getByRole("checkbox", { name: "おかしを完了にする" }).click();
  await expect(item.getByRole("checkbox")).toBeChecked();

  // 割り勘: 3,000 yen paid by the host, split between the two.
  await page.getByRole("button", { name: "支払いを追加" }).click();
  await page.getByLabel("なに代？").fill("カラオケ代");
  await page.getByLabel(/^金額/).fill("3000");
  // Who paid is a row of chips, as in the app: oneself unless another is pressed.
  const payer = page.getByRole("radiogroup", { name: "払った人" });
  await expect(payer.getByRole("radio", { name: me.displayName })).toBeChecked();
  await expect(payer.getByRole("radio", { name: friend.displayName })).not.toBeChecked();
  await page.getByRole("button", { name: "追加する" }).click();
  await expect(page.getByTestId("my-balance")).toHaveText("あと1,500円 もらえるよ");
  await expect(page.getByTestId("split-summary")).toContainText("3,000円");
  await expect(friendPage.getByTestId("my-balance")).toHaveText("あと1,500円 払ってね");
  // The one who owes cannot mark it paid; the one who received the money does.
  await expect(friendPage.getByRole("button", { name: "受け取った！" })).toHaveCount(0);
  await page.getByTestId("transfer").getByRole("button", { name: "受け取った！" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "受け取った！" }).click();
  await expect(page.getByTestId("my-balance")).toHaveText("あなたは精算ずみ");
  await expect(friendPage.getByTestId("my-balance")).toHaveText("あなたは精算ずみ");
  const split = await rpc<{ settlements: { amount: string }[] }>(
    request,
    `${PLAN}/GetSplit`,
    { planId },
    me,
  );
  expect(split.settlements.map((settlement) => settlement.amount)).toEqual(["1500"]);
  await friendPage.context().close();
});

test("a plan of a community: its four answers, checking in, a bill split, and the address its event had", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const member = await createAccount(request, "Sora");
  const community = await createCommunity(request, me);
  await rpc(
    request,
    "tokuly.community.v1.CommunityService/JoinCommunity",
    { communityId: community.id },
    member,
  );
  // It is on, so people can check in.
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    {
      communityId: community.id,
      title: "部室でたこやき",
      time: {
        startAt: new Date(Date.now() - 600_000).toISOString(),
        endAt: new Date(Date.now() + 7_200_000).toISOString(),
      },
      place: { name: "部室" },
      onlineUrl: "https://meet.example.com/tako",
    },
    me,
  );

  // The address the event had leads to the plan, without an entry of its own on the way back.
  const memberPage = await browserOf(browser, testInfo, member);
  await memberPage.goto(`/g/${community.handle}/events/${plan.id}`);
  await expect(memberPage).toHaveURL(new RegExp(`/plans/${plan.id}$`));
  await expect(memberPage.getByRole("heading", { name: "部室でたこやき", level: 2 })).toBeVisible();
  await expect(memberPage.getByRole("link", { name: community.name }).first()).toBeVisible();

  await page.goto(`/plans/${plan.id}`);
  // Each of the four answers, seen by the host without a reload.
  for (const [answer, group] of [
    ["気になる", "気になる 1"],
    ["たぶん", "たぶん 1"],
    // Who said no is not listed for the members, as it was for an event.
    ["行けない", "たぶん 0"],
    ["行く！", "行く 2"],
  ] as const) {
    const choice = memberPage
      .getByRole("radiogroup", { name: "あなたの返事" })
      .getByRole("radio", { name: answer });
    await choice.click();
    await expect(choice).toBeChecked();
    await expect(page.getByText(group, { exact: true })).toBeVisible();
  }

  // The host shows the code, the member types it.
  await page.getByRole("button", { name: "チェックインコードを表示" }).click();
  const shown = page.getByRole("dialog").getByRole("status");
  await expect(shown).toHaveText(/^\d{6}$/);
  const code = (await shown.textContent()) as string;
  await page.keyboard.press("Escape");
  const checkIn = memberPage.getByTestId("plan-check-in");
  const standing = await checkIn.boundingBox();
  // From the page's own title on: the press itself may scroll the page.
  const title = memberPage.getByRole("heading", { name: "部室でたこやき", level: 2 });
  const fromTitle = async () =>
    ((await checkIn.boundingBox())?.y ?? 0) - ((await title.boundingBox())?.y ?? 0);
  const stands = await fromTitle();
  await checkIn.getByLabel("チェックインコード").fill(code);
  await checkIn.getByRole("button", { name: "チェックイン" }).click();
  await expect(memberPage.getByText("チェックインしたよ！たのしんでね")).toBeVisible();
  // The card says so and keeps its place: the members under it do not jump.
  await expect(checkIn.getByText("チェックイン済み")).toBeVisible();
  await expect(checkIn.getByLabel("チェックインコード")).toBeDisabled();
  expect((await checkIn.boundingBox())?.height).toBe(standing?.height);
  expect(await fromTitle()).toBe(stands);

  // A bill of it is split as one among friends is.
  await page.getByRole("button", { name: "支払いを追加" }).click();
  await page.getByLabel("なに代？").fill("たこやき粉");
  await page.getByLabel(/^金額/).fill("1000");
  await page.getByRole("button", { name: "追加する" }).click();
  await expect(page.getByTestId("my-balance")).toHaveText("あと500円 もらえるよ");
  await expect(memberPage.getByTestId("my-balance")).toHaveText("あと500円 払ってね");
  await memberPage.context().close();
});

test("a full plan among friends has a waiting list and 気になる, as a community's has", async ({
  page,
  request,
  me,
}) => {
  const [host, going] = [await createAccount(request, "Ren"), await createAccount(request, "Mio")];
  await befriend(request, me, host);
  await befriend(request, going, host);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "車で海",
      time: { startAt: new Date(Date.now() + 2 * 86_400_000).toISOString() },
      capacity: 2,
      inviteeIds: [me.userId, going.userId],
    },
    host,
  );
  await rpc(request, `${PLAN}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_GOING" }, going);

  await page.goto(`/plans/${plan.id}`);
  const answers = page.getByRole("radiogroup", { name: "あなたの返事" });
  await answers.getByRole("radio", { name: "気になる" }).click();
  await expect(page.getByText("「気になる」にしたよ")).toBeVisible();
  const before = await answers.boundingBox();
  await page.getByRole("radio", { name: "キャンセル待ちする" }).click();
  await expect(page.getByText(/^2 \/ 2人 · キャンセル待ち 1番目/)).toBeVisible();
  // The shorter word it says now leaves the answers as high as they were.
  await expect(answers.getByRole("radio", { name: "行く！" })).toBeChecked();
  expect((await answers.boundingBox())?.height).toBe(before?.height);
  await rpc(request, `${PLAN}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_DECLINED" }, going);
  await expect(page.getByText(/^2 \/ 2人 · キャンセル待ち 1番目/)).toBeHidden();
  await expect(page.getByRole("radio", { name: "行く！" })).toBeChecked();
});

test("a date poll: three days, two people answer, the best one is highlighted and becomes a plan", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Yui");
  await befriend(request, me, friend);
  const days = [tokyoDay(5), tokyoDay(6), tokyoDay(7)];
  const { poll } = await rpc<{ poll: { id: string; shortId: string; slots: { id: string }[] } }>(
    request,
    `${POLL}/CreatePoll`,
    {
      title: "打ち上げいつにする？",
      slots: days.map((date) => ({ date })),
      inviteeIds: [friend.userId],
      timeZone: "Asia/Tokyo",
    },
    me,
  );
  const [first, second, third] = poll.slots.map((slot) => slot.id);
  await rpc(
    request,
    `${POLL}/AnswerPoll`,
    {
      pollId: poll.id,
      answers: [
        { slotId: first, answer: "POLL_ANSWER_NO" },
        { slotId: second, answer: "POLL_ANSWER_YES" },
        { slotId: third, answer: "POLL_ANSWER_MAYBE" },
      ],
    },
    friend,
  );

  await page.goto(`/plans/polls/${poll.shortId}`);
  const rows = page.getByTestId("poll-slot");
  await expect(rows).toHaveCount(3);
  await rows.nth(0).getByRole("radio", { name: /△/ }).click();
  await rows.nth(1).getByRole("radio", { name: /○/ }).click();
  await rows.nth(2).getByRole("radio", { name: /×/ }).click();
  await page.getByRole("button", { name: "回答する" }).click();
  await expect(page.getByText("回答したよ！")).toBeVisible();

  // The second day has two ○: it is the suggestion, in the summary, the rows and the table.
  await expect(page.getByTestId("poll-answered")).toHaveText("2/2人が回答");
  await expect(page.getByTestId("poll-best")).toContainText("○2 △0 ×0");
  await expect(rows.nth(1)).toHaveAttribute("data-best", "true");
  await expect(rows.nth(0)).not.toHaveAttribute("data-best", "true");
  await expect(page.getByTestId("poll-grid").locator("tbody tr").nth(1)).toHaveAttribute(
    "data-best",
    "true",
  );
  await expect(
    page.getByTestId("poll-grid").getByRole("columnheader", { name: friend.displayName }),
  ).toBeVisible();

  await page.getByRole("button", { name: "この日程で決める" }).click();
  await page.getByRole("button", { name: "この日で決定！" }).click();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "打ち上げいつにする？", level: 2 })).toBeVisible();
  await expect(page.getByText("日程調整から")).toBeVisible();
  // The friend said ○ for that day, so they are invited to the plan.
  await expect(page.getByText("まだ返事なし · 1")).toBeVisible();
  const planId = page.url().split("/").pop() as string;
  const { plan } = await rpc<{ plan: { time: { startDate: string } } }>(
    request,
    `${PLAN}/GetPlan`,
    { planId },
    me,
  );
  expect(plan.time.startDate).toBe(days[1]);
});

test("the first answer to a date poll moves nothing for who made it; an answer keeps the focus", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Sora");
  await befriend(request, me, friend);
  const { poll } = await rpc<{ poll: { id: string; shortId: string; slots: { id: string }[] } }>(
    request,
    `${POLL}/CreatePoll`,
    {
      title: "いつ集まる？",
      slots: [5, 6].map((day) => ({ date: tokyoDay(day) })),
      inviteeIds: [friend.userId],
      timeZone: "Asia/Tokyo",
    },
    me,
  );
  await page.goto(`/plans/polls/${poll.shortId}`);
  const places = () =>
    Promise.all(
      [
        page.getByRole("button", { name: "この日程で決める" }),
        page.getByTestId("poll-slot").nth(0),
        page.getByTestId("poll-slot").nth(1),
        page.getByRole("button", { name: "回答する" }),
      ].map((one) => one.boundingBox()),
    );
  await expect(page.getByText("0/2人が回答")).toBeVisible();
  const before = await places();
  await rpc(
    request,
    `${POLL}/AnswerPoll`,
    { pollId: poll.id, answers: [{ slotId: poll.slots[0]!.id, answer: "POLL_ANSWER_YES" }] },
    friend,
  );
  await expect(page.getByTestId("poll-best")).toBeVisible();
  expect(await places()).toEqual(before);

  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    { title: "カラオケ", time: { startDate: tokyoDay(4) }, inviteeIds: [me.userId] },
    friend,
  );
  await page.goto(`/plans/${plan.id}`);
  const going = page.getByRole("radio", { name: /行く！/ });
  await going.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("「行く！」で返事したよ")).toBeVisible();
  await expect(going).toBeFocused();

  await page.goto("/plans");
  await page.getByRole("button", { name: /^ひま！/ }).click();
  await page.getByRole("button", { name: /今日ずっと/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /ひま中/ })).toBeFocused();
});

test("a countdown is created, pinned to the profile, and friends see it there", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const friend = await createAccount(request, "Sota");
  await befriend(request, me, friend);

  await page.goto("/plans?tab=moments");
  await page.getByRole("main").getByRole("button", { name: "つくる", exact: true }).click();
  await page.getByRole("button", { name: /テスト/ }).click();
  await page.getByLabel("なんの日？").fill("期末テスト");
  await page.getByLabel("その日").fill(tokyoDay(12));
  await page.getByRole("button", { name: "つくる！" }).click();
  const card = page.getByTestId("day-line").filter({ hasText: "期末テスト" });
  await expect(card).toContainText("12");

  await card.click();
  await expect(page.getByTestId("countdown-hero")).toContainText("あと");
  await page.getByRole("button", { name: "プロフィールにピン留め" }).click();
  await expect(page.getByText("プロフィールにピン留めしたよ！")).toBeVisible();

  await page.goto(`/u/${me.handle}`);
  await expect(page.getByTestId("profile-days")).toContainText("期末テスト");
  await expect(page.getByTestId("profile-days")).toContainText("12");

  // A friend sees the pin on the profile and can open it.
  const friendPage = await browserOf(browser, testInfo, friend);
  await friendPage.goto(`/u/${me.handle}`);
  await friendPage.getByTestId("profile-days").getByTestId("day-line").click();
  await expect(friendPage.getByTestId("countdown-hero")).toContainText("期末テスト");
  await friendPage.context().close();
});

test("a countdown or date poll deleted leaves the focus in its list, the last one at what starts the next", async ({
  page,
  request,
  me,
}) => {
  for (const [title, days] of [
    ["文化祭", 9],
    ["修学旅行", 20],
  ] as const)
    await rpc(
      request,
      `${ANNIVERSARY}/CreateCountdown`,
      { title, emoji: "🏮", date: tokyoDay(days) },
      me,
    );
  await page.goto("/plans?tab=moments");
  const days = page.getByTestId("days").getByTestId("day-line");
  const question = page.getByRole("dialog");
  // What was deleted is not asked for again.
  let deleted = false;
  const reads: string[] = [];
  page.on("request", (sent) => {
    if (deleted && /\/Get(Countdown|Poll)$/.test(sent.url())) reads.push(sent.url());
  });
  const remove = async (title: string) => {
    await days.filter({ hasText: title }).press("Enter");
    await expect(page.getByTestId("countdown-hero")).toContainText(title);
    await page.getByRole("button", { name: "削除", exact: true }).press("Enter");
    deleted = true;
    await question.getByRole("button", { name: "削除", exact: true }).press("Enter");
  };
  await remove("文化祭");
  await expect(days).toHaveCount(1);
  await expect(days).toBeFocused();
  expect(reads).toEqual([]);
  deleted = false;
  await remove("修学旅行");
  await expect(page.getByTestId("nothing-countdowns").getByRole("button")).toBeFocused();
  expect(reads).toEqual([]);

  const { poll } = await rpc<{ poll: { shortId: string } }>(
    request,
    `${POLL}/CreatePoll`,
    { title: "遊園地いつ？", slots: [{ date: tokyoDay(4) }], timeZone: "Asia/Tokyo" },
    me,
  );
  deleted = false;
  await page.goto(`/plans/polls/${poll.shortId}`);
  await page.getByRole("button", { name: "日程調整のメニュー" }).press("Enter");
  await page.getByRole("menuitem", { name: "削除する" }).press("Enter");
  deleted = true;
  await question.getByRole("button", { name: "削除する" }).press("Enter");
  await expect(page.getByTestId("nothing-datePolls").locator("a, button").first()).toBeFocused();
  expect(reads).toEqual([]);
});

test("a plan left or deleted leaves the focus in its list, the last one at what stands in its place", async ({
  page,
  request,
  me,
}) => {
  const host = await createAccount(request, "Mio");
  await befriend(request, me, host);
  const time = (day: number) => ({ startDate: tokyoDay(day), timeZone: "Asia/Tokyo" });
  for (const [title, day] of [
    ["みんなでカラオケ", 5],
    ["みんなで映画", 9],
  ] as const) {
    const { plan } = await rpc<{ plan: { id: string } }>(
      request,
      `${PLAN}/CreatePlan`,
      { title, time: time(day), inviteeIds: [me.userId] },
      host,
    );
    await rpc(request, `${PLAN}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_GOING" }, me);
  }
  // What was left is not asked for again.
  let over = false;
  const reads: string[] = [];
  page.on("request", (sent) => {
    if (over && sent.url().endsWith("/GetPlan")) reads.push(sent.url());
  });
  const card = (title: string) => page.getByRole("main").getByRole("link", { name: title });
  const end = async (title: string, entry: string, yes: string) => {
    over = false;
    await card(title).press("Enter");
    await page.getByRole("button", { name: "予定のメニュー" }).press("Enter");
    await page.getByRole("menuitem", { name: entry }).press("Enter");
    over = true;
    const question = page.getByRole("dialog");
    await question.getByRole("button", { name: yes, exact: true }).press("Enter");
  };

  await page.goto("/plans");
  await end("みんなでカラオケ", "予定から抜ける", "抜ける");
  await expect(card("みんなで映画")).toBeFocused();
  await end("みんなで映画", "予定から抜ける", "抜ける");
  await expect(page.getByTestId("nothing-plans").locator("a, button").first()).toBeFocused();
  expect(reads).toEqual([]);

  // A community's plan goes back to the community's own list. Its page may ask once more: everybody who has the
  // community open is told that the plan changed, by its ID alone.
  const community = await createCommunity(request, me);
  for (const [title, day] of [
    ["たこ焼き", 5],
    ["お好み焼き", 9],
  ] as const)
    await rpc(
      request,
      `${PLAN}/CreatePlan`,
      { communityId: community.id, title, time: time(day) },
      me,
    );
  await page.goto(`/g/${community.handle}?tab=events`);
  await end("たこ焼き", "削除する", "削除する");
  await expect(card("お好み焼き")).toBeFocused();
  await end("お好み焼き", "削除する", "削除する");
  await expect(
    page.getByTestId("nothing-communityPlans").locator("a, button").first(),
  ).toBeFocused();
});

test("on its day a countdown takes over the screen", async ({ page, request, me }) => {
  const { countdown } = await rpc<{ countdown: { id: string } }>(
    request,
    `${ANNIVERSARY}/CreateCountdown`,
    { title: "文化祭", emoji: "🏮", date: tokyoDay(0) },
    me,
  );
  await page.goto(`/plans/countdowns/${countdown.id}`);
  const moment = page.getByTestId("today-moment");
  await expect(moment).toContainText("今日がその日！");
  await expect(moment).toContainText("文化祭");
  await moment.getByRole("button", { name: "やったー！" }).click();
  await expect(moment).toHaveCount(0);
  await expect(page.getByTestId("countdown-hero")).toContainText("今日！");
});

test("what is under today's countdown waits for it, a card's counts keep their lines, and a way of splitting moves nothing", async ({
  page,
  request,
  me,
  server,
}) => {
  const friend = await createAccount(request, "Mei");
  await befriend(request, me, friend);
  await rpc(
    request,
    `${ANNIVERSARY}/CreateCountdown`,
    { title: "文化祭", emoji: "🏮", date: tokyoDay(0) },
    me,
  );
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "うみにいく",
      time: { startDate: tokyoDay(4) },
      inviteeIds: [friend.userId],
      capacity: 12,
    },
    me,
  );
  await rpc(request, `${PLAN}/RespondToPlan`, { planId: plan.id, rsvp: "RSVP_GOING" }, friend);
  for (const text of ["タオル", "かさ"])
    await rpc(
      request,
      `${PLAN}/AddChecklistItem`,
      { planId: plan.id, kind: "CHECKLIST_KIND_BRING", text },
      me,
    );
  await page.setViewportSize({ width: 360, height: 740 });

  const countdowns = await holdAnswers(server, `${ANNIVERSARY}/ListCountdowns`);
  await page.goto("/plans");
  const tab = page.getByRole("tab", { name: "日程調整" });
  await expect.poll(countdowns.answered).toBe(true);
  await expect(tab).toBeHidden();
  await countdowns.release();
  await expect(page.getByRole("link", { name: /今日がその日！.*文化祭/ })).toBeVisible();
  await expect(tab).toBeVisible();

  // Each count in one line of its own words, inside the card.
  const card = page.getByRole("link", { name: /うみにいく/ });
  for (const words of ["2人が行く", "のこり10人"]) {
    const box = await card.getByText(words, { exact: true }).boundingBox();
    expect(box?.height).toBeLessThan(24);
  }
  expect(await card.evaluate((one) => one.scrollWidth - one.clientWidth)).toBeLessThanOrEqual(0);

  await page.goto(`/plans/${plan.id}`);
  await page.getByRole("button", { name: "支払いを追加" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/^金額/).fill("1000");
  const places = () =>
    Promise.all(
      [
        dialog.getByRole("tab", { name: "割合" }),
        dialog.getByRole("checkbox").nth(1),
        dialog.getByRole("button", { name: "追加する" }),
      ].map(async (one) => (await one.boundingBox())?.y),
    );
  await expect(dialog.getByText("500円").first()).toBeVisible();
  await dialog.getByRole("tab", { name: "割合" }).scrollIntoViewIfNeeded();
  await atRest(dialog);
  const before = await places();
  await dialog.getByRole("tab", { name: "割合" }).click();
  await expect(dialog.getByRole("textbox", { name: /割合/ }).first()).toBeVisible();
  expect(await places()).toEqual(before);
});

test("the calendar shows plans, poll deadlines, countdowns and friends' birthdays, and exports the month", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Mio");
  await befriend(request, me, friend);
  const today = tokyoDay(0);
  await rpc(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "みんなでごはん",
      emoji: "🍜",
      time: { startDate: today, timeZone: "Asia/Tokyo" },
      inviteeIds: [friend.userId],
    },
    me,
  );
  await rpc(
    request,
    `${ANNIVERSARY}/CreateCountdown`,
    { title: "ライブ", emoji: "🎤", date: today },
    me,
  );
  const deadline = new Date(Date.now() + 2 * 86_400_000);
  await rpc(
    request,
    `${POLL}/CreatePoll`,
    {
      title: "旅行の日程",
      slots: [{ date: tokyoDay(20) }],
      deadline: deadline.toISOString(),
      timeZone: "Asia/Tokyo",
    },
    me,
  );
  await rpc(request, `${ANNIVERSARY}/UpdatePlansSettings`, { shareBirthday: true }, friend);

  await page.goto("/plans/calendar");
  const day = page.getByTestId("calendar-day");
  await expect(
    day.getByTestId("calendar-entry").filter({ hasText: "みんなでごはん" }),
  ).toContainText("予定");
  await expect(day.getByTestId("calendar-entry").filter({ hasText: "ライブ" })).toContainText(
    "カウントダウン",
  );
  // The month page marks the day.
  await expect(
    page.locator('button[aria-pressed="true"]').getByTestId("calendar-marks"),
  ).toBeVisible();

  // The whole month goes out as a calendar file.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /\.ics/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(`tokuly-${today.slice(0, 7)}.ics`);
  const ics = await (await import("node:fs/promises")).readFile(await download.path(), "utf8");
  expect(ics).toContain("SUMMARY:🍜 みんなでごはん");
  expect(ics).toContain(`DTSTART;VALUE=DATE:${today.replaceAll("-", "")}`);

  await page.goto(`/plans/calendar?day=${tokyoDay(2)}`);
  await expect(day.getByTestId("calendar-entry").filter({ hasText: "旅行の日程" })).toBeVisible();

  // Test accounts are born on April 2: the friend who shares it shows up on the next one.
  const year = Number(today.slice(0, 4)) + (today.slice(5) > "04-02" ? 1 : 0);
  await page.goto(`/plans/calendar?day=${year}-04-02`);
  await expect(
    day.getByTestId("calendar-entry").filter({ hasText: friend.displayName }),
  ).toBeVisible();

  // An entry leads to what it stands for.
  await page.goto("/plans/calendar");
  await day.getByTestId("calendar-entry").filter({ hasText: "みんなでごはん" }).click();
  await expect(page.getByRole("heading", { name: "みんなでごはん", level: 2 })).toBeVisible();
});

test("the calendar has plans, exams, assignments, rooms and streams, each a chip to filter by", async ({
  page,
  request,
  me,
}, testInfo) => {
  test.setTimeout(90_000);
  const day = tokyoDay(3);
  const at = (hour: number) => `${day}T${hour}:00:00+09:00`;
  const handle = `cal${me.handle.slice(-8)}`;
  const { community } = await rpc<{ community: { id: string } }>(
    request,
    "tokuly.community.v1.CommunityService/CreateCommunity",
    {
      name: "写真部",
      handle,
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: "COMMUNITY_VISIBILITY_PUBLIC",
    },
    me,
  );
  const { channel } = await rpc<{ channel: { summary: { id: string } } }>(
    request,
    "tokuly.video.v1.ChannelService/CreateChannel",
    { handle, name: "写真部" },
    me,
  );
  for (const [procedure, body] of [
    // Three days: the one looked at is in the middle.
    [
      `${PLAN}/CreatePlan`,
      { title: "合宿", time: { startDate: tokyoDay(2), endDate: tokyoDay(4) } },
    ],
    [
      `${PLAN}/CreatePlan`,
      {
        communityId: community.id,
        title: "撮影会",
        time: { startAt: at(10) },
        place: { name: "公園" },
      },
    ],
    [
      "tokuly.school.v1.ExamService/CreateExam",
      { name: "期末テスト", startDate: day, endDate: tokyoDay(5) },
    ],
    [
      "tokuly.school.v1.AssignmentService/CreateAssignment",
      { title: "英語のプリント", dueAt: at(17) },
    ],
    [
      "tokuly.spaces.v1.SpaceService/ScheduleSpace",
      { title: "夜のラジオ", audience: "SPACE_AUDIENCE_FRIENDS", scheduledAt: at(20) },
    ],
    [
      "tokuly.live.v1.LiveStreamService/CreateStream",
      {
        channelId: channel.summary.id,
        title: "現像ライブ",
        visibility: "VISIBILITY_PUBLIC",
        scheduledAt: at(21),
      },
    ],
  ] as const)
    await rpc(request, procedure, body, me);

  await page.goto(`/plans/calendar?day=${day}`);
  const entries = page.getByTestId("calendar-day").getByTestId("calendar-entry");
  await expect(entries).toHaveText([
    /合宿.*予定.*まで/,
    /期末テスト.*テスト.*まで/,
    /撮影会.*予定.*10:00/,
    /英語のプリント.*課題.*17:00/,
    /夜のラジオ.*音声ルーム.*20:00/,
    /現像ライブ.*ライブ配信.*21:00/,
  ]);
  // The row of chips scrolls by itself: the month is no wider than the page.
  const month = await page.getByTestId("calendar-month").boundingBox();
  expect(month!.x + month!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.screenshot({ path: testInfo.outputPath("calendar-kinds.png"), fullPage: true });

  // A chip leaves its kind, a second one adds another; none pressed shows them all.
  await page.getByTestId("calendar-kind-exam").click();
  await expect(entries).toHaveText([/期末テスト/]);
  await page.getByTestId("calendar-kind-plan").click();
  await expect(entries).toHaveText([/合宿/, /期末テスト/, /撮影会/]);
  await page.screenshot({ path: testInfo.outputPath("calendar-chips.png"), fullPage: true });
  await page.getByTestId("calendar-kind-exam").click();
  await page.getByTestId("calendar-kind-plan").click();
  await expect(entries).toHaveCount(6);

  // Each opens the thing itself.
  for (const [title, address] of [
    ["合宿", /\/plans\/[^/]+$/],
    ["期末テスト", /\/school\/exams\/[^/]+$/],
    ["撮影会", /\/plans\/[^/]+$/],
    ["夜のラジオ", /\/spaces\/[^/]+$/],
    ["現像ライブ", /\/live\/.+$/],
    ["英語のプリント", /\/school\/assignments\?assignment=/],
  ] as const) {
    await page.goto(`/plans/calendar?day=${day}`);
    await entries.filter({ hasText: title }).click();
    await expect(page).toHaveURL(address);
  }
  // The assignment stands open over the list of them.
  await expect(page.getByRole("dialog").getByRole("textbox").first()).toHaveValue("英語のプリント");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/school\/assignments$/);
});

test("the hub is reachable from じぶん and lists what needs an answer", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Rin");
  await befriend(request, me, friend);
  await rpc(
    request,
    `${PLAN}/CreatePlan`,
    { title: "プリ撮りにいこ", inviteeIds: [me.userId] },
    friend,
  );
  await rpc(
    request,
    `${FREE}/SetFreeStatus`,
    { window: "FREE_WINDOW_TODAY", note: "だれかあそぼ", audience: "FREE_AUDIENCE_FRIENDS" },
    friend,
  );

  await page.goto("/me");
  await page.getByRole("main").getByRole("link", { name: "あそぶ" }).click();
  await expect(page).toHaveURL(/\/plans$/);
  await expect(
    page.getByTestId("free-friend").filter({ hasText: friend.displayName }),
  ).toContainText("だれかあそぼ");

  await page.getByRole("radio", { name: /未回答/ }).click();
  await page.getByRole("link", { name: /プリ撮りにいこ/ }).click();
  await expect(page.getByText("行く？ 返事してね！")).toBeVisible();
  await page.getByRole("radio", { name: /行けない/ }).click();
  await expect(page.getByText("「行けない」で返事したよ")).toBeVisible();
  // On a phone the toast lies over the header for a moment. A mouse that rests where toasts come holds them.
  await page.mouse.move(1, page.viewportSize()!.height / 2);
  await expect(page.getByText("「行けない」で返事したよ")).toBeHidden({ timeout: 15_000 });

  // Leaving is for good, and says so first.
  await page.getByRole("button", { name: "予定のメニュー" }).click();
  await page.getByRole("menuitem", { name: "予定から抜ける" }).click();
  await expect(page.getByText("もうさそってもらえなくなるよ")).toBeVisible();
  await page.getByRole("button", { name: "抜ける", exact: true }).click();
  await expect(page).toHaveURL(/\/plans$/);
  const again = await rpc<{ invitedCount: number }>(
    request,
    `${PLAN}/InviteToPlan`,
    {
      planId: (await rpc<{ plans: { id: string }[] }>(request, `${PLAN}/ListPlans`, {}, friend))
        .plans[0]?.id,
      userIds: [me.userId],
    },
    friend,
  );
  expect(again.invitedCount ?? 0).toBe(0);
});

test("lists go on past their first page: every past plan can be reached", async ({
  page,
  request,
  me,
}) => {
  // More than one page (30) of plans that are over: each created and called off.
  const total = 34;
  for (let index = 1; index <= total; index++) {
    const { plan } = await rpc<{ plan: { id: string } }>(
      request,
      `${PLAN}/CreatePlan`,
      { title: `おわった予定 ${String(index).padStart(2, "0")}` },
      me,
    );
    await rpc(request, `${PLAN}/CancelPlan`, { planId: plan.id }, me);
  }

  await page.goto("/plans");
  await page.getByRole("radio", { name: "おわった" }).click();
  const cards = page.getByRole("link", { name: /おわった予定 \d\d/ });
  await expect(cards.first()).toBeVisible();
  // The rest arrives as the list is scrolled.
  await expect(async () => {
    await cards.last().scrollIntoViewIfNeeded();
    await expect(cards).toHaveCount(total, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
  // The oldest one, far beyond the first page, opens.
  await page.getByRole("link", { name: /おわった予定 01/ }).click();
  await expect(page.getByRole("heading", { name: "おわった予定 01", level: 2 })).toBeVisible();
});

test("a friend's profile shows ひま from the profile itself, and answers from there", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Nana");
  await befriend(request, me, friend);
  await rpc(
    request,
    `${FREE}/SetFreeStatus`,
    { window: "FREE_WINDOW_TODAY", note: "アイス食べたい", audience: "FREE_AUDIENCE_FRIENDS" },
    friend,
  );

  await page.goto(`/u/${friend.handle}`);
  const card = page.getByTestId("profile-free");
  await expect(card).toContainText("アイス食べたい");
  await expect(card).toContainText(/まで/);
  await card.getByRole("button", { name: "あそぼ！" }).click();
  await expect(page.getByRole("dialog").getByText("「あそぼ！」を送ったよ")).toBeVisible();
  const { answers } = await rpc<{ answers: { user: { id: string } }[] }>(
    request,
    `${FREE}/ListFreeAnswers`,
    {},
    friend,
  );
  expect(answers.map((answer) => answer.user.id)).toEqual([me.userId]);

  // Once the status has ended, the card is gone on the next visit.
  await rpc(request, `${FREE}/ClearFreeStatus`, {}, friend);
  await page.goto(`/u/${friend.handle}`);
  await expect(page.getByRole("heading", { name: friend.displayName })).toBeVisible();
  await expect(card).toHaveCount(0);
});

test("plans follow the account's clock on a device that is in another time zone", async ({
  request,
  me,
  browser,
}, testInfo) => {
  // A device whose calendar shows another day than the account's (Asia/Tokyo) right now:
  // Honolulu is 19 hours behind, Kiritimati 5 hours ahead.
  const tokyoHour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", hourCycle: "h23" })
      .format(new Date())
      .slice(0, 2),
  );
  const deviceZone = tokyoHour < 19 ? "Pacific/Honolulu" : "Pacific/Kiritimati";
  const today = tokyoDay(0);
  const deviceDay = new Intl.DateTimeFormat("sv-SE", { timeZone: deviceZone }).format(new Date());
  expect(deviceDay, "the device is on another day").not.toBe(today);

  // 23:00 tonight in Tokyo.
  await rpc(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "夜のさんぽ",
      emoji: "🌙",
      time: { startAt: `${today}T23:00:00+09:00`, timeZone: "Asia/Tokyo" },
    },
    me,
  );

  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: deviceZone,
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await signInAs(page, me);

  // The calendar opens on the account's today, marks it, and files the plan under it at the account's time.
  await page.goto("/plans/calendar");
  const day = page.getByTestId("calendar-day");
  const entry = day.getByTestId("calendar-entry").filter({ hasText: "夜のさんぽ" });
  await expect(entry).toContainText("23:00");
  const marked = page.locator('button[aria-current="date"]');
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute("aria-pressed", "true");
  await expect(marked).toHaveText(new RegExp(`^${Number(today.slice(8))}`));
  // The device's own day is just another day of the month.
  await page.goto(`/plans/calendar?day=${deviceDay}`);
  await expect(page.getByTestId("calendar-day").getByTestId("calendar-entry")).toHaveCount(0);

  await context.close();
});

// A read answered before a push and landing after it does not undo the push
// (`docs/domains/realtime.md#client-contract`, rule 2).

test("a plan the person is taken out of while it loads does not come back", async ({
  page,
  request,
  me,
  server,
}) => {
  const host = await createAccount(request, "Sora");
  await befriend(request, host, me);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    { title: "映画いこ", inviteeIds: [me.userId] },
    host,
  );
  const connected = await pushes(page);
  const aboutThePlan = await pushes(page, plan.id);
  const read = await holdAnswers(server, `${PLAN}/GetPlan`);

  await page.goto(`/plans/${plan.id}`);
  // Every read of the plan has its answer while the person is still invited.
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  await rpc(request, `${PLAN}/RemovePlanParticipant`, { planId: plan.id, userId: me.userId }, host);
  await expect.poll(aboutThePlan).toBeGreaterThan(0);

  await read.release();
  await expect(page.getByText("もう見られないみたい")).toBeVisible();
  await expect(page.getByRole("heading", { name: "映画いこ" })).toHaveCount(0);
});

test("an answer to a plan the person was taken out of meanwhile does not bring it back", async ({
  page,
  request,
  me,
  server,
}) => {
  const host = await createAccount(request, "Sora");
  await befriend(request, host, me);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    { title: "カラオケいこ", inviteeIds: [me.userId] },
    host,
  );
  const connected = await pushes(page);
  const aboutThePlan = await pushes(page, plan.id);
  const answer = await holdAnswers(server, `${PLAN}/RespondToPlan`);
  await page.goto(`/plans/${plan.id}`);
  await expect(page.getByRole("heading", { name: "カラオケいこ", level: 1 })).toBeVisible();
  await expect.poll(connected).toBeGreaterThan(0);

  // The answer is made while the person is still in the plan; they are taken out before it lands.
  await page.getByRole("radio", { name: /行く！/ }).click();
  await expect.poll(answer.answered).toBe(true);
  const before = aboutThePlan();
  await rpc(request, `${PLAN}/RemovePlanParticipant`, { planId: plan.id, userId: me.userId }, host);
  await expect.poll(aboutThePlan).toBeGreaterThan(before);
  await expect(page.getByText("もう見られないみたい")).toBeVisible();

  await answer.release();
  await page.waitForTimeout(1000);
  await expect(page.getByText("もう見られないみたい")).toBeVisible();
  await expect(page.getByRole("heading", { name: "カラオケいこ", level: 1 })).toHaveCount(0);
});

test("a poll deleted while its link loads does not come back", async ({
  page,
  request,
  me,
  server,
}) => {
  const host = await createAccount(request, "Mio");
  await befriend(request, host, me);
  const { poll } = await rpc<{ poll: { id: string; shortId: string } }>(
    request,
    `${POLL}/CreatePoll`,
    {
      title: "遊園地いつ？",
      slots: [{ date: tokyoDay(4) }, { date: tokyoDay(5) }],
      inviteeIds: [me.userId],
      timeZone: "Asia/Tokyo",
    },
    host,
  );
  const connected = await pushes(page);
  const aboutThePoll = await pushes(page, poll.id);
  const read = await holdAnswers(server, `${POLL}/GetPoll`);

  await page.goto(`/plans/polls/${poll.shortId}`);
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  await rpc(request, `${POLL}/DeletePoll`, { pollId: poll.id }, host);
  await expect.poll(aboutThePoll).toBeGreaterThan(0);

  await read.release();
  await expect(page.getByText("もう見られないみたい")).toBeVisible();
  await expect(page.getByRole("heading", { name: "遊園地いつ？" })).toHaveCount(0);
});

test("sending a plan without a title shows the field and its label, clear of the header", async ({
  page,
  me: _me,
}) => {
  await page.goto("/plans/new");
  const title = page.locator("input[name=title]");
  await expect(title).toBeVisible();
  await page.locator("main").locator("button[type=submit]").click();
  await expect(title).toBeFocused();
  await expect
    .poll(async () => {
      const header = await page.locator("[data-page-header]").boundingBox();
      const field = await title.boundingBox();
      return (field?.y ?? 0) - ((header?.y ?? 0) + (header?.height ?? 0));
    })
    .toBeGreaterThanOrEqual(0);
});
