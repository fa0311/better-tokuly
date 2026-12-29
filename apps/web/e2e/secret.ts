import type { APIRequestContext, Browser, Page } from "@playwright/test";
import { type Account, expect as baseExpect, rpc, signInAs, test } from "./support";

// What the walks through secret talks share: browsers with keys of their own, and the talk in them.

const expect = baseExpect.configure({ timeout: 20_000 });

/** They are off by default: a server without TOKULY_CHAT_E2EE_ENABLED=true fails the test, which could show nothing. */
export async function requireSecretTalks(request: APIRequestContext, me: Account) {
  const { capabilities } = await rpc<{ capabilities: { secretTalkEnabled?: boolean } }>(
    request,
    "tokuly.chat.v1.ConversationService/GetCapabilities",
    {},
    me,
  );
  expect(
    capabilities.secretTalkEnabled,
    "secret talks are off on this server: start it with TOKULY_CHAT_E2EE_ENABLED=true",
  ).toBe(true);
}

/** Another browser of `account`, with a storage of its own, at the size of the running project; `at` starts a clock the test moves. */
export async function browserOf(browser: Browser, account: Account, at?: number): Promise<Page> {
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

export async function openTalk(page: Page, conversationId: string) {
  await page.goto(`/chat/${conversationId}`);
  // This browser is in the group. The banner's words are the same before its keys start to load.
  const banner = page.getByTestId("secret-banner");
  await expect(banner).toHaveAttribute("data-status", "ready");
  await expect(banner).toContainText("つながる前のメッセージは読めないよ");
}

export async function say(page: Page, text: string) {
  const composer = page.getByTestId("composer").getByRole("textbox");
  await expect(composer).toBeEnabled();
  await composer.fill(text);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByTestId("message-list").getByText(text, { exact: true })).toBeVisible();
}
