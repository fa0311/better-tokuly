import type { APIRequestContext, Browser, Page } from "@playwright/test";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  rpc,
  signInAs,
  test,
} from "./support";

// Secret talks between two real browsers, each with its own keys. They are off by default: the
// server under test needs TOKULY_CHAT_E2EE_ENABLED=true, else these tests are skipped.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

test.beforeEach(async ({ request, me }) => {
  const { capabilities } = await rpc<{ capabilities: { secretTalkEnabled?: boolean } }>(
    request,
    `${CONVERSATIONS}/GetCapabilities`,
    {},
    me,
  );
  test.skip(!capabilities.secretTalkEnabled, "secret talks are switched off on this server");
});

/** A secret talk both accepted, between `me` and a new friend. */
async function secretTalk(request: APIRequestContext, me: Account) {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.SecretTalkService/StartSecretTalk",
    { userId: friend.userId },
    me,
  );
  await rpc(
    request,
    `${CONVERSATIONS}/RespondToRequest`,
    { conversationId: conversation.id, accept: true },
    friend,
  );
  return { friend, conversationId: conversation.id };
}

const DAY_MS = 24 * 3600 * 1000;

/** Another browser of `account`, with a storage of its own, at the size of the running project; `at` starts a clock the test moves. */
async function browserOf(browser: Browser, account: Account, at?: number): Promise<Page> {
  const { baseURL, viewport, hasTouch } = test.info().project.use;
  const context = await browser.newContext({
    baseURL,
    viewport,
    hasTouch,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
  });
  const page = await context.newPage();
  if (at !== undefined) await page.clock.install({ time: at });
  await signInAs(page, account);
  return page;
}

async function openTalk(page: Page, conversationId: string) {
  await page.goto(`/chat/${conversationId}`);
  // This browser is in the group. The banner's words are the same before its keys start to load.
  const banner = page.getByTestId("secret-banner");
  await expect(banner).toHaveAttribute("data-status", "ready");
  await expect(banner).toContainText("つながる前のメッセージは読めないよ");
}

async function openActions(page: Page, text: string) {
  await page.getByTestId("message").getByText(text).first().click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
}

async function say(page: Page, text: string) {
  const composer = page.getByTestId("composer").getByRole("textbox");
  await expect(composer).toBeEnabled();
  await composer.fill(text);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByTestId("message-list").getByText(text, { exact: true })).toBeVisible();
}

/** Everything the browser keeps of its secret talks, as text. */
const keptBy = (page: Page): Promise<string> =>
  page.evaluate(async () => {
    const open = (name: string) =>
      new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    let all = "";
    for (const { name } of await indexedDB.databases()) {
      if (!name?.startsWith("tokuly-secret-")) continue;
      const db = await open(name);
      const request = db.transaction("kv").objectStore("kv").getAll();
      await new Promise((resolve) => {
        request.onsuccess = resolve;
      });
      all += JSON.stringify(request.result);
      db.close();
    }
    return all;
  });

test("an unsent message leaves the other browser, also when it was away meanwhile", async ({
  page,
  me,
  request,
  browser,
}) => {
  const { friend, conversationId } = await secretTalk(request, me);
  await signInAs(page, me);
  const theirs = await browserOf(browser, friend);
  await openTalk(theirs, conversationId);
  await openTalk(page, conversationId);
  await say(page, "まちがえた秘密");
  await expect(theirs.getByText("まちがえた秘密")).toBeVisible();
  expect(await keptBy(theirs)).toContain("まちがえた秘密");

  // They close the talk; it is unsent; they come back.
  await theirs.goto("about:blank");
  const { messages } = await rpc<{ messages: { id: string; encrypted?: object }[] }>(
    request,
    "tokuly.chat.v1.MessageService/ListMessages",
    { conversationId },
    me,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/DeleteMessage",
    { messageId: messages.findLast((message) => message.encrypted)?.id },
    me,
  );
  await openTalk(theirs, conversationId);
  await expect(theirs.getByText("まちがえた秘密")).toHaveCount(0);
  await expect.poll(() => keptBy(theirs)).not.toContain("まちがえた秘密");

  // On another page, without the talk opened in this tab, it goes as it is unsent.
  await say(page, "もうひとつの秘密");
  await expect(theirs.getByText("もうひとつの秘密")).toBeVisible();
  await theirs.goto("/chat");
  await expect(theirs.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await openActions(page, "もうひとつの秘密");
  await page.getByRole("menuitem", { name: "送信取消" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "送信取消" }).click();
  await expect.poll(() => keptBy(theirs)).not.toContain("もうひとつの秘密");
  await theirs.context().close();
});

test("a device that joins a talk is said and listed, and its owner signs it out", async ({
  page,
  me,
  request,
  browser,
}) => {
  const { friend, conversationId } = await secretTalk(request, me);
  await signInAs(page, me);
  const theirs = await browserOf(browser, friend);
  await openTalk(theirs, conversationId);
  await openTalk(page, conversationId);
  await say(page, "ふたりだけ");
  await expect(theirs.getByText("ふたりだけ")).toBeVisible();

  // Somebody else signs in as the friend and opens the talk, while the friend looks at the list.
  await theirs.getByRole("button", { name: "端末", exact: true }).click();
  await expect(theirs.getByRole("dialog").getByTestId("secret-device")).toHaveCount(2);
  const stranger = await browserOf(browser, friend);
  await openTalk(stranger, conversationId);
  await expect(page.getByText("Aoiの端末が増えたよ")).toBeVisible();
  await expect(theirs.getByText("あなたの端末が増えたよ")).toBeVisible();

  // The other side sees that there are two, not what they are.
  await page.getByRole("button", { name: "端末", exact: true }).click();
  const seen = page.getByRole("dialog");
  await expect(seen.getByTestId("secret-device")).toHaveCount(3);
  await expect(seen.getByRole("button", { name: "ログアウト" })).toHaveCount(0);

  await theirs.getByRole("dialog").getByRole("button", { name: "ログアウト" }).click();
  await theirs.getByRole("button", { name: "ログアウトさせる" }).click();
  await expect(theirs.getByRole("dialog").getByTestId("secret-device")).toHaveCount(2);
  await expect(seen.getByTestId("secret-device")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.getByText("Aoiの端末が外れたよ")).toBeVisible();

  // The line stays after a reload.
  await openTalk(page, conversationId);
  await expect(page.getByText("Aoiの端末が増えたよ")).toBeVisible();
  await theirs.context().close();
  await stranger.context().close();
});

test("weeks of new keys pass unseen, and a device that was away reads everything", async ({
  page,
  me,
  request,
  browser,
}) => {
  test.setTimeout(300_000);
  const { friend, conversationId } = await secretTalk(request, me);
  const start = Date.now();
  await page.clock.install({ time: start });
  await signInAs(page, me);
  // Two devices each; the friend's second one is the one that will be away.
  const mine = await browserOf(browser, me, start);
  const theirs = await browserOf(browser, friend, start);
  const away = await browserOf(browser, friend, start);
  const there = [page, mine, theirs];
  await openTalk(page, conversationId);
  for (const other of [mine, theirs, away]) await openTalk(other, conversationId);
  await say(page, "はじまり");
  for (const other of [mine, theirs, away])
    await expect(other.getByText("はじまり", { exact: true })).toBeVisible();
  await away.goto("about:blank");

  const epoch = async () =>
    Number(
      (
        await rpc<{ epoch: string }>(
          request,
          "tokuly.chat.v1.SecretTalkService/GetGroup",
          { conversationId },
          me,
        )
      ).epoch,
    );
  let before = await epoch();
  const said: string[] = [];
  // Past a month, so the KeyPackages are replaced on the way too.
  for (let week = 1; week <= 5; week++) {
    for (const [i, device] of there.entries()) {
      await device.clock.setSystemTime(start + week * 8 * DAY_MS);
      await openTalk(device, conversationId);
      said.push(`${week}週目の${i + 1}`);
      await say(device, said.at(-1) as string);
      for (const other of there)
        await expect(other.getByText(said.at(-1) as string, { exact: true })).toBeVisible();
    }
    // Each of the three gave its leaf new keys, though the fourth is away.
    await expect.poll(epoch).toBe(before + 3);
    before = await epoch();
  }

  await away.clock.setSystemTime(start + 41 * DAY_MS);
  await openTalk(away, conversationId);
  for (const text of ["はじまり", ...said])
    await expect(away.getByText(text, { exact: true })).toBeVisible();
  await say(away, "ただいま");
  for (const device of there)
    await expect(device.getByText("ただいま", { exact: true })).toBeVisible();
  // Nobody saw any of it: no device came or went after all four were in.
  await expect(away.getByText(/端末が(増えた|外れた)よ/)).toHaveCount(0);
  for (const device of [mine, theirs, away]) await device.context().close();
});
