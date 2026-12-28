import { createCommunity, join } from "./communities";
import { befriend, createAccount, expect, needsOwnOrigin, rpc, signInAs, test } from "./support";

// What can be done together from a group's and a community's page (`@tokuly/core/actions`).

test("a plan started from a group asks its friends, names the others and is offered to the group", async ({
  page,
  me,
  request,
}, testInfo) => {
  await needsOwnOrigin(request);
  const friend = await createAccount(request, "Haruto");
  const other = await createAccount(request, "Mei");
  await befriend(request, me, friend);
  await befriend(request, friend, other);
  // The friend brings someone I do not know.
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [me.userId, other.userId] },
    friend,
  );

  await page.goto(`/chat/${conversation.id}`);
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await expect(page.getByRole("menuitem", { name: "予定をつくる" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("group-menu.png") });
  await page.getByRole("menuitem", { name: "予定をつくる" }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/new\\?group=${conversation.id}`));
  await expect(
    page.getByText(`ともだちじゃない人はさそえないよ：${other.displayName}`),
  ).toBeVisible();
  await expect(page.getByText(friend.displayName).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("from-group.png"), fullPage: true });
  await page.getByLabel("なにする？").fill("たこパ");
  await page.getByRole("switch", { name: "グループにも送る" }).click();
  await page.getByRole("button", { name: "この予定でさそう！" }).click();
  await expect(page).toHaveURL(/\/plans\/[0-9a-f-]{36}$/);

  await page.goto(`/chat/${conversation.id}`);
  await expect(page.getByTestId("link-card").getByText("たこパ")).toBeVisible();
  await expect(page.getByTestId("action-row").getByRole("button").first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("group-chat.png") });
});

test("a member starts a thread, a plan of the community and one with friends from its page", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await createAccount(request, "Haruto");
  await befriend(request, me, friend);
  const community = await createCommunity(request, me);
  await join(request, community, me, friend);
  await signInAs(page, me);

  await page.goto(`/g/${community.handle}`);
  const actions = page.getByTestId("action-tiles");
  await expect(actions.getByRole("button", { name: "スレッド作成" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("community.png"), fullPage: true });
  await actions.getByRole("link", { name: "コミュニティの予定をつくる" }).click();
  // Whose plan it is: the community's, or another choice away, that of the friends in it.
  const circle = page.getByRole("radiogroup", { name: "だれの予定？" });
  await expect(circle.getByRole("radio", { name: community.name })).toBeChecked();
  await expect(page.getByText(friend.displayName)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("of-community.png"), fullPage: true });
  await page.goto(`/g/${community.handle}`);
  await actions.getByRole("link", { name: "予定をつくる", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/new\\?community=${community.handle}`));
  await expect(page.getByText(friend.displayName).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("from-community.png"), fullPage: true });
});
