import type { APIRequestContext, BrowserContext, Page } from "@playwright/test";
import { keepAsIs } from "./media";
import { discPicture } from "./pictures";
import { openTalk, requireSecretTalks } from "./secret";
import { type Account, expect as baseExpect, befriend, createAccount, rpc, test } from "./support";

// A message that did not get out is in its tab only: closing that asks, and the words of an ordinary talk are
// in the box again when it is opened anew (`src/features/chat/outbox.ts`).

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const composer = (page: Page) => page.getByTestId("composer").getByRole("textbox");

/** A talk with a new friend, open and ready to be written in. */
async function open(page: Page, request: APIRequestContext, me: Account, secret = false) {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    secret ? "tokuly.chat.v1.SecretTalkService/StartSecretTalk" : `${CONVERSATIONS}/OpenDirect`,
    { userId: friend.userId },
    me,
  );
  if (secret) {
    await rpc(
      request,
      `${CONVERSATIONS}/RespondToRequest`,
      { conversationId: conversation.id, accept: true },
      friend,
    );
    await openTalk(page, conversation.id);
  } else await page.goto(`/chat/${conversation.id}`);
  await expect(composer(page)).toBeEditable({ timeout: 70_000 });
  return conversation.id;
}

async function send(page: Page, text: string) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "送信", exact: true }).click();
}

/** Closes the tab as a person does; `leave`: what they answer when they are asked. Whether they were. */
async function close(page: Page, leave = true): Promise<boolean> {
  let asked = false;
  const answered = new Promise<void>((resolve) => {
    page.once("dialog", async (dialog) => {
      asked = dialog.type() === "beforeunload";
      await (leave ? dialog.accept() : dialog.dismiss());
      resolve();
    });
    page.once("close", () => resolve());
  });
  await page.close({ runBeforeUnload: true });
  await answered;
  if (leave && !page.isClosed()) await page.waitForEvent("close");
  return asked;
}

/** The same browser, connected again, at the same talk. */
async function comeBack(context: BrowserContext, conversationId: string): Promise<Page> {
  await context.setOffline(false);
  const page = await context.newPage();
  await page.goto(`/chat/${conversationId}`);
  await expect(composer(page)).toBeEditable({ timeout: 70_000 });
  return page;
}

test("closing the tab over an unsent message asks, and its words are in the box again", async ({
  page,
  context,
  request,
  me,
}) => {
  const id = await open(page, request, me);
  await context.setOffline(true);
  await send(page, "トンネルの中！");
  await send(page, "もうすぐ出るよ");
  const waiting = page.getByTestId("message-waiting");
  await expect(waiting).toHaveCount(2);
  await expect(waiting.first()).toContainText("このページを開いたままつながったら送るよ");
  await composer(page).fill("それでね");
  // What is typed is kept a moment later.
  await expect
    .poll(() => page.evaluate(() => JSON.stringify({ ...localStorage })))
    .toContain("それでね");

  expect(await close(page, false)).toBe(true);
  expect(page.isClosed()).toBe(false);
  await expect(waiting).toHaveCount(2);

  expect(await close(page)).toBe(true);
  const again = await comeBack(context, id);
  await expect(composer(again)).toHaveValue("トンネルの中！\nもうすぐ出るよ\nそれでね");
  await expect(again.getByTestId("message-waiting")).toHaveCount(0);
});

test("closing the tab asks nothing once the message is out, or was given up", async ({
  page,
  context,
  request,
  me,
}) => {
  await open(page, request, me);
  await send(page, "ついたよ");
  await expect(page.locator("[data-pending]")).toHaveCount(0);
  await context.setOffline(true);
  await send(page, "やっぱりやめる");
  await page.getByTestId("message-waiting").getByRole("button", { name: "やめる" }).click();
  await expect(page.getByTestId("message-waiting")).toHaveCount(0);
  await context.setOffline(false);
  expect(await close(page)).toBe(false);
});

test("closing the tab over a file on its way asks", async ({ page, context, request, me }) => {
  await open(page, request, me);
  await page.getByTestId("photo-input").setInputFiles(discPicture("sea.png"));
  await keepAsIs(page);
  await expect(page.getByTestId("attachment-chip")).toHaveCount(1);
  await context.setOffline(true);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByTestId("message-waiting")).toBeVisible();
  expect(await close(page)).toBe(true);
});

test("closing the tab over a secret talk's unsent message asks, and nothing of it is written down", async ({
  page,
  context,
  request,
  me,
}) => {
  await requireSecretTalks(request, me);
  const id = await open(page, request, me, true);
  await context.setOffline(true);
  await send(page, "ないしょだよ");
  await expect(page.getByTestId("message-waiting")).toBeVisible();
  expect(await close(page)).toBe(true);
  const again = await comeBack(context, id);
  await expect(composer(again)).toHaveValue("");
  expect(await again.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain("ないしょ");
});

test("a message that was not sent says so in its talk and in the list, again after a second try, until it is sent", async ({
  page,
  server,
  request,
  me,
}) => {
  await open(page, request, me);
  // A talk is in the list from its first message on.
  await send(page, "やっほー");
  await expect(page.locator("[data-pending]")).toHaveCount(0);
  const sending = "**/api/tokuly.chat.v1.MessageService/SendMessage";
  await server.route(sending, (route) =>
    route.fulfill({ status: 403, json: { code: "permission_denied", message: "no" } }),
  );
  await send(page, "とどくかな");
  const failed = page.getByTestId("message-failed");
  await expect(failed).toContainText("送信できなかったよ: ");
  const again = failed.getByRole("button", { name: "もう一度送る" });
  await Promise.all([page.waitForResponse(sending), again.click()]);
  await expect(failed).toContainText("送信できなかったよ: ");

  const narrow = (page.viewportSize()?.width ?? 0) < 768;
  if (narrow) await page.getByRole("link", { name: "もどる" }).click();
  const row = page.getByTestId("conversation-row").filter({ hasText: "Aoi" });
  await expect(row).toContainText("送信できなかったよ");
  await server.unroute(sending);
  if (narrow) await row.click();
  await again.click();
  await expect(failed).toHaveCount(0);
  if (narrow) await page.getByRole("link", { name: "もどる" }).click();
  await expect(row).toContainText("とどくかな");
});

test("a talk nobody has written in is in the list while its first message is not sent", async ({
  page,
  server,
  request,
  me,
}) => {
  await open(page, request, me);
  const sending = "**/api/tokuly.chat.v1.MessageService/SendMessage";
  await server.route(sending, (route) =>
    route.fulfill({ status: 403, json: { code: "permission_denied", message: "no" } }),
  );
  await send(page, "はじめまして");
  const failed = page.getByTestId("message-failed");
  await expect(failed).toBeVisible();
  const narrow = (page.viewportSize()?.width ?? 0) < 768;
  if (narrow) await page.getByRole("link", { name: "もどる" }).click();
  const row = page.getByTestId("conversation-row").filter({ hasText: "Aoi" });
  await expect(row).toContainText("送信できなかったよ");
  if (narrow) await row.click();
  await failed.getByRole("button", { name: "やめる" }).click();
  await expect(failed).toHaveCount(0);
  if (narrow) await page.getByRole("link", { name: "もどる" }).click();
  await expect(row).toHaveCount(0);
});

test("the list says that a message waits for the network, also of a secret talk", async ({
  page,
  context,
  request,
  me,
}) => {
  await requireSecretTalks(request, me);
  await open(page, request, me, true);
  await context.setOffline(true);
  await send(page, "ないしょだよ");
  await expect(page.getByTestId("message-waiting")).toBeVisible();
  if ((page.viewportSize()?.width ?? 0) < 768)
    await page.getByRole("link", { name: "もどる" }).click();
  const row = page.getByTestId("conversation-row").filter({ hasText: "Aoi" });
  await expect(row).toContainText("まだ送れていないよ");
  await context.setOffline(false);
  await expect(row).not.toContainText("まだ送れていないよ");
});
