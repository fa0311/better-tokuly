import type { APIRequestContext, Page } from "@playwright/test";
import { pushes, realtimeLine } from "./races";
import { type Account, expect as baseExpect, createAccount, rpc, signInAs, test } from "./support";

// What the managers of an anonymous group have: posting as the group, its settings, silencing a
// member. And what a member sees of it: neither who posted, nor who silenced them.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 60_000 });

const SERVICE = "tokuly.chat.v1.ConversationService";

/** A group of `owner`'s that `member` has joined. */
async function groupOf(request: APIRequestContext, owner: Account, member: Account) {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${SERVICE}/CreateGroup`,
    { name: "そうだん室", anonymous: true },
    owner,
  );
  const conversationId = conversation.id;
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
    { conversationId },
    owner,
  );
  const joined = await rpc<{
    conversation: { viewer: { personaId: string } };
    personas: { id: string; name: string }[];
  }>(request, "tokuly.chat.v1.GroupInviteService/JoinGroupByInvite", { code: invite.code }, member);
  const { personaId } = joined.conversation.viewer;
  const persona = joined.personas.find(({ id }) => id === personaId)?.name ?? "";
  return { conversationId, code: invite.code, persona };
}

const says = (request: APIRequestContext, conversationId: string, as: Account, text: string) =>
  rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId, clientId: crypto.randomUUID(), text },
    as,
  );

const renamed = (request: APIRequestContext, conversationId: string, as: Account, name: string) =>
  rpc(request, `${SERVICE}/UpdatePersona`, { conversationId, name }, as);

/**
 * Goes through the open conversation from its first message to its last, and says by whose name each
 * of `texts` is signed. Only the rows in view are on the page.
 */
async function signatures(page: Page, texts: RegExp): Promise<Map<string, string>> {
  const list = page.getByTestId("message-list");
  const signed = new Map<string, string>();
  /**
   * Scrolls with the wheel, as a reader does (a list still opening is moved by nothing else), waits until
   * the rows of the new place cover the view, and says whether it is the last place.
   */
  const step = async (by: number) => {
    const from = await list.evaluate((element) => element.scrollTop);
    await list.hover();
    await page.mouse.wheel(0, by);
    let atEnd = false;
    await expect(async () => {
      const seen = await list.evaluate((element) => {
        const view = element.getBoundingClientRect();
        const rows = [...element.querySelectorAll('[data-testid="message"]')].map((row) =>
          row.getBoundingClientRect(),
        );
        return {
          above: Math.min(...rows.map((row) => row.top)) - view.top,
          below: view.bottom - Math.max(...rows.map((row) => row.bottom)),
          top: element.scrollTop,
          atStart: element.scrollTop <= 1,
          atEnd: element.scrollHeight - element.scrollTop - element.clientHeight <= 1,
        };
      });
      expect(seen.top !== from || (by < 0 ? seen.atStart : seen.atEnd)).toBe(true);
      // At its two ends the list may have room that is no row's.
      expect(seen.atStart || seen.above <= 0).toBe(true);
      expect(seen.atEnd || seen.below <= 0).toBe(true);
      // The last row there is may be waiting for the page after it.
      atEnd = seen.atEnd && (await list.getAttribute("data-at-end")) === "true";
    }).toPass({ intervals: [50] });
    return atEnd;
  };
  const first = list.getByText("話 1", { exact: true });
  await expect(async () => {
    await step(-100_000);
    await expect(first).toBeVisible({ timeout: 300 });
  }).toPass();
  for (let end = false; ; ) {
    // Found and read in one go: a row that leaves the page in between has lost its lines.
    const rows = await list.evaluate((element) =>
      [...element.querySelectorAll<HTMLElement>('[data-testid="message"]')].map(
        // biome-ignore lint/performance/useDomNodeTextContent: the lines as they are drawn.
        (row) => row.innerText,
      ),
    );
    for (const row of rows) {
      const text = texts.exec(row)?.[0];
      // The persona's emoji comes first, then its name.
      const name = row.split("\n").find((line) => /\p{L}/u.test(line));
      if (text) signed.set(text, name ?? "");
    }
    if (end) break;
    end = await step(300);
  }
  return signed;
}

const openInfo = (page: Page) =>
  page.getByRole("button", { name: "そうだん室のトーク情報" }).click();

async function say(page: Page, text: string) {
  await page.getByLabel("メッセージを入力").fill(text);
  await page.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("message-list")).toContainText(text);
}

test("the owner posts as the group, and silences a member who is told only that", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const member = await createAccount(request, "Mio");
  const { conversationId, persona } = await groupOf(request, me, member);
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const theirs = await context.newPage();
  await signInAs(theirs, member);
  await theirs.goto(`/chat/${conversationId}`);

  await page.goto(`/chat/${conversationId}`);
  await page.getByTestId("post-as").click();
  await page.getByText("そうだん室として送る").click();
  await say(page, "あしたは休みだよ");
  await expect(page.getByTestId("posted-as-group")).toBeVisible();
  const heard = theirs.getByTestId("message").filter({ hasText: "あしたは休みだよ" });
  await expect(heard).toContainText("そうだん室");
  await expect(heard.getByRole("link")).toHaveCount(0);

  await openInfo(page);
  await page.getByRole("button", { name: new RegExp(`${persona}`) }).click();
  await page.getByText("メッセージを止める", { exact: true }).click();
  await page.getByText("1時間", { exact: true }).click();
  await expect(page.getByTestId("member-row").filter({ hasText: persona })).toContainText("停止中");
  await expect(
    theirs.getByText(/止められているから、.*まではメッセージを送れないよ/),
  ).toBeVisible();

  await page.getByRole("button", { name: new RegExp(`${persona}`) }).click();
  await page.getByText("また送れるようにする", { exact: true }).click();
  await say(theirs, "ただいま");
  await context.close();
});

test("slow mode holds a member's next message in the field", async ({ page, request, me }) => {
  const owner = await createAccount(request, "Aoi");
  const { conversationId } = await groupOf(request, owner, me);
  await rpc(request, `${SERVICE}/UpdateGroup`, { conversationId, slowModeSeconds: 10 }, owner);
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("slow-mode")).toContainText("10秒");
  await say(page, "ひとつめ");
  await expect(page.getByTestId("slow-mode-wait")).toHaveAccessibleName(/^あと0:\d\dで送れるよ$/);
  await page.getByLabel("メッセージを入力").fill("ふたつめ");
  await page.getByLabel("メッセージを入力").press("Enter");
  await expect(page.getByTestId("message-list")).not.toContainText("ふたつめ");
  await page.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("message-list")).toContainText("ふたつめ");
});

test("the group's settings and one's own persona are changed from its info", async ({
  page,
  request,
  me,
}) => {
  const member = await createAccount(request, "Mio");
  const { conversationId, persona } = await groupOf(request, me, member);
  await page.goto(`/chat/${conversationId}`);
  await openInfo(page);
  const only = page.getByRole("switch", { name: /送れるのはオーナーと管理者だけ/ });
  await only.click();
  await expect(only).toBeChecked();
  const hide = page.getByRole("switch", { name: /メンバーの一覧をかくす/ });
  await hide.click();
  await expect(hide).toBeChecked();

  await page.getByTestId("shown-as").click();
  const dialog = page.getByRole("dialog", { name: "ここでの名前を変える" });
  await dialog.getByLabel("名前", { exact: true }).fill(persona);
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(dialog).toContainText("もう使われてるよ");
  await dialog.getByLabel("名前", { exact: true }).fill("ねむいクマ");
  await dialog.getByRole("radio", { name: "色 12" }).click();
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(page.getByTestId("shown-as")).toContainText("ねむいクマ");
});

test("a new name is on what was said before, where the group is open", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "Aoi");
  const { conversationId } = await groupOf(request, owner, me);
  await renamed(request, conversationId, owner, "はじめのペンギン");
  await says(request, conversationId, owner, "さいしょの話");
  await page.goto(`/chat/${conversationId}`);
  const list = page.getByTestId("message-list");
  await expect(list).toContainText("さいしょの話");
  await expect(list).toContainText("はじめのペンギン");
  await renamed(request, conversationId, owner, "ねむいクマ");
  await expect(list).toContainText("ねむいクマ");
  await expect(list).not.toContainText("はじめのペンギン");
  await expect(list).toContainText("さいしょの話");
});

test("a name changed while the reader was away is on every row once they are back", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "Aoi");
  const { conversationId } = await groupOf(request, owner, me);
  await renamed(request, conversationId, owner, "はじめのペンギン");
  // Longer than a page of the timeline, with the reader's own in between: each of the owner's has
  // its name over it.
  const TOLD = 30;
  for (let n = 1; n <= TOLD; n++) {
    await says(request, conversationId, owner, `話 ${n}`);
    await says(request, conversationId, me, `へえ ${n}`);
  }
  const line = await realtimeLine(page);
  await page.goto(`/chat/${conversationId}`);
  const list = page.getByTestId("message-list");
  await expect(list).toContainText(`へえ ${TOLD}`);
  const before = await signatures(page, /話 \d+/);
  expect(before.size).toBe(TOLD);
  expect(new Set(before.values())).toEqual(new Set(["はじめのペンギン"]));

  await line.drop();
  await renamed(request, conversationId, owner, "ねむいクマ");
  line.reconnect();
  await expect(list).toContainText("ねむいクマ");
  const after = await signatures(page, /話 \d+/);
  expect(after.size).toBe(TOLD);
  expect(new Set(after.values())).toEqual(new Set(["ねむいクマ"]));
});

test("who may not post in a group votes in its poll all the same", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "Aoi");
  const { conversationId } = await groupOf(request, owner, me);
  await rpc(request, `${SERVICE}/UpdateGroup`, { conversationId, onlyManagersPost: true }, owner);
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId,
      clientId: crypto.randomUUID(),
      text: "次はいつ？",
      poll: { choices: ["土曜", "日曜"], durationSeconds: "3600" },
    },
    owner,
  );
  await page.goto(`/chat/${conversationId}`);
  const poll = page.getByTestId("poll");
  await poll.getByRole("button", { name: "日曜" }).click();
  await expect(poll.getByTestId("poll-share")).toHaveText(["0%（0票）", "100%（1票）"]);
  await expect(poll.getByRole("button", { name: "締め切る" })).toHaveCount(0);
});

test("who may not know a persona is sent nothing of its new name", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const member = await createAccount(request, "Mio");
  const late = await createAccount(request, "Riku");
  const { conversationId, code } = await groupOf(request, me, member);
  await rpc(request, `${SERVICE}/UpdateGroup`, { conversationId, membersHidden: true }, me);
  await says(request, conversationId, member, "ひみつの話");
  await rpc(request, "tokuly.chat.v1.GroupInviteService/JoinGroupByInvite", { code }, late);

  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    viewport: testInfo.project.use.viewport,
  });
  const theirs = await context.newPage();
  await signInAs(theirs, late);
  const heardByLate = await pushes(theirs, "ねむいクマ");
  const heardByOwner = await pushes(page, "ねむいクマ");
  await theirs.goto(`/chat/${conversationId}`);
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("message-list")).toContainText("ひみつの話");

  await renamed(request, conversationId, member, "ねむいクマ");
  await expect(page.getByTestId("message-list")).toContainText("ねむいクマ");
  expect(heardByOwner()).toBeGreaterThan(0);
  // What is said after it arrives, so the new name would have been there by now.
  await says(request, conversationId, me, "こんにちは");
  await expect(theirs.getByTestId("message-list")).toContainText("こんにちは");
  expect(heardByLate()).toBe(0);

  // Once the member says something the late one knows them, by the name they have now.
  await says(request, conversationId, member, "やあ");
  await expect(theirs.getByTestId("message-list")).toContainText("ねむいクマ");
  await context.close();
});
