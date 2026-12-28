import type { APIRequestContext, Page } from "@playwright/test";
import { createCommunity } from "./communities";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  expect,
  rpc,
  signInAs,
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
  await sheet.getByRole("button", { name: button }).click();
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

test("a hangout, a space and a study room open the same sheet, with who was asked and can be taken back", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await friendOf(request, me, "Haruto");
  const { hangout } = await rpc<{ hangout: { id: string } }>(
    request,
    "tokuly.spaces.v1.HangoutService/CreateHangout",
    { name: "いつメン", emoji: "🛋️", membersCanInvite: true },
    me,
  );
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
      path: `/spaces/hangouts/${hangout.id}`,
      menu: /^(その他|メニュー)/,
      item: "ともだちをさそう",
    },
    { path: `/spaces/${space.id}`, menu: /^(その他|メニュー)/, item: "ともだちをさそう" },
    { path: `/school/rooms/${room.id}`, menu: "部屋のメニュー", item: "ともだちを招待" },
  ];
  for (const [index, { path, menu, item }] of rooms.entries()) {
    await page.goto(path);
    await page.getByRole("button", { name: menu }).last().click();
    await page.getByRole("menuitem", { name: item }).click();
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
