import type { APIRequestContext, Page } from "@playwright/test";
import { pushes } from "./races";
import { browserOf, openTalk, say, skipWithoutSecretTalks } from "./secret";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  rpc,
  signInAs,
  test,
} from "./support";

// Secret talks of a group between real browsers, each with its own keys: who is in it reads it, who
// comes reads on from there, who is gone reads nothing more, also while others write.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });
test.use({ actionTimeout: 20_000 });
test.beforeEach(({ request, me }) => skipWithoutSecretTalks(request, me));

/** Friends of `me`, and of each other. */
async function friendsOf(request: APIRequestContext, me: Account, ...names: string[]) {
  const friends: Account[] = [];
  for (const name of names) {
    const friend = await createAccount(request, name);
    for (const other of [me, ...friends]) await befriend(request, other, friend);
    friends.push(friend);
  }
  return friends;
}

const said = (page: Page, text: string) =>
  page.getByTestId("message-list").getByText(text, { exact: true });

const openInfo = (page: Page) =>
  page
    .getByRole("button", { name: /のトーク情報/ })
    .first()
    .click();

/** Picks these friends in "new chat" as a secret group, and names it. */
async function pickForSecretGroup(page: Page, friends: Account[], name = "") {
  await page.goto("/chat");
  await page.getByRole("button", { name: "新しいチャット" }).first().click();
  await page.getByRole("button", { name: /シークレットグループをつくる/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("グループ名（なくてもOK）").fill(name);
  for (const { handle } of friends) await dialog.getByText(`@${handle}`).click();
  await dialog.getByRole("button", { name: "シークレットグループをつくる" }).click();
}

test("a secret group is made, talked in, joined and left, and who is gone reads nothing more", async ({
  page,
  me,
  request,
  browser,
}) => {
  const [aoi, ren, sora] = (await friendsOf(request, me, "Aoi", "Ren", "Sora")) as [
    Account,
    Account,
    Account,
  ];
  await signInAs(page, me);
  await pickForSecretGroup(page, [aoi, ren]);
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}/);
  const conversationId = /\/chat\/([0-9a-f-]{36})/.exec(page.url())![1]!;
  await expect(page.getByTestId("conversation-title")).toHaveText(/^(Aoi、Ren|Ren、Aoi)$/);
  await expect(page.getByTestId("secret-banner")).toContainText("メンバーの端末でだけ読めるよ");
  await expect(page.getByTestId("message-list")).toContainText("シークレットグループをつくったよ");

  const [aoiPage, renPage] = [await browserOf(browser, aoi), await browserOf(browser, ren)];
  await openTalk(page, conversationId);
  await openTalk(aoiPage, conversationId);
  await openTalk(renPage, conversationId);
  await say(page, "三人だけの話");
  for (const other of [aoiPage, renPage]) await expect(said(other, "三人だけの話")).toBeVisible();

  // What a group has that the server would read, or a link would let in, is not offered.
  await openInfo(page);
  const info = page.getByRole("dialog").or(page.getByRole("complementary")).last();
  await expect(info.getByTestId("member-row")).toHaveCount(3);
  for (const name of ["招待リンク", "アイコンをえらぶ", "さがす"])
    await expect(info.getByRole("button", { name })).toHaveCount(0);

  // Somebody comes while another writes: both arrive, and the new one reads on from there.
  await info.getByRole("button", { name: "追加", exact: true }).click();
  await page.getByText(`@${sora.handle}`).click();
  await Promise.all([
    page.getByRole("button", { name: "1人を追加する" }).click(),
    say(aoiPage, "ちょうどそのとき"),
  ]);
  await expect(page.getByText("1人を追加したよ！")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(info.getByTestId("member-row")).toHaveCount(4);
  await expect(said(renPage, "ちょうどそのとき")).toBeVisible();
  const soraPage = await browserOf(browser, sora);
  await openTalk(soraPage, conversationId);
  await say(aoiPage, "そらも読めるよ");
  await expect(said(soraPage, "そらも読めるよ")).toBeVisible();
  await expect(said(soraPage, "三人だけの話")).toHaveCount(0);

  // Somebody is taken out while another writes.
  await info
    .getByTestId("member-row")
    .filter({ hasText: `@${ren.handle}` })
    .getByRole("button", { name: "Renのメニュー" })
    .click();
  await page.getByRole("menuitem", { name: "退出させる" }).click();
  await Promise.all([
    page.getByRole("button", { name: "退出させる", exact: true }).click(),
    say(soraPage, "外すのと同時"),
  ]);
  await expect(info.getByTestId("member-row")).toHaveCount(3);
  await say(aoiPage, "れんには読めない話");
  await expect(said(soraPage, "れんには読めない話")).toBeVisible();
  await expect(renPage.getByTestId("composer")).toHaveCount(0);
  await expect(renPage.getByText("れんには読めない話")).toHaveCount(0);

  // One leaves by themselves; those who stay go on.
  await openInfo(aoiPage);
  await aoiPage.getByRole("button", { name: "退出する", exact: true }).click();
  await aoiPage.getByRole("dialog").getByRole("button", { name: "退出する", exact: true }).click();
  await expect(aoiPage).toHaveURL(/\/chat$/);
  await say(soraPage, "ふたりになったね");
  await openTalk(page, conversationId);
  await expect(said(page, "ふたりになったね")).toBeVisible();
  await expect(page.getByTestId("conversation-title")).toHaveText("Sora");
});

test("a secret group is called by its name on its members' devices, and the server never hears it", async ({
  page,
  me,
  request,
  browser,
}) => {
  const [aoi, ren] = (await friendsOf(request, me, "Aoi", "Ren")) as [Account, Account];
  const heard: string[] = [];
  page.on("request", (sent) => heard.push(sent.postDataBuffer()?.toString() ?? ""));
  await signInAs(page, me);
  await pickForSecretGroup(page, [aoi], "ないしょの旅");
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}/);
  const conversationId = /\/chat\/([0-9a-f-]{36})/.exec(page.url())![1]!;
  const title = (of: Page) => of.getByTestId("conversation-title");
  await expect(title(page)).toHaveText("ないしょの旅");
  await expect(page.getByTestId("message-list")).toContainText("グループ名を変更したよ");
  const aoiPage = await browserOf(browser, aoi);
  await openTalk(aoiPage, conversationId);
  await expect(title(aoiPage)).toHaveText("ないしょの旅");
  // Aoi is no admin.
  await openInfo(aoiPage);
  await expect(aoiPage.getByRole("button", { name: "グループ名を変更" })).toHaveCount(0);

  // Another name reaches the others where they are, and the list after a reload, no talk opened.
  const heardByAoi = await pushes(aoiPage);
  await aoiPage.goto("/chat");
  await expect(aoiPage.getByText("ないしょの旅").first()).toBeVisible();
  // What came before the page is connected it would hear of with the talk only.
  await expect.poll(heardByAoi).toBeGreaterThan(0);
  await openInfo(page);
  await page.getByRole("button", { name: "グループ名を変更" }).click();
  await page.getByLabel("グループ名", { exact: true }).fill("もっとないしょの旅");
  await page.getByRole("button", { name: "保存" }).click();
  await expect(title(page)).toHaveText("もっとないしょの旅");
  await expect(aoiPage.getByText("もっとないしょの旅").first()).toBeVisible();
  await aoiPage.reload();
  await expect(aoiPage.getByText("もっとないしょの旅").first()).toBeVisible();

  // Who comes later has it with the group; before their device is in, it goes by its members.
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await page.getByText(`@${ren.handle}`).click();
  await page.getByRole("button", { name: "1人を追加する" }).click();
  const renPage = await browserOf(browser, ren);
  await openTalk(renPage, conversationId);
  await expect(title(renPage)).toHaveText("もっとないしょの旅");
  expect(heard.join("\n")).toContain(conversationId);
  expect(heard.join("\n")).not.toContain("ないしょの旅");
});

test("two friends who blocked each other are both in it, and nobody is told", async ({
  page,
  me,
  request,
  browser,
}) => {
  const [aoi, ren] = (await friendsOf(request, me, "Aoi", "Ren")) as [Account, Account];
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: aoi.userId }, ren);
  await signInAs(page, me);
  await pickForSecretGroup(page, [aoi, ren]);
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}/);
  const conversationId = /\/chat\/([0-9a-f-]{36})/.exec(page.url())![1]!;
  await expect(page.getByTestId("conversation-title")).toHaveText(/^(Aoi、Ren|Ren、Aoi)$/);
  const [aoiPage, renPage] = [await browserOf(browser, aoi), await browserOf(browser, ren)];
  for (const each of [page, aoiPage, renPage]) await openTalk(each, conversationId);
  await say(page, "三人の話");
  await say(aoiPage, "あおいの話");
  await say(renPage, "れんの話");
  for (const each of [page, aoiPage, renPage])
    for (const text of ["三人の話", "あおいの話", "れんの話"])
      await expect(said(each, text)).toBeVisible();
});

test("the devices of a group are listed by person, and a plan from it is not sent into it", async ({
  page,
  me,
  request,
  browser,
}) => {
  const [aoi, ren] = (await friendsOf(request, me, "Aoi", "Ren")) as [Account, Account];
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.SecretTalkService/StartSecretGroup",
    { memberIds: [aoi.userId, ren.userId] },
    me,
  );
  await signInAs(page, me);
  await openTalk(page, conversation.id);
  const theirs = await browserOf(browser, aoi);
  await openTalk(theirs, conversation.id);
  await expect(page.getByText("Aoiの端末が増えたよ")).toBeVisible();
  await page.getByRole("button", { name: "端末", exact: true }).click();
  const of = (name: string) =>
    page.getByTestId("secret-devices-of").filter({ hasText: `${name}の端末` });
  await expect(of("Aoi").getByTestId("secret-device")).toHaveCount(1);
  await expect(of("Ren")).toContainText("まだつながっていないよ");

  // The server would read the link: a plan asks its friends along, and that is all.
  await page.goto(`/plans/new?group=${conversation.id}`);
  await expect(page.getByText("Aoi").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "この予定でさそう！" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "グループにも送る" })).toHaveCount(0);
});
