import type { APIRequestContext, Page } from "@playwright/test";
import { holdAiProvider, STUB_HOST, startStub, withdrawStub } from "./local-ai";
import {
  type Account,
  adminAccount,
  expect as baseExpect,
  befriend,
  createAccount,
  openSettingsRow,
  rpc,
  signInAs,
  test,
} from "./support";

// The AI assistant's providers: the operator's settings in the staff console,
// a person's choice in the chat settings, and the consent toggle in the
// privacy settings. The "AI" is a local stand-in speaking OpenAI's protocol,
// like LM Studio on the operator's network, reached through the operator's
// private-host allowance.

const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

const ASSIST = "tokuly.chat.v1.AssistService";

/** The stand-in's answers, by the system prompt; it has no schema support. */
const answers = (system: string) =>
  system.includes("rewrite")
    ? { text: "ローカルAIで書きかえたよ！" }
    : system.includes("quick replies")
      ? { replies: ["いいね、行こう！", "何時にする？"] }
      : { translation: "Good morning!", source_language: "ja" };

async function directWith(request: APIRequestContext, a: Account, b: Account): Promise<string> {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: b.userId },
    a,
  );
  return conversation.id;
}

const composer = (page: Page) => page.getByRole("textbox", { name: "メッセージを入力" });

test("an operator offers a local model, a person picks it, and other people's messages need their consent", async ({
  page,
  request,
  me,
}, testInfo) => {
  // The operator settings are one per server: one browser size changes them.
  test.skip(testInfo.project.name !== "desktop", "the operator settings are global");
  const release = await holdAiProvider();
  const stub = await startStub(answers, { schemas: false });
  const admin = await adminAccount(request);
  const adminPage = await page.context().browser()?.newPage({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
  });
  if (!adminPage) throw new Error("no browser");
  try {
    await signInAs(adminPage, admin);
    await adminPage.goto("/admin/chat-ai");
    const form = adminPage.getByRole("form", { name: "OpenAI互換（LM Studio など）" });
    await expect(form).toBeVisible();
    const enabled = form.getByRole("switch", { name: "有効にする" });
    if (!(await enabled.isChecked())) await enabled.click();
    await form.getByLabel("モデル").fill("local-qwen");
    await form.getByLabel("ベースURL").fill(stub.baseUrl);
    const allow = form.getByRole("switch", { name: /プライベートネットワークで許可/ });
    if (await allow.isChecked()) await allow.click();
    // A private address on its own port is refused without the allowance.
    await form.getByRole("button", { name: "保存" }).click();
    await expect(
      adminPage.getByText("このアドレスには接続できないよ", { exact: false }),
    ).toBeVisible();
    await adminPage
      .getByRole("form", { name: "OpenAI互換（LM Studio など）" })
      .getByRole("switch", { name: /プライベートネットワークで許可/ })
      .click();
    await adminPage
      .getByRole("form", { name: "OpenAI互換（LM Studio など）" })
      .getByRole("button", { name: "保存" })
      .click();
    await expect(
      adminPage
        .getByRole("form", { name: "OpenAI互換（LM Studio など）" })
        .getByText("使える", { exact: true }),
    ).toBeVisible();

    // The person picks the local model; the page says who receives the text.
    const friend = await createAccount(request, "aoi");
    await befriend(request, me, friend);
    const conversationId = await directWith(request, friend, me);
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId, clientId: crypto.randomUUID(), text: "おはよう！明日あそぼ" },
      friend,
    );
    // Nobody's messages are used before they said yes.
    await rpc(request, `${ASSIST}/SetAiMessageConsent`, { allow: true, wording: 6 }, friend);
    await page.goto("/settings/chat-ai");
    // The choice is saved first and shown once the server took it.
    const local = page.getByRole("radio", { name: "OpenAI互換（LM Studio など）" });
    await local.click();
    await expect(local).toBeChecked();
    await expect(page.getByTestId("ai-recipient")).toHaveText(`いまの送り先: ${STUB_HOST}`);

    // In the conversation: asked first, naming the recipient, then reply ideas from the local model.
    await page.goto(`/chat/${conversationId}`);
    await expect(page.locator('[data-testid="message-list"][data-ready]')).toBeVisible();
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "返信のヒントをもらう" }).click();
    const consent = page.getByRole("dialog").filter({ hasText: "AIアシストを使う前に" });
    await expect(consent).toContainText(STUB_HOST);
    await consent.getByRole("button", { name: "わかった、使う" }).click();
    await page
      .getByTestId("suggested-replies")
      .getByRole("button", { name: "いいね、行こう！" })
      .click();
    await expect(composer(page)).toHaveValue("いいね、行こう！");
    // The server without schema support was asked again for plain JSON.
    expect(stub.requests.some((request) => request.body.response_format)).toBeTruthy();
    expect(stub.requests.some((request) => !request.body.response_format)).toBeTruthy();
    expect(stub.requests.every((request) => request.body.model === "local-qwen")).toBeTruthy();

    // The friend says no: their messages are left out of reply ideas and cannot be translated.
    await rpc(request, `${ASSIST}/SetAiMessageConsent`, { allow: false }, friend);
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId, clientId: crypto.randomUUID(), text: "やっぱりないしょ" },
      friend,
    );
    await expect(page.getByTestId("message-list").getByText("やっぱりないしょ")).toBeVisible();
    const before = stub.requests.length;
    await composer(page).fill("");
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "返信のヒントをもらう" }).click();
    await expect(page.getByTestId("suggested-replies")).toContainText("OKしてない人のメッセージ");
    expect(stub.requests.length).toBe(before);
  } finally {
    await withdrawStub(request, admin);
    await adminPage.close();
    await stub.close();
    await release();
  }
});

test("whether others may use one's messages is asked in the settings, and is a switch from then on", async ({
  page,
  request,
  me,
}) => {
  const stored = async () => {
    const { settings } = await rpc<{
      settings: { allowMessageUse?: boolean; messageUseAnswered?: boolean };
    }>(request, `${ASSIST}/GetAssistSettings`, {}, me);
    return [settings.allowMessageUse ?? false, settings.messageUseAnswered ?? false];
  };
  await page.goto("/settings/privacy");
  const question = page.getByTestId("ai-message-use");
  await expect(question).toContainText("相手がえらんだAIサービス");
  expect(await stored()).toEqual([false, false]);
  await question.getByRole("button", { name: "いいよ" }).click();
  const toggle = page.getByRole("switch", { name: "AI に自分のメッセージなどを使ってもいい" });
  await expect(toggle).toBeChecked();
  expect(await stored()).toEqual([true, true]);
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  expect(await stored()).toEqual([false, true]);

  // The AI settings page is one row away.
  await page.goto("/settings");
  await openSettingsRow(page, "features", /AIアシスト/);
  await expect(page).toHaveURL(/\/settings\/chat-ai$/);
  await expect(page.getByRole("heading", { name: "AIアシストの設定" })).toBeVisible();
});

test("settings that could not be read say so, and are read again", async ({
  page,
  server,
  me: _me,
}) => {
  const read = "**/api/tokuly.chat.v1.AssistService/GetAssistSettings";
  // A failure of the server: what is refused (403) is not there for the person, and says that.
  await server.route(read, (route) => route.fulfill({ status: 500 }));
  await page.goto("/settings/chat-ai");
  const failed = page.getByRole("main").getByRole("alert");
  await expect(failed).toBeVisible({ timeout: 30_000 });
  await server.unroute(read);
  await failed.getByRole("button").click();
  await expect(failed).toBeHidden();
  await expect(page.getByTestId("ai-recipient").or(page.getByText("🤖"))).toBeVisible();
});
