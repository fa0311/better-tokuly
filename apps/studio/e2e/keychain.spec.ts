import { expect, type Page } from "@playwright/test";
import { createAccount, createChannel, refreshStatus, sessionOf, signIn, test } from "./helpers";

/**
 * The page as it is inside the desktop app, with a keychain that holds `kept` and asks the
 * person before it gives it out. `window.answerKeychain` is their answer; what it
 * holds outlives the page.
 */
async function insideTheApp(page: Page, kept = "of-an-earlier-session") {
  await page.addInitScript((first) => {
    const holds = "e2e.keychain";
    /** Set once this build wrote the entry itself: the system asks nothing about it then. */
    const own = "e2e.keychain.own";
    if (window.localStorage.getItem(holds) === null) window.localStorage.setItem(holds, first);
    let answer = (_allowed: boolean) => {};
    const answered = new Promise<boolean>((resolve) => {
      answer = resolve;
    });
    let callbacks = 0;
    Object.assign(window, {
      isTauri: true,
      answerKeychain: answer,
      __TAURI_INTERNALS__: {
        transformCallback: () => ++callbacks,
        unregisterCallback: () => {},
        metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
        invoke: async (command: string, { token }: { token?: string } = {}) => {
          if (command === "keep_refresh_token") {
            window.localStorage.setItem(holds, token ?? "");
            window.localStorage.setItem(own, "1");
          }
          if (command === "forget_refresh_token") window.localStorage.setItem(holds, "");
          if (command !== "read_refresh_token") return null;
          if (window.localStorage.getItem(own) || (await answered))
            return window.localStorage.getItem(holds) || null;
          throw new Error("the person said no");
        },
      },
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
    });
  }, kept);
}

const answer = (page: Page, allowed: boolean) =>
  page.evaluate(
    (said) =>
      (window as unknown as { answerKeychain(allowed: boolean): void }).answerKeychain(said),
    allowed,
  );

test("the window says what the system asks for, and stays put when the person says no", async ({
  page,
}) => {
  await insideTheApp(page);
  await page.goto("/");
  const note = page.getByTestId("keychain-note");
  await expect(note).toContainText("もう一度ログインしても大丈夫");
  const button = page.getByRole("button", { name: "ブラウザでログイン" });
  const before = await button.boundingBox();
  await answer(page, false);
  await expect(note.getByText("確認はおわったよ")).toBeVisible();
  expect(await button.boundingBox()).toEqual(before);
});

test("signing in again works while the system still asks, and stands whatever is answered", async ({
  page,
  request,
}) => {
  const streamer = await createAccount(request, "keychain");
  await createChannel(request, streamer, "かぎてすと");
  await insideTheApp(page);
  await page.goto("/");
  await expect(page.getByTestId("keychain-note")).toBeVisible();
  await signIn(page, request, streamer);
  // The keychain has the new sign-in to keep now, and still asks.
  const asks = page
    .getByText("macOS がパスワードを聞いているよ")
    .or(page.getByText("鍵束が返事を"));
  await expect(asks).toBeVisible();
  await answer(page, false);
  await expect(asks).toBeHidden();
  await expect(page.getByRole("button", { name: "ログアウト" })).toBeVisible();
  // The entry of before went unread, so this sign-in is what the next start goes on with.
  await page.reload();
  await expect(page.getByText(`${streamer.name} でログイン中`)).toBeVisible();
});

test("signing in as somebody else ends the session before, which the server refuses from then on", async ({
  page,
  request,
}) => {
  const before = await createAccount(request, "before");
  const other = await createAccount(request, "other");
  await createChannel(request, other, "べつのひと");
  const left = await sessionOf(request, before);
  await insideTheApp(page, left);
  await page.goto("/");
  await expect(page.getByTestId("keychain-note")).toBeVisible();
  await signIn(page, request, other);
  const ended = page.waitForResponse((response) => response.url().endsWith("/SignOut"));
  await answer(page, true);
  expect((await ended).ok()).toBe(true);
  expect(await refreshStatus(request, left)).toBe(401);

  // The session of now was not the one that ended, and is what the next start goes on with.
  await page.reload();
  await expect(page.getByText(`${other.name} でログイン中`)).toBeVisible();
});

test("a session the server did not end is not gone on with, and is ended at the next start", async ({
  page,
  request,
}) => {
  const before = await createAccount(request, "before");
  const other = await createAccount(request, "other");
  await createChannel(request, other, "つぎのひと");
  const left = await sessionOf(request, before);
  await insideTheApp(page, left);
  await page.route("**/SignOut", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByTestId("keychain-note")).toBeVisible();
  await signIn(page, request, other);
  await answer(page, true);
  await expect(page.getByText("キーチェーン）にしまえなかったよ")).toBeVisible();
  await expect(page.getByText(`${other.name} でログイン中`)).toBeVisible();

  await page.unroute("**/SignOut");
  await page.reload();
  const note = page.getByTestId("keychain-note");
  await expect(note).toContainText("もう使わないログインを終わらせる");
  const ended = page.waitForResponse((response) => response.url().endsWith("/SignOut"));
  await answer(page, true);
  expect((await ended).ok()).toBe(true);
  expect(await refreshStatus(request, left)).toBe(401);
  await expect(page.getByRole("button", { name: "ブラウザでログイン" })).toBeVisible();
});
