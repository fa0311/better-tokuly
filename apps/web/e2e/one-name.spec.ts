import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, signInAs, test } from "./support";

/**
 * Somebody who changes their name has one name on a screen that was open all along: the old one
 * until an answer or an event names them, the new one everywhere after it (rule 5 of
 * `docs/domains/realtime.md`, "Client contract").
 */

const NOTES = "tokuly.notes.v1.NoteService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

// As long as each other, so that a name takes the room the other took.
const NAMES = ["まえのなまえ", "つぎのなまえ", "またかわった", "これがさいご"] as const;

async function post(request: APIRequestContext, as: Account, text: string): Promise<void> {
  await rpc(request, `${NOTES}/CreateNote`, { text, visibility: "VISIBILITY_PUBLIC" }, as);
}

const send = (request: APIRequestContext, as: Account, conversationId: string, text: string) =>
  rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId, text, clientId: crypto.randomUUID() },
    as,
  );

const rename = (request: APIRequestContext, as: Account, displayName: string) =>
  rpc(request, "tokuly.identity.v1.AccountService/UpdateProfile", { displayName }, as);

/** Looks at every frame from now on for the two names at once, in what is read and in what is said. */
async function watchNames(page: Page, before: string, after: string): Promise<void> {
  await page.evaluate(
    ([before, after]) => {
      const seen = { both: [] as string[], frames: 0, stop: false };
      (window as unknown as { __names: typeof seen }).__names = seen;
      const look = () => {
        if (seen.stop) return;
        seen.frames++;
        const said = [...document.body.querySelectorAll("[aria-label], [title], [alt]")].flatMap(
          (element) => ["aria-label", "title", "alt"].map((name) => element.getAttribute(name)),
        );
        // biome-ignore lint/performance/useDomNodeTextContent: what is hidden or in a script is not on screen.
        const words = [document.title, document.body.innerText, ...said].join("\n");
        if (words.includes(before as string) && words.includes(after as string))
          seen.both.push(
            words
              .split("\n")
              .filter((line) => line.includes(before as string))
              .join(" | "),
          );
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    },
    [before, after],
  );
}

async function namesSeen(page: Page): Promise<{ both: string[]; frames: number }> {
  // What would come late has a moment to.
  await page.waitForTimeout(500);
  return page.evaluate(() => {
    const seen = (
      window as unknown as { __names: { both: string[]; frames: number; stop: boolean } }
    ).__names;
    seen.stop = true;
    return { both: seen.both, frames: seen.frames };
  });
}

type Box = { x: number; y: number; width: number; height: number };

/** Where each thing that carries its ID in `attribute` stands, by that ID. */
const places = (page: Page, attribute: string) =>
  page.evaluate(
    (attribute): Record<string, Box> =>
      Object.fromEntries(
        [...document.querySelectorAll(`main [${attribute}]`)].map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return [element.getAttribute(attribute), { x, y, width, height }] as const;
        }),
      ),
    attribute,
  );

const count = (page: Page, name: string) => page.getByRole("main").getByText(name).count();

test("a new name reaches every place of an open screen at once, and moves nothing", async ({
  page,
  request,
  browser,
  me,
}) => {
  test.setTimeout(150_000);
  const friend = await createAccount(request, "renamer");
  await rename(request, friend, NAMES[0]);
  const third = await createAccount(request, "third");
  await befriend(request, me, friend);
  await befriend(request, friend, third);
  await befriend(request, me, third);
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, friend);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, friend);
  for (let index = 0; index < 10; index++) await post(request, friend, `${index}ばんめのノート`);
  const { conversation: group } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "いつもの", memberIds: [friend.userId, third.userId] },
    me,
  );
  for (let index = 0; index < 4; index++) {
    await send(request, friend, group.id, `${index}ばんめのメッセージ`);
    await send(request, third, group.id, `へんじ${index}`);
  }

  // The timeline, read further down: a note that mentions the reader waits behind the pill, and what
  // told of it is the next to name its author. They change their name in the settings of a browser of their own.
  await page.goto("/notes");
  const cards = page.getByTestId("note");
  await expect(cards.nth(4)).toContainText(NAMES[0]);
  await page.mouse.move(200, 400);
  await page.mouse.wheel(0, 700);
  await expect.poll(async () => (await cards.first().boundingBox())?.y ?? 0).toBeLessThan(-300);
  await page.waitForTimeout(500);
  const theirs = await browser.newContext();
  const settings = await theirs.newPage();
  await signInAs(settings, friend);
  await settings.goto("/settings/profile");
  await watchNames(page, NAMES[0], NAMES[1]);
  const drawnBefore = await places(page, "data-note-id");
  expect(Object.keys(drawnBefore).length).toBeGreaterThan(3);
  await settings.getByLabel("なまえ").fill(NAMES[1]);
  await settings.getByRole("button", { name: "保存する" }).first().click();
  await expect(settings.getByText("プロフィールを保存したよ！")).toBeVisible();
  await theirs.close();
  expect(await count(page, NAMES[0])).toBeGreaterThan(3);
  await post(request, friend, `@${me.handle} なまえをかえたよ`);
  await expect(cards.nth(4)).toContainText(NAMES[1], { timeout: 20_000 });
  expect(await count(page, NAMES[0])).toBe(0);
  expect(await places(page, "data-note-id")).toEqual(drawnBefore);
  let seen = await namesSeen(page);
  expect(seen.both).toEqual([]);
  expect(seen.frames).toBeGreaterThan(10);

  // A chat: the message they send next names them above every earlier one.
  await page.goto(`/chat/${group.id}`);
  const list = page.locator('[data-testid="message-list"][data-ready]');
  await expect(list).toContainText(NAMES[1]);
  await expect(list).toContainText("へんじ3");
  const heights = async () =>
    Object.fromEntries(
      Object.entries(await places(page, "data-message-id")).map(([id, { x, width, height }]) => [
        id,
        { x, width, height },
      ]),
    );
  const messagesBefore = await heights();
  expect(Object.keys(messagesBefore).length).toBeGreaterThan(5);
  await watchNames(page, NAMES[1], NAMES[2]);
  await rename(request, friend, NAMES[2]);
  await send(request, friend, group.id, "あたらしいメッセージ");
  await expect(list).toContainText("あたらしいメッセージ");
  await expect(list).toContainText(NAMES[2]);
  expect(await count(page, NAMES[1])).toBe(0);
  expect(await heights()).toMatchObject(messagesBefore);
  expect((await namesSeen(page)).both).toEqual([]);

  // Their profile, with their notes under it.
  await page.goto(`/u/${friend.handle}`);
  await expect(page.getByTestId("profile-page")).toContainText(NAMES[2]);
  await expect(cards.first()).toContainText(NAMES[2]);
  await page.waitForTimeout(500);
  const profileBefore = await places(page, "data-note-id");
  await watchNames(page, NAMES[2], NAMES[3]);
  await rename(request, friend, NAMES[3]);
  await send(request, friend, group.id, "プロフィールをみてる？");
  await expect(page.getByTestId("profile-page")).toContainText(NAMES[3]);
  await expect(cards.first()).toContainText(NAMES[3]);
  expect(await count(page, NAMES[2])).toBe(0);
  expect(await places(page, "data-note-id")).toEqual(profileBefore);
  seen = await namesSeen(page);
  expect(seen.both).toEqual([]);
});
