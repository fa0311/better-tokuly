import type { APIRequestContext, Page } from "@playwright/test";
import { createCommunity } from "./communities";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  createHangout,
  expect,
  pressFocused,
  rpc,
  signInAs,
  tabKey,
  test,
} from "./support";

// Inviting to a room is one act: one sheet and one landing page, whatever the room.

const friendOf = async (request: APIRequestContext, me: Account, name: string) => {
  const friend = await createAccount(request, name);
  await befriend(request, me, friend);
  return friend;
};
const sheetOf = (page: Page) =>
  page.getByRole("dialog").filter({ has: page.getByTestId("invite-sheet") });

/** Picks `friend` in the open sheet and sends. */
async function ask(page: Page, friend: Account, button: string) {
  const sheet = sheetOf(page);
  await sheet.getByRole("button", { name: friend.displayName }).click();
  await pressFocused(sheet.getByRole("button", { name: button }));
}

test("a community's sheet: a link with its code and QR code, sent to a friend, who joins by it; ended, it lets nobody in", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  const community = await createCommunity(request, me, { visibility: "HIDDEN" });
  const friend = await friendOf(request, me, "Haruto");
  await page.goto(`/g/${community.handle}`);
  await page.getByRole("button", { name: "さそう", exact: true }).click();
  const sheet = sheetOf(page);
  await expect(sheet.getByRole("heading", { name: new RegExp(community.name) })).toBeVisible();
  await sheet.getByRole("button", { name: "リンクをつくる" }).click();
  await expect(sheet.getByRole("img", { name: "招待のQRコード" })).toBeVisible();
  const url = (await sheet.getByTestId("invite-url").textContent()) ?? "";
  await expect(sheet.getByTestId("invite-code")).toHaveText(url.split("/").at(-1) ?? "");
  await page.screenshot({ path: testInfo.outputPath("community-sheet.png") });
  await ask(page, friend, "1人に招待を送る");
  await expect(page.getByText("1人に招待を送ったよ！")).toBeVisible();
  // Nobody is picked now, and the keyboard is still where it was.
  const send = sheet.getByRole("button", { name: "招待する人をえらんでね" });
  await expect(send).toBeDisabled();
  await expect(send).toBeFocused();

  // The friend has the link in their talk, and the page says what it is and who invites.
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const theirs = await context.newPage();
  await signInAs(theirs, friend);
  await theirs.goto("/chat");
  await expect(
    theirs
      .getByRole("main")
      .getByText(/\/join\//)
      .first(),
  ).toBeVisible();
  const path = new URL(url).pathname;
  await theirs.goto(path);
  const card = theirs.getByTestId("invitation");
  await expect(card.getByRole("heading", { name: community.name })).toBeVisible();
  await expect(card.getByTestId("invitation-from")).toContainText(me.displayName);
  await theirs.screenshot({ path: testInfo.outputPath("community-landing.png") });
  await card.getByRole("button", { name: "参加する！" }).click();
  await expect(theirs).toHaveURL(new RegExp(`/g/${community.handle}$`));

  // Ended among all the links, where it says how many came by it.
  await page.reload();
  await page.getByRole("button", { name: "さそう", exact: true }).click();
  await sheet.getByRole("button", { name: "期限や人数をえらぶ・リンクの一覧" }).click();
  await page.screenshot({ path: testInfo.outputPath("community-links.png") });
  await page
    .getByTestId("invite-links")
    .getByRole("button", { name: /1人が使用/ })
    .click();
  await page.getByRole("button", { name: "リンクを無効にする" }).click();
  await page.getByRole("button", { name: "無効にする", exact: true }).click();
  await expect(page.getByText("リンクを無効にしたよ")).toBeVisible();
  const late = await createAccount(request, "Ren");
  await signInAs(theirs, late);
  await theirs.goto(path);
  await expect(theirs.getByText("この招待は使えないみたい")).toBeVisible();
  await context.close();
});

test("a link that is read or made moves nothing in the sheet", async ({
  page,
  server,
  me,
  request,
}) => {
  const community = await createCommunity(request, me, { visibility: "HIDDEN" });
  await friendOf(request, me, "Haruto");
  // The answers come late, so that the sheet is seen without them.
  await server.route(/ListInvites|CreateInvite/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page.goto(`/g/${community.handle}`);
  await page.getByRole("button", { name: "さそう", exact: true }).click();
  const sheet = sheetOf(page);
  const below = sheet.getByRole("button", { name: "期限や人数をえらぶ・リンクの一覧" });
  const top = () => below.evaluate((element) => (element as HTMLElement).offsetTop);
  await expect(below).toBeVisible();
  const loading = await top();
  const make = sheet.getByRole("button", { name: "リンクをつくる" });
  await expect(make).toBeVisible();
  expect(Math.abs((await top()) - loading)).toBeLessThanOrEqual(1);
  await make.click();
  await expect(sheet.getByTestId("invite-url")).toBeVisible();
  expect(Math.abs((await top()) - loading)).toBeLessThanOrEqual(1);
});

/** Asking people in is in a room's menu, and on a group's page beside what else can be done with it. */
async function openSheet(page: Page, menu: string | RegExp | undefined, item: string) {
  if (!menu) return page.getByTestId("action-tiles").getByRole("button", { name: item }).click();
  await page.getByRole("button", { name: menu }).last().click();
  await page.getByRole("menuitem", { name: item }).click();
}

test("a hangout, a space and a study room open the same sheet, with who was asked and can be taken back", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await friendOf(request, me, "Haruto");
  const hangoutId = await createHangout(request, me, { name: "いつメン" });
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    "tokuly.spaces.v1.SpaceService/CreateSpace",
    { title: "放課後ラジオ", audience: "SPACE_AUDIENCE_PUBLIC" },
    me,
  );
  const { room } = await rpc<{ room: { id: string } }>(
    request,
    "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
    { title: "テスト前", audience: "ROOM_AUDIENCE_INVITED" },
    me,
  );
  const rooms = [
    {
      path: `/chat/${hangoutId}?panel=info`,
      item: "さそう",
    },
    { path: `/spaces/${space.id}`, menu: /^(その他|メニュー)/, item: "ともだちをさそう" },
    { path: `/school/rooms/${room.id}`, menu: "部屋のメニュー", item: "ともだちを招待" },
  ];
  for (const [index, { path, menu, item }] of rooms.entries()) {
    await page.goto(path);
    await openSheet(page, menu, item);
    await expect(sheetOf(page).getByTestId("invite-friends")).toBeVisible();
    await atRest(sheetOf(page));
    await page.screenshot({ path: testInfo.outputPath(`room-${index}.png`) });
    await ask(page, friend, "1人に招待を送る");
    await expect(page.getByText("1人に招待を送ったよ！").first()).toBeVisible();
    if (index === 0) continue;
    // Whoever keeps the room sees who was asked, and can take it back.
    await sheetOf(page)
      .getByTestId("invited-people")
      .getByRole("button", { name: `${friend.displayName}さんの招待を取り消す` })
      .click();
    await expect(sheetOf(page).getByTestId("invited-people")).toHaveCount(0);
  }
});

test("a hangout, a space and a study room have links: a friend comes in by one, nobody else, and none once it ended", async ({
  page,
  me,
  request,
  browser,
}, testInfo) => {
  test.slow();
  const friend = await friendOf(request, me, "Haruto");
  const stranger = await createAccount(request, "Ren");
  const make = async (method: string, body: object) =>
    Object.values(await rpc<Record<string, { id: string }>>(request, method, body, me))[0]?.id;
  const hangoutId = await createHangout(request, me, { name: "いつメン" });
  const rooms = [
    {
      name: "いつメン",
      kind: "グループ",
      path: `/chat/${hangoutId}?panel=info`,
      // A hangout is a group: its link is a group's, and leads into its talk.
      link: /^\/join\/group\/\w+$/,
      inside: `/chat/${hangoutId}`,
      refuses: "この招待は使えないみたい",
      item: "さそう",
    },
    {
      name: "放課後ラジオ",
      kind: "音声ルーム",
      path: `/spaces/${await make("tokuly.spaces.v1.SpaceService/CreateSpace", { title: "放課後ラジオ", audience: "SPACE_AUDIENCE_INVITED" })}`,
      menu: /^(その他|メニュー)/,
      item: "ともだちをさそう",
    },
    {
      name: "テスト前",
      kind: "もくもく部屋",
      path: `/school/rooms/${await make("tokuly.school.v1.StudyRoomService/CreateStudyRoom", { title: "テスト前", audience: "ROOM_AUDIENCE_INVITED" })}`,
      menu: "部屋のメニュー",
      item: "ともだちを招待",
    },
  ];
  const open = async (account?: Account) => {
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      locale: "ja-JP",
      viewport: testInfo.project.use.viewport,
    });
    const other = await context.newPage();
    if (account) await signInAs(other, account);
    return other;
  };
  const [visitor, theirs, others] = [await open(), await open(friend), await open(stranger)];
  for (const [index, room] of rooms.entries()) {
    const { name, kind, path, menu, item } = room;
    await page.goto(path);
    await openSheet(page, menu, item);
    const sheet = sheetOf(page);
    await sheet.getByRole("button", { name: "リンクをつくる" }).click();
    await expect(sheet.getByRole("img", { name: "招待のQRコード" })).toBeVisible();
    const link = new URL((await sheet.getByTestId("invite-url").textContent()) ?? "").pathname;
    expect(link).toMatch(room.link ?? /^\/join\/room\/\w{16}$/);
    await atRest(sheet);
    await page.screenshot({ path: testInfo.outputPath(`link-${index}.png`) });

    // Without an account: what kind of room and who invites, not which.
    await visitor.goto(link);
    const card = visitor.getByTestId("invitation");
    await expect(card.getByRole("heading", { name: kind })).toBeVisible();
    await expect(card.getByTestId("invitation-from")).toContainText(me.displayName);
    await expect(card).not.toContainText(name);
    // Each way in is one stop of the keyboard.
    await card.getByRole("link", { name: "アカウントをつくって参加" }).focus();
    await visitor.keyboard.press(tabKey(visitor));
    await expect(card.getByRole("link", { name: "ログインして参加" })).toBeFocused();
    await visitor.screenshot({ path: testInfo.outputPath(`visitor-${index}.png`) });

    // Whom its maker could not have invited is told what the room tells them without it.
    await others.goto(link);
    await expect(others.getByText(room.refuses ?? /見つからないよ/)).toBeVisible();

    await theirs.goto(link);
    await expect(theirs.getByRole("heading", { name })).toBeVisible();
    await theirs.screenshot({ path: testInfo.outputPath(`landing-${index}.png`) });
    await theirs.getByRole("button", { name: "参加する！" }).click();
    await expect(theirs).toHaveURL(new RegExp(`${room.inside ?? path}$`));
    await expect(theirs.getByText(name).filter({ visible: true }).first()).toBeVisible();

    // Who came by it, and its end.
    await page.reload();
    await openSheet(page, menu, item);
    await sheet.getByRole("button", { name: "期限や人数をえらぶ・リンクの一覧" }).click();
    await page
      .getByTestId("invite-links")
      .getByRole("button", { name: /1人が使用/ })
      .click();
    await expect(page.getByTestId("invite-joined")).toContainText(friend.displayName);
    await page.getByRole("button", { name: "リンクを無効にする" }).click();
    await page.getByRole("button", { name: "無効にする", exact: true }).click();
    await expect(page.getByText("リンクを無効にしたよ").first()).toBeVisible();
    await visitor.goto(link);
    await expect(visitor.getByText("この招待は使えないみたい")).toBeVisible();
  }
  for (const other of [visitor, theirs, others]) await other.context().close();
});
