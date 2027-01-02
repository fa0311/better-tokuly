import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { build, type Rolldown } from "vite";
import { holdAnswers } from "./answers";
import { keepAsIs } from "./media";
import { expectViewerReadOverWhite } from "./readable";
import { browserOf, openTalk, requireSecretTalks, say } from "./secret";
import { standIn } from "./server";
import {
  type Account,
  adminAccount,
  answerSignOut,
  atRest,
  expect as baseExpect,
  befriend,
  createAccount,
  laidOut,
  needs,
  PASSWORD,
  rpc,
  signInAs,
  test,
  withDevices,
} from "./support";

// Secret talks between two real browsers, each with its own keys. They are off by default: the
// server under test needs TOKULY_CHAT_E2EE_ENABLED=true, as CI's and `dev.sh`'s have.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

// Voice messages: Chrome's fake microphone (a tone) stands in for a real one.
test.use(withDevices({ permissions: ["geolocation", "notifications", "microphone"] }));

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

test.beforeEach(({ request, me }) => requireSecretTalks(request, me));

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

async function openActions(page: Page, text: string) {
  const message = page.getByTestId("message").filter({ hasText: text }).first();
  // One still on its way has no such menu, and is drawn anew once it arrived.
  await expect(message).not.toHaveAttribute("data-pending");
  await message.getByText(text).first().click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
}

/** Everything the browser keeps of its secret talks, as text. */
const keptBy = (page: Page): Promise<string> =>
  page.evaluate(async () => {
    const open = (name: string) =>
      new Promise<IDBDatabase | undefined>((resolve, reject) => {
        const request = indexedDB.open(name);
        let gone = false;
        // Deleted since it was named: looking does not make it again.
        request.onupgradeneeded = () => {
          gone = true;
          request.transaction?.abort();
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => (gone ? resolve(undefined) : reject(request.error));
      });
    let all = "";
    for (const { name } of await indexedDB.databases()) {
      if (!name?.startsWith("tokuly-secret-")) continue;
      const db = await open(name);
      if (!db) continue;
      const request = db.transaction("kv").objectStore("kv").getAll();
      await new Promise((resolve) => {
        request.onsuccess = resolve;
      });
      all += JSON.stringify(request.result);
      db.close();
    }
    return all;
  });

test("the menu of an ordinary talk opens the secret one there is, friends or not", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const direct = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/OpenDirect`,
    { userId: friend.userId },
    me,
  );
  await signInAs(page, me);
  await page.goto(`/chat/${direct.conversation.id}`);
  const offered = async (name: string) => {
    await page.getByRole("button", { name: "トークのメニュー" }).click();
    await expect(page.getByRole("menuitem", { name: /シークレットトーク/ })).toHaveText(name);
  };
  await offered("シークレットトークをはじめる");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem")).toHaveCount(0);

  // The friend starts it: the open page has it at once.
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.SecretTalkService/StartSecretTalk",
    { userId: me.userId },
    friend,
  );
  await expect(async () => {
    await page.keyboard.press("Escape");
    await offered("シークレットトークを開く");
  }).toPass();
  await page.keyboard.press("Escape");

  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: friend.userId }, me);
  await page.reload();
  await offered("シークレットトークを開く");
  await page.getByRole("menuitem", { name: "シークレットトークを開く" }).click();
  await expect(page).toHaveURL(new RegExp(`/chat/${conversation.id}`));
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

test("drafts an older version wrote down are told apart: only the ordinary talk's is stored again", async ({
  page,
  me,
  request,
}) => {
  const { friend, conversationId: secret } = await secretTalk(request, me);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/OpenDirect`,
    { userId: friend.userId },
    me,
  );
  await page.goto("/chat");
  await page.evaluate(
    ([user, secret, ordinary]) => {
      localStorage.setItem(`tokuly.chat.draft.${user}.${secret}`, "ひみつのとちゅう");
      localStorage.setItem(`tokuly.chat.draft.${user}.${ordinary}`, "ふつうのとちゅう");
    },
    [me.userId, secret, conversation.id],
  );
  // This browser never opened a secret talk of the account: only the server knows which one is.
  await page.reload();
  const stored = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
  await expect.poll(stored).not.toContain("tokuly.chat.draft.");
  await expect.poll(stored).toContain("ふつうのとちゅう");
  expect(await stored()).not.toContain("ひみつのとちゅう");
  await page.goto(`/chat/${conversation.id}`);
  await expect(page.getByTestId("composer").getByRole("textbox")).toHaveValue("ふつうのとちゅう");
});

test("new words for one's own message are written nowhere, and go with the page", async ({
  page,
  me,
  request,
}) => {
  const { conversationId } = await secretTalk(request, me);
  await openTalk(page, conversationId);
  await say(page, "さいしょのひとこと");
  const field = page.getByTestId("composer").getByRole("textbox");
  const edit = async () => {
    await openActions(page, "さいしょのひとこと");
    await page.getByRole("menuitem", { name: "編集" }).click();
    await expect(page.getByTestId("editing-bar")).toBeVisible();
  };
  await edit();
  await field.fill("ひみつのとちゅう");
  // Kept while the page lives, without a question. A phone shows the main navigation beside no talk.
  await page
    .getByRole("navigation", { name: "main" })
    .getByRole("link", { name: /^ノート/ })
    .or(page.getByRole("link", { name: "もどる" }))
    .filter({ visible: true })
    .first()
    .click();
  await expect(page.getByTestId("editing-bar")).toBeHidden();
  await page.goBack();
  await edit();
  await expect(field).toHaveValue("ひみつのとちゅう");
  expect(
    await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }])),
  ).not.toContain("ひみつのとちゅう");
  expect(await keptBy(page)).not.toContain("ひみつのとちゅう");

  await page.reload();
  await edit();
  await expect(field).toHaveValue("さいしょのひとこと");
});

test("what is typed while a message is being changed stays in the field, and is written nowhere", async ({
  page,
  server,
  me,
  request,
}) => {
  const { conversationId } = await secretTalk(request, me);
  await openTalk(page, conversationId);
  await say(page, "さいしょのひとこと");
  await openActions(page, "さいしょのひとこと");
  await page.getByRole("menuitem", { name: "編集" }).click();
  const field = page.getByTestId("composer").getByRole("textbox");
  await field.fill("ひみつのとちゅう");
  const answers = await holdAnswers(server, "tokuly.chat.v1.SecretTalkService/SendEncrypted");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await expect.poll(answers.held).toBe(1);
  await field.press("End");
  await field.pressSequentially("、それと");
  await answers.release();
  await expect(page.getByTestId("editing-bar")).toBeVisible();
  await expect(field).toHaveValue("ひみつのとちゅう、それと");
  const stored = await page.evaluate(() =>
    JSON.stringify([{ ...localStorage }, { ...sessionStorage }]),
  );
  expect(stored).not.toContain("ひみつのとちゅう");
});

test("a message shows once it is decrypted, and says that it is there when that takes long", async ({
  page,
  browser,
  request,
  me,
}) => {
  const { friend, conversationId } = await secretTalk(request, me);
  await openTalk(page, conversationId);
  const theirs = await browserOf(browser, friend);
  const theirServer = await standIn(theirs);
  await openTalk(theirs, conversationId);
  await say(page, "ひとつめ");
  await expect(theirs.getByText("ひとつめ")).toBeVisible();

  // Everything the list showed from here on, however short.
  await theirs.getByTestId("message-list").evaluate((list) => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    new MutationObserver(() => {
      seen.add(list.textContent ?? "");
    }).observe(list, { childList: true, subtree: true, characterData: true });
  });
  const seen = () =>
    theirs.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen].join("\n"));
  const reading = async (ms: number) => {
    await theirServer.route("**/tokuly.chat.v1.MessageService/ListMessages", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      await route.continue();
    });
  };
  await reading(500);
  await say(page, "ふたつめ");
  await expect(theirs.getByText("ふたつめ")).toBeVisible();
  expect(await seen()).not.toContain("復号中");

  await theirs.unrouteAll({ behavior: "wait" });
  await reading(4000);
  await say(page, "みっつめ");
  await expect(theirs.getByText("復号中")).toBeVisible();
  await expect(theirs.getByText("みっつめ")).toBeVisible();
  await expect(theirs.getByText("復号中")).toHaveCount(0);
  await theirs.unrouteAll({ behavior: "wait" });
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
  await theirs.getByRole("button", { name: "デバイス", exact: true }).click();
  await expect(theirs.getByRole("dialog").getByTestId("secret-device")).toHaveCount(2);
  const stranger = await browserOf(browser, friend);
  await openTalk(stranger, conversationId);
  await expect(page.getByText("Aoiのデバイスが増えたよ")).toBeVisible();
  await expect(theirs.getByText("あなたのデバイスが増えたよ")).toBeVisible();

  // The other side sees that there are two, not what they are.
  await page.getByRole("button", { name: "デバイス", exact: true }).click();
  const seen = page.getByRole("dialog");
  await expect(seen.getByTestId("secret-device")).toHaveCount(3);
  await expect(seen.getByRole("button", { name: "ログアウト" })).toHaveCount(0);

  await theirs.getByRole("dialog").getByRole("button", { name: "ログアウト" }).click();
  await theirs.getByRole("button", { name: "ログアウトさせる" }).click();
  await expect(theirs.getByRole("dialog").getByTestId("secret-device")).toHaveCount(2);
  await expect(seen.getByTestId("secret-device")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.getByText("Aoiのデバイスが外れたよ")).toBeVisible();

  // The line stays after a reload.
  await openTalk(page, conversationId);
  await expect(page.getByText("Aoiのデバイスが増えたよ")).toBeVisible();
  await theirs.context().close();
  await stranger.context().close();
});

/**
 * The secret-talk calls the server refuses this page from now on. A 409 is none: both sides changed the
 * group at the same moment, and the second is told to take the first's change before its own.
 */
function refusedCalls(page: Page): string[] {
  const refused: string[] = [];
  page.on("response", (response) => {
    const status = response.status();
    if (status >= 400 && status !== 409 && response.url().includes(".SecretTalkService/"))
      refused.push(`${status} ${new URL(response.url()).pathname}`);
  });
  return refused;
}

test("signing out leaves nothing of a talk here, and the next sign-in is a new device from its first call", async ({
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
  await say(page, "ここだけの話");
  await expect(theirs.getByText("ここだけの話")).toBeVisible();
  expect(await keptBy(page)).toContain("ここだけの話");

  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);
  // Read by the page that is there next, however soon it is opened.
  await page.goto("/login");
  expect(await keptBy(page)).toBe("");
  // The page asks for the session that is gone; that answer, coming later, would end the next one.
  await page.waitForLoadState("networkidle");

  const refused = refusedCalls(page);
  await signInAs(page, me);
  await openTalk(page, conversationId);
  await say(theirs, "おかえり");
  await expect(page.getByText("おかえり")).toBeVisible();
  await say(page, "ただいま");
  await expect(theirs.getByText("ただいま")).toBeVisible();
  expect(refused).toEqual([]);
  await theirs.context().close();
});

test("a deletion that a sign-out did not finish is finished by the next page, and another account's talks stay", async ({
  page,
  me,
  request,
  browser,
}) => {
  const { friend, conversationId } = await secretTalk(request, me);
  const second = await createAccount(request, "ura");
  const { friend: other, conversationId: secondTalk } = await secretTalk(request, second);
  const theirs = await browserOf(browser, friend);
  const others = await browserOf(browser, other);
  await openTalk(theirs, conversationId);
  await openTalk(others, secondTalk);
  await openTalk(page, conversationId);
  await say(page, "ひとりめの話");
  // Gone out, and so kept, before its page is left.
  await expect(theirs.getByText("ひとりめの話")).toBeVisible();
  await expect.poll(() => keptBy(page)).toContain("ひとりめの話");

  // A second account beside the first, with a secret talk of its own.
  await page.goto("/login?add=true", { waitUntil: "networkidle" });
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");
  await openTalk(page, secondTalk);
  await say(page, "ふたりめの話");
  await expect(others.getByText("ふたりめの話")).toBeVisible();
  await expect.poll(() => keptBy(page)).toContain("ふたりめの話");
  expect(await keptBy(page)).toContain("ひとりめの話");

  // It signs out of a browser whose storage does not answer.
  await page.goto("/settings");
  await page.evaluate(() => {
    IDBFactory.prototype.deleteDatabase = () => ({}) as IDBOpenDBRequest;
  });
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);
  expect(await keptBy(page)).toContain("ふたりめの話");

  await page.goto("/login");
  await expect.poll(() => keptBy(page)).not.toContain("ふたりめの話");
  expect(await keptBy(page)).toContain("ひとりめの話");

  // The first goes on where it was, on the same device.
  const refused = refusedCalls(page);
  await page
    .getByRole("region", { name: "このデバイスのアカウントで続ける" })
    .getByRole("button", { name: new RegExp(me.handle) })
    .click();
  await page.waitForURL("**/map");
  await openTalk(page, conversationId);
  await expect(page.getByText("ひとりめの話")).toBeVisible();
  await say(theirs, "まだいる？");
  await expect(page.getByText("まだいる？")).toBeVisible();
  expect(refused).toEqual([]);
  await theirs.context().close();
  await others.context().close();
});

test("two who both came back on new devices are told what they wait for, and talk on once the old ones are signed out", async ({
  me,
  request,
  browser,
}) => {
  const { friend, conversationId } = await secretTalk(request, me);
  // Two browsers whose storage is cleared: gone, and still signed in.
  const old = [await browserOf(browser, me), await browserOf(browser, friend)];
  for (const page of old) await openTalk(page, conversationId);
  for (const page of old) await page.context().close();
  const pages = [await browserOf(browser, me), await browserOf(browser, friend)] as const;
  for (const page of pages) {
    await page.goto(`/chat/${conversationId}`);
    const banner = page.getByTestId("secret-banner");
    await expect(banner).toHaveAttribute("data-status", "waiting");
    await expect(banner).toContainText("「ログイン中のデバイス」からログアウトさせてね");
  }

  for (const account of [me, friend]) {
    const { sessions } = await rpc<{
      sessions: { id: string; current?: boolean; createdAt: string }[];
    }>(request, "tokuly.identity.v1.AccountService/ListSessions", {}, account);
    const browsers = sessions
      .filter((session) => !session.current)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    // All but the one that waits, which came last.
    for (const { id } of browsers.slice(0, -1))
      await rpc(
        request,
        "tokuly.identity.v1.AccountService/RevokeSession",
        { sessionId: id },
        account,
      );
  }
  // Nobody reloads.
  for (const page of pages)
    await expect(page.getByTestId("secret-banner")).toHaveAttribute("data-status", "ready");
  await say(pages[0], "またはなせるね");
  await expect(pages[1].getByText("またはなせるね")).toBeVisible();
  for (const page of pages) await page.context().close();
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
  await expect(away.getByText(/デバイスが(増えた|外れた)よ/)).toHaveCount(0);
  for (const device of [mine, theirs, away]) await device.context().close();
});

const PLACE = "35.0116N,135.7681E";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url));

/** A photo whose file says where it was taken (a JPEG comment, as some cameras write). */
function photo(): { name: string; mimeType: string; buffer: Buffer } {
  const jpeg = fixture("remote-photo.jpg");
  const comment = Buffer.from([0xff, 0xfe, 0, PLACE.length + 2]);
  return {
    name: "IMG_kyoto.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.concat([jpeg.subarray(0, 2), comment, Buffer.from(PLACE), jpeg.subarray(2)]),
  };
}

const clip = () => ({
  name: "clip.mp4",
  mimeType: "video/mp4",
  buffer: fixture("remote-clip.mp4"),
});
declare global {
  interface Window {
    /** What stands at each `blob:` address of the page, which its policy lets nobody fetch. */
    blobsShown?: Map<string, Blob>;
  }
}
function noteBlobs(): void {
  const shown = new Map<string, Blob>();
  window.blobsShown = shown;
  const create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob: Blob) => {
    const address = create(blob);
    shown.set(address, blob);
    return address;
  };
}

const PLAN = "the plan for the surprise party";
const plan = () => ({ name: "plan.txt", mimeType: "text/plain", buffer: Buffer.from(PLAN) });

/** What the server stores of the talk's files, asked for as `account`. */
async function storedFiles(
  request: APIRequestContext,
  account: Account,
  conversationId: string,
): Promise<Buffer[]> {
  const { messages = [] } = await rpc<{ messages?: Array<{ id: string }> }>(
    request,
    "tokuly.chat.v1.MessageService/ListMessages",
    { conversationId },
    account,
  );
  const places = await Promise.all(
    messages.map(({ id }) =>
      rpc<{ attachments?: Array<{ url: string }> }>(
        request,
        "tokuly.chat.v1.SecretTalkService/GetEncryptedAttachments",
        { messageId: id },
        account,
      ),
    ),
  );
  return Promise.all(
    places
      .flatMap(({ attachments = [] }) => attachments)
      .map(async ({ url }) => (await request.get(url)).body()),
  );
}

/** `text` as it is, in an address, in hexadecimal, and in Base64 wherever in the encoded bytes it begins. */
function spellings(text: string): string[] {
  const base64 = [0, 1, 2].map((before) => {
    const bytes = Buffer.concat([Buffer.alloc(before), Buffer.from(text)]);
    // Only the characters that `text` alone decides.
    const from = Math.ceil((before * 8) / 6);
    return bytes.toString("base64").slice(from, Math.floor((bytes.length * 8) / 6));
  });
  const url = base64.map((it) => it.replaceAll("+", "-").replaceAll("/", "_"));
  return [text, encodeURIComponent(text), Buffer.from(text).toString("hex"), ...base64, ...url];
}

const sent = (message: ReturnType<Page["getByTestId"]>) =>
  expect(message).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });

test("photos, videos, voice messages and files are read by the two and by nobody else", async ({
  page,
  browser,
  request,
  me,
}) => {
  needs(page, "microphone", "recorder");
  test.setTimeout(240_000);
  const { friend, conversationId } = await secretTalk(request, me);
  const told: string[] = [];
  page.on("request", (asked) => {
    told.push(asked.url(), asked.postDataBuffer()?.toString("latin1") ?? "");
    void asked.allHeaders().then((headers) => told.push(JSON.stringify(headers)));
  });
  const theirs = await browserOf(browser, friend);
  for (const reader of [page, theirs]) await reader.addInitScript(noteBlobs);
  await openTalk(page, conversationId);
  await openTalk(theirs, conversationId);
  await page.getByTestId("composer").getByRole("button", { name: "追加する" }).click();
  const adds = page.getByRole("menu");
  await expect(adds.getByRole("menuitem", { name: "写真・ファイル" })).toBeVisible();
  // Nothing goes out here that is not sealed: no place, no mini app, no AI, and nothing to open one time.
  for (const name of ["位置情報", "ミニアプリ", "返信のヒントをもらう"])
    await expect(adds.getByRole("menuitem", { name })).toHaveCount(0);
  await page.keyboard.press("Escape");

  const messages = page.getByTestId("message");
  const input = page.getByTestId("photo-input");
  await input.setInputFiles(photo());
  await keepAsIs(page);
  await expect(page.getByTestId("once-choice")).toHaveCount(0);
  await page.getByTestId("composer").getByRole("textbox").fill("京都だよ");
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await sent(messages.last());
  await input.setInputFiles(clip());
  await keepAsIs(page);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(messages).toHaveCount(2);
  await sent(messages.last());
  await input.setInputFiles(plan());
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(messages).toHaveCount(3);
  await sent(messages.last());
  await page.getByRole("button", { name: "ボイスメッセージを録音" }).click();
  await expect(page.getByTestId("voice-recording")).toBeVisible();
  await page.waitForTimeout(1600);
  await page.getByRole("button", { name: "ボイスメッセージを送信" }).click();
  await expect(messages).toHaveCount(4);
  await sent(messages.last());

  for (const reader of [theirs, page]) {
    // The photo: its preview in the bubble, itself when it is opened, without where it was taken.
    await expect(reader.getByText("京都だよ")).toBeVisible();
    const tile = reader.getByRole("button", { name: "写真をひらく" });
    await expect(tile.locator("img[src^='blob:']")).toBeVisible();
    await tile.click();
    const viewer = reader.getByRole("dialog", { name: "写真・動画ビューア" });
    const large = viewer.locator("img.yarl__slide_image[src^='blob:']");
    await expect(large).toBeVisible();
    await expect(viewer.getByTestId("viewer-note")).toBeVisible();
    await expectViewerReadOverWhite(reader, viewer);
    const shown = await large.evaluate(async (img: HTMLImageElement) =>
      new TextDecoder("latin1").decode(await window.blobsShown?.get(img.src)?.arrayBuffer()),
    );
    expect(shown).toContain("JFIF");
    expect(shown).not.toContain(PLACE);
    // Kept as the server has it: what opens it is in the message.
    const kept = await keptFiles(reader);
    expect(kept).not.toEqual([]);
    expect(kept.filter((text) => text.includes("JFIF"))).toEqual([]);
    await viewer.getByRole("button", { name: "閉じる" }).click();
    await expect(viewer).toHaveCount(0);

    // The video plays by itself.
    const poster = reader.getByRole("button", { name: "動画を再生" });
    await expect(poster.locator("img[src^='blob:']")).toBeVisible();
    await poster.click();
    await expect
      .poll(() =>
        viewer
          .locator("video")
          .evaluate((video: HTMLVideoElement) => video.readyState >= 2 && !video.paused),
      )
      .toBe(true);
    await viewer.getByRole("button", { name: "閉じる" }).click();
    await expect(viewer).toHaveCount(0);

    // The file is the one that was sent, by its name.
    const [download] = await Promise.all([
      reader.waitForEvent("download"),
      reader.getByTestId("secret-file").click(),
    ]);
    expect(download.suggestedFilename()).toBe("plan.txt");
    expect(readFileSync(await download.path(), "utf8")).toBe(PLAN);

    // The voice message plays.
    const voice = reader.getByTestId("voice-message");
    await voice.getByRole("button", { name: "再生", exact: true }).click();
    await expect
      .poll(() =>
        voice.locator("audio").evaluate((audio: HTMLAudioElement) => audio.played.length > 0),
      )
      .toBe(true);
  }

  // What the server has of them says nothing, and nothing it was told does.
  const stored = await storedFiles(request, friend, conversationId);
  // Two with a preview, and two without.
  expect(stored).toHaveLength(6);
  const known = [...stored.map((bytes) => bytes.toString("latin1")), ...told];
  for (const secret of [PLAN, "plan.txt", "IMG_kyoto", "JFIF", "ftyp", "text/plain", PLACE])
    for (const written of spellings(secret))
      expect(known.filter((text) => text.includes(written))).toEqual([]);

  // A reload reads them from what the browser keeps: nothing is asked for again.
  let asked = 0;
  theirs.on("request", (request) => {
    if (request.url().includes("GetEncryptedAttachments")) asked += 1;
  });
  await theirs.reload();
  await expect(
    theirs.getByRole("button", { name: "写真をひらく" }).locator("img[src^='blob:']"),
  ).toBeVisible();
  expect(asked).toBe(0);
  await theirs.context().close();
});

test("a report is checked against what was sent, and brings its files unless the reporter leaves them out", async ({
  page,
  browser,
  request,
  me,
}) => {
  test.setTimeout(240_000);
  const { friend, conversationId } = await secretTalk(request, me);
  const theirs = await browserOf(browser, friend);
  await openTalk(theirs, conversationId);
  await signInAs(page, me);
  await openTalk(page, conversationId);
  const messages = page.getByTestId("message");
  await page.getByTestId("photo-input").setInputFiles([photo(), clip()]);
  await keepAsIs(page, { several: true });
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await sent(messages.last());
  await page.getByTestId("photo-input").setInputFiles(plan());
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(messages).toHaveCount(2);
  await sent(messages.last());
  await say(page, "三時に駅でね");
  await expect(theirs.getByText("三時に駅でね")).toBeVisible();

  /** Opens the report of a message there, with a reason picked; the choice about its files. */
  const report = async (shown: Locator) => {
    await shown.click({ button: "right" });
    await theirs.getByRole("menuitem", { name: "通報する" }).click();
    const dialog = theirs.getByRole("dialog", { name: "通報する" });
    await dialog.getByText("いやがらせ・悪口").click();
    const files = dialog.getByRole("checkbox", { name: /ファイルをそえる/ });
    // On from the start, and it says before anything is sent who will see them.
    await expect(files).toBeChecked();
    await expect(dialog).toContainText("運営チームが中身を見られるようになるよ");
    return { dialog, files };
  };
  const uploads: string[] = [];
  theirs.on("request", (asked) => {
    if (asked.url().includes("CreateUpload")) uploads.push(asked.url());
  });
  const file = async ({ dialog }: Awaited<ReturnType<typeof report>>) => {
    await dialog.getByRole("button", { name: "通報する" }).click();
    await expect(theirs.getByText("通報を受け付けたよ").first()).toBeVisible({ timeout: 60_000 });
    await expect(dialog).toHaveCount(0);
  };
  const withFiles = await report(theirs.getByRole("button", { name: "写真をひらく" }));
  await file(withFiles);
  const without = await report(theirs.getByTestId("secret-file"));
  await without.files.uncheck();
  await file(without);
  // The server has the files, encrypted: a report brings what opens them, not the files again.
  expect(uploads).toHaveLength(0);
  // What no client of ours does: other words than those that were sent.
  const { messages: listed } = await rpc<{ messages: { id: string; encrypted?: object }[] }>(
    request,
    "tokuly.chat.v1.MessageService/ListMessages",
    { conversationId },
    friend,
  );
  const words = listed.findLast((message) => message.encrypted)?.id;
  await rpc(
    request,
    "tokuly.engagement.v1.ReportService/CreateReport",
    {
      subject: { type: "SUBJECT_TYPE_CHAT_MESSAGE", id: words },
      category: "REPORT_CATEGORY_HARASSMENT",
      opened: [
        {
          messageId: words,
          said: JSON.stringify({ t: "text", text: "ひどいことば" }),
          salt: randomBytes(16).toString("base64"),
        },
      ],
    },
    friend,
  );

  const admin = await adminAccount(request);
  /** The case about each message, once the report has arrived. */
  const cases = async () => {
    const { cases = [] } = await rpc<{ cases?: { id: string; reportCount?: number }[] }>(
      request,
      "tokuly.admin.v1.ModerationService/ListCases",
      { ownerId: me.userId },
      admin,
    );
    return cases.map(({ id }) => id);
  };
  await expect.poll(async () => (await cases()).length, { timeout: 60_000 }).toBe(3);
  const console = await browserOf(browser, admin);
  const seen: string[] = [];
  for (const id of await cases()) {
    await console.goto(`/admin/moderation/${id}`);
    const said = console.getByTestId("opened-message");
    await expect(said).toBeVisible();
    const items = console.getByTestId("case-upload");
    if ((await said.textContent())?.includes("ひどいことば")) {
      seen.push("other words");
      await expect(said).toContainText("一致しない");
      await expect(console.getByText("アプリの不具合でも起こる", { exact: false })).toBeVisible();
      await expect(items).toHaveCount(0);
      continue;
    }
    await expect(said).toContainText("確認済み");
    if ((await said.textContent())?.includes("通報した人がそえなかったファイル")) {
      seen.push("without files");
      await expect(items).toHaveCount(0);
      continue;
    }
    seen.push("with files");
    await expect(items).toHaveCount(2);
    // They are decrypted on the server, a moment after the report.
    await expect(async () => {
      await console.reload();
      await expect(items).toHaveCount(2, { timeout: 5_000 });
      for (const item of await items.all())
        await expect(item).toContainText("確認済み", { timeout: 2_000 });
    }).toPass({ timeout: 60_000 });
    for (const item of await items.all())
      await item.getByRole("button", { name: "表示する" }).click();
    await expect
      .poll(() =>
        items.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth > 0),
      )
      .toBe(true);
    await expect
      .poll(() =>
        items.locator("video").evaluate((video: HTMLVideoElement) => video.readyState >= 1),
      )
      .toBe(true);
    await expect(items.getByRole("link", { name: "保存する" })).toHaveCount(2);
  }
  expect(seen.sort()).toEqual(["other words", "with files", "without files"]);
  await console.context().close();
  await theirs.context().close();
});

test("a file that cannot be had keeps its room, and one that did not go out is sent again", async ({
  page,
  server,
  browser,
  request,
  me,
}) => {
  test.setTimeout(180_000);
  const { friend, conversationId } = await secretTalk(request, me);
  await openTalk(page, conversationId);
  const theirs = await browserOf(browser, friend);
  const theirServer = await standIn(theirs);
  const LOCATE = "**/tokuly.chat.v1.SecretTalkService/GetEncryptedAttachments";
  await openTalk(theirs, conversationId);

  // The upload does not get through; the bubble stays with its photo, and goes out by itself once it does.
  const message = page.getByTestId("message").last();
  await server.route(
    (url) => url.search.includes("X-Amz-Signature"),
    (route) => route.abort(),
  );
  await page.getByTestId("photo-input").setInputFiles(photo());
  await keepAsIs(page);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(message).toHaveAttribute("data-pending", "waiting", { timeout: 60_000 });
  const size = async (at: Page) => {
    const box = await at
      .getByRole("button", { name: /写真をひらく|読み込め|表示でき/ })
      .boundingBox();
    return [Math.round(box?.width ?? 0), Math.round(box?.height ?? 0)];
  };
  const before = await size(page);
  await page.unrouteAll();
  await theirServer.route(LOCATE, (route) => route.abort());
  await sent(message);
  expect(await size(page)).toEqual(before);

  // No connection to where it is: it can be tried again.
  const failed = theirs.getByRole("button", { name: "読み込めなかったよ" });
  await expect(failed).toBeVisible();
  expect(await size(theirs)).toEqual(before);
  await theirServer.unroute(LOCATE);
  // It is gone from the server: that is said, and there is nothing to try.
  await theirServer.route(LOCATE, (route) =>
    route.fulfill({ contentType: "application/proto", body: "" }),
  );
  await failed.click();
  const gone = theirs.getByRole("button", { name: "表示できないよ" });
  await expect(gone).toBeDisabled();
  expect(await size(theirs)).toEqual(before);
  await theirServer.unroute(LOCATE);
  await theirs.reload();
  await expect(
    theirs.getByRole("button", { name: "写真をひらく" }).locator("img[src^='blob:']"),
  ).toBeVisible();
  expect(await size(theirs)).toEqual(before);

  // Full screen it is another file. It cannot be had: the viewer says so, and its button for another try stays,
  // busy, until there is an answer.
  const viewer = theirs.getByRole("dialog", { name: "写真・動画ビューア" });
  const large = viewer.locator("img.yarl__slide_image[src^='blob:']");
  let letGo = Promise.withResolvers<void>();
  letGo.resolve();
  await theirServer.route(LOCATE, async (route) => {
    await letGo.promise;
    await route.abort().catch(() => {});
  });
  await theirs.getByRole("button", { name: "写真をひらく" }).click();
  await expect(viewer.getByText("写真を読み込めなかったよ")).toBeVisible();
  const retry = viewer.getByRole("button", { name: "もう一度" });
  await atRest(viewer);
  const box = await laidOut(retry);
  const place = await box();
  letGo = Promise.withResolvers<void>();
  await retry.click();
  await expect(retry).toHaveAttribute("aria-busy", "true");
  await expect(viewer.getByText("写真を読み込めなかったよ")).toBeVisible();
  letGo.resolve();
  await expect(retry).not.toHaveAttribute("aria-busy", "true");
  expect(await box()).toEqual(place);
  await theirServer.unroute(LOCATE);
  await retry.click();
  await expect(large).toBeVisible();
  await expect(viewer.getByTestId("viewer-failed")).toHaveCount(0);
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);

  // Unsent while they look at it: it leaves the other browser with everything it kept of it, and is
  // said to be gone.
  expect(await keptFiles(theirs)).not.toEqual([]);
  await theirs.getByRole("button", { name: "写真をひらく" }).click();
  await expect(large).toBeVisible();
  await message.getByRole("button", { name: "写真をひらく" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "送信取消" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "送信取消" }).click();
  await expect(viewer.getByTestId("media-waiting")).toHaveText("表示できないよ");
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(theirs.getByRole("button", { name: "写真をひらく" })).toHaveCount(0);
  await expect.poll(() => keptFiles(theirs)).toEqual([]);
  await expect.poll(() => keptFiles(page)).toEqual([]);
  await theirs.context().close();
});

test("a file of many records goes in parts and comes out the same, and a damaged one is said to be so", async ({
  page,
  server,
  browser,
  request,
  me,
}) => {
  needs(page, "watchedUpload");
  test.setTimeout(180_000);
  const { friend, conversationId } = await secretTalk(request, me);
  await openTalk(page, conversationId);
  const theirs = await browserOf(browser, friend);
  const theirServer = await standIn(theirs);
  await openTalk(theirs, conversationId);

  // More than one part of the upload, and more than a file could have when it was encrypted as a whole.
  const large = randomBytes(40 * 1024 * 1024 + 123);
  const asked: string[] = [];
  let broken = "";
  await server.route(
    (url) => url.search.includes("partNumber="),
    (route) => {
      const part = new URL(route.request().url()).searchParams.get("partNumber") ?? "";
      asked.push(part);
      // The last one does not arrive the first time: the message goes out again by itself.
      if (asked.length !== 3 || broken) return route.continue();
      broken = part;
      return route.abort();
    },
  );
  await page
    .getByTestId("photo-input")
    .setInputFiles({ name: "large.bin", mimeType: "application/octet-stream", buffer: large });
  await page.getByRole("button", { name: "送信", exact: true }).click();
  const message = page.getByTestId("message").last();
  await expect(message).toHaveAttribute("data-pending", "waiting", { timeout: 60_000 });
  await sent(message);
  // It went on where it broke off: what had arrived is not sent again.
  expect(asked.slice(0, 3).sort()).toEqual(["1", "2", "3"]);
  expect(asked.slice(3)).toEqual([broken]);

  const file = theirs.getByTestId("secret-file");
  const save = async () => {
    const [download] = await Promise.all([theirs.waitForEvent("download"), file.click()]);
    return readFileSync(await download.path());
  };
  // What comes is not what was sent: two records are the other way round, then the last one is missing.
  const isStored = (url: URL) => url.searchParams.get("x-id") === "GetObject";
  const RECORD = 1024 * 1024;
  const wrong: Array<(bytes: Buffer) => Buffer> = [
    (bytes) =>
      Buffer.concat([
        bytes.subarray(0, 21),
        bytes.subarray(21 + RECORD, 21 + 2 * RECORD),
        bytes.subarray(21, 21 + RECORD),
        bytes.subarray(21 + 2 * RECORD),
      ]),
    (bytes) => bytes.subarray(0, 21 + 40 * RECORD),
  ];
  for (const change of wrong) {
    await theirServer.route(isStored, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: change(await response.body()) });
    });
    await file.click();
    await expect(theirs.getByText("ファイルがこわれているよ")).toBeVisible();
    expect(await keptFiles(theirs)).toEqual([]);
    await theirServer.unroute(isStored);
    await theirs.reload();
  }
  expect(large.equals(await save())).toBe(true);
  await theirs.context().close();
});

/** The app's own store of secret talks, as a script for a page: `idb` is what it exports. */
const storeScript = () =>
  build({
    configFile: false,
    logLevel: "error",
    build: {
      write: false,
      lib: {
        entry: createRequire(import.meta.url).resolve("@tokuly/secret-talk/idb"),
        formats: ["iife"],
        name: "idb",
      },
    },
  }).then((built) => ([built].flat()[0] as Rolldown.RolldownOutput).output[0].code);
let script: Promise<string> | undefined;

/**
 * The files of secret talks the browser keeps, as Latin-1 text. Read through the app's own store: how a
 * file lies in the database is the store's to say, and what it hands out is a `Blob`.
 */
async function keptFiles(page: Page): Promise<string[]> {
  script ??= storeScript();
  return page.evaluate(`(async () => {
    ${await script}
    const files = [];
    for (const { userId } of await idb.heldStores()) {
      const store = new idb.IdbStore(userId);
      for (const [key, file] of await store.list("file/")) {
        if (!(file instanceof Blob)) throw new Error(key + " is not handed out as a Blob");
        files.push(new TextDecoder("latin1").decode(await file.arrayBuffer()));
      }
      await store.close();
    }
    return files;
  })()`);
}
