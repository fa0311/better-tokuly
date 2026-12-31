import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

// A link that is followed closes what lies over the page it opens, as in the app; over words that were
// typed and not sent it asks first (`src/lib/followed-link.ts`).

/** Two groups of `me` with a friend. */
async function twoGroups(request: APIRequestContext, me: Account): Promise<[string, string]> {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const group = async (name: string) => {
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/CreateGroup",
      { name, memberIds: [friend.userId] },
      me,
    );
    return conversation.id;
  };
  return [await group("放課後メンバー"), await group("べつのグループ")];
}

/** A tap on a notification of the device, as the service worker tells the page of it. */
const tapNotification = (page: Page, path: string): Promise<void> =>
  page.evaluate((to) => {
    const { port1 } = new MessageChannel();
    navigator.serviceWorker.dispatchEvent(
      new MessageEvent("message", {
        data: { type: "tokuly:notification-click", id: "", path: to },
        ports: [port1],
      }),
    );
  }, path);

/** The form that starts being together, from a group's page: it belongs to no page. */
async function openForm(page: Page, group: string, kind: "studyRoom" | "party"): Promise<Locator> {
  await page.goto(`/chat/${group}?panel=info`);
  await page.getByTestId(`group-starts-${kind}`).click();
  const form = page.getByTestId("start-together");
  await expect(form).toBeVisible();
  return form;
}

const question = (page: Page) => page.getByRole("dialog", { name: "とちゅうのまま閉じる？" });

test("a notification's link closes the form over the page: the same page, another group's, the settings", async ({
  page,
  request,
  me,
}) => {
  const [group, other] = await twoGroups(request, me);
  for (const path of [`/chat/${group}?panel=info`, `/chat/${other}?panel=info`, "/settings"]) {
    const form = await openForm(page, group, "party");
    await tapNotification(page, path);
    await expect(form).toBeHidden();
    // The group's page, a sheet over its talk on a phone, is what the link asks for: it stays.
    if (path.startsWith("/chat/")) await expect(page.getByTestId("group-rooms")).toBeVisible();
    else await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe(path.split("?")[0]);
  }
  // The page it was over is right under the link's.
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/chat/${group}`));
});

test("over typed words a form of no page is asked about on the link's page, and a no keeps it", async ({
  page,
  request,
  me,
}) => {
  const [group] = await twoGroups(request, me);
  const form = await openForm(page, group, "studyRoom");
  const name = form.getByLabel("部屋のなまえ");
  await name.fill("もくもく");

  await tapNotification(page, "/settings");
  await expect(question(page)).toBeVisible();
  await expect(page).toHaveURL(/\/settings$/);
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(question(page)).toBeHidden();
  await expect(name).toHaveValue("もくもく");

  await tapNotification(page, "/notifications");
  await expect(page).toHaveURL(/\/notifications$/);
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/notifications$/);
});

test("over typed words a page's own dialog is asked about before the page is left", async ({
  page,
  me: _,
}) => {
  await page.goto("/circles");
  await page.getByRole("main").getByRole("button", { name: "つくる" }).first().click();
  const editor = page.getByRole("dialog", { name: "シェア先をつくる" });
  const name = editor.getByRole("textbox").first();
  await name.fill("部活");

  await tapNotification(page, "/settings");
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(name).toHaveValue("部活");
  await expect(page).toHaveURL(/\/circles$/);

  await tapNotification(page, "/settings");
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a link pressed inside a sheet closes it; over words typed in the sheet it asks before it is followed", async ({
  page,
  request,
  me,
}) => {
  // Below the width at which the group's page stands beside its talk.
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: Math.min(width, 1100), height });
  const [group] = await twoGroups(request, me);
  await page.goto(`/chat/${group}?panel=info`);
  const info = page.getByRole("dialog", { name: "トーク情報" });
  await info.getByRole("button", { name: "グループ名を変更" }).click();
  const name = info.getByRole("textbox", { name: "グループ名" });
  await name.fill("放課後の部室");
  const member = info.getByRole("link", { name: "friend" }).first();

  await member.click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(name).toHaveValue("放課後の部室");
  await expect(page).toHaveURL(new RegExp(`/chat/${group}`));

  await member.click();
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(page).toHaveURL(/\/u\//);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/chat/${group}`));
});

test("a form that waits for its answer stays, and closes once it has it", async ({
  page,
  server,
  me: _,
}) => {
  await page.goto("/circles");
  await page.getByRole("main").getByRole("button", { name: "つくる" }).first().click();
  const editor = page.getByRole("dialog", { name: "シェア先をつくる" });
  await editor.getByRole("textbox").first().fill("部活");
  let answer = () => {};
  const held = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await server.route("**/CreateCircle", async (route) => {
    await held;
    await route.continue();
  });
  const asked = page.waitForRequest("**/CreateCircle");
  await editor.getByRole("button", { name: "つくる！" }).click();
  await asked;
  await tapNotification(page, "/circles#link");
  await expect(page).toHaveURL(/#link$/);
  // What a link closes, it closes in the frame after its page.
  await page.evaluate(() => new Promise((done) => setTimeout(done, 100)));
  await expect(editor).toBeVisible();
  await expect(question(page)).toBeHidden();
  answer();
  await expect(editor).toBeHidden();
});

test("a link opened in a deck's column closes what the column has open, and the deck stays", async ({
  page,
  request,
  me,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the deck is for wide screens");
  // Below the width at which a talk has its page beside it, not over it.
  await page.setViewportSize({ width: 1100, height: 800 });
  const [group] = await twoGroups(request, me);
  const layout = {
    enabled: true,
    columns: [
      {
        id: "chat",
        kind: "chat-conversation",
        params: { conversationId: group },
        title: "",
        width: 400,
      },
    ],
  };
  await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
    `tokuly.deck.${me.userId}`,
    JSON.stringify(layout),
  ] as const);
  await page.goto("/deck");
  const column = page.locator('[data-deck-column="chat"]');
  await column.getByRole("button", { name: "トーク情報" }).click();
  const info = page.getByRole("dialog", { name: "トーク情報" });
  await info.getByRole("link", { name: "friend" }).first().click();
  await expect(info).toBeHidden();
  await expect(column.getByRole("heading", { name: "friend" }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/deck$/);
});

test("a dialog of the live studio asks over choices not taken over, whoever closes it", async ({
  page,
  request,
  me,
}) => {
  await rpc(
    request,
    "tokuly.video.v1.ChannelService/CreateChannel",
    { handle: `ch_${me.handle}`.slice(0, 24), name: "放課後チャンネル" },
    me,
  );
  await page.goto("/studio/live/new");
  await page.getByRole("button", { name: "設定", exact: true }).click();
  const settings = page.getByRole("dialog").filter({ has: page.getByTestId("stage-settings") });
  // Chosen, not typed.
  const adults = settings.getByRole("switch").first();
  await adults.click();
  await expect(adults).toBeChecked();

  await tapNotification(page, "/studio/live/new#link");
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(question(page)).toBeHidden();
  await expect(adults).toBeChecked();
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(adults).toBeChecked();

  await tapNotification(page, "/studio/live/new#again");
  await question(page).getByRole("button", { name: "消して閉じる" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
