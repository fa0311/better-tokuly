import { expect, type Page } from "@playwright/test";
import { createAccount, createChannel, signIn, test } from "./helpers";

/**
 * The page as it is inside the desktop app, with a keychain that holds a sign-in and asks the
 * person before it gives it out. `window.answerKeychain` is their answer.
 */
async function insideTheApp(page: Page) {
  await page.addInitScript(() => {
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
        invoke: async (command: string) => {
          if (command !== "read_refresh_token") return null;
          if (await answered) return "of-an-earlier-session";
          throw new Error("the person said no");
        },
      },
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
    });
  });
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
});
