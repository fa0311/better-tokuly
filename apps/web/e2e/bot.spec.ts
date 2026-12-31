import type { Page } from "@playwright/test";
import { holdAnswers } from "./answers";
import {
  type BotReply,
  type BotTurn,
  holdAiProvider,
  offerStub,
  type Stub,
  startBotStub,
  withdrawStub,
} from "./local-ai";
import { keepAsIs } from "./media";
import { discPicture } from "./pictures";
import { createSubject, createTerm } from "./school";
import {
  type Account,
  adminAccount,
  atRest,
  expect as baseExpect,
  befriend,
  createAccount,
  rpc,
  signInAs,
  test,
} from "./support";

// Tokuly Bot: talked to in its own conversation and mentioned in a group. Its
// "AI" is a local stand-in on the operator's network (see `local-ai.ts`); the
// bot answers through the job worker, a moment after the message.

const expect = baseExpect.configure({ timeout: 30_000 });
test.describe.configure({ timeout: 150_000 });

const ASSIST = "tokuly.chat.v1.AssistService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

/** What the stand-in says as the bot; everything else it is not asked here. */
const BOT_ANSWER = "駅前のカフェ、めっちゃおすすめだよ☕✨";
/**
 * The stand-in's answers. A question with 予定 calls `my_plans` when the bot
 * offers it, and then says where the first plan is; one with 時間割 does the
 * same with `my_timetable` and the first class, one with どこにいる with
 * `friends_on_map` and everyone on it.
 */
function answers({ prompt, tools, toolResult }: BotTurn): string | { call: string } {
  if (toolResult !== undefined) {
    const { plans, days, friends } = JSON.parse(toolResult) as {
      plans?: { place?: string }[];
      days?: { classes?: { period: string; subject: string }[] }[];
      friends?: { friend: string; area?: string }[];
    };
    if (friends)
      return friends.length === 0
        ? "地図にはだれも見えないよ"
        : friends.map(({ friend, area }) => `${friend}は${area}あたりにいるよ！`).join("");
    if (days) {
      const first = days.flatMap((day) => day.classes ?? [])[0];
      return `最初の授業は${first?.subject ?? "わからない"}だよ！`;
    }
    return `集合は${plans?.[0]?.place ?? "わからない"}だよ！`;
  }
  const question = prompt.split("<question>")[1] ?? "";
  if (question.includes("予定") && tools.includes("my_plans")) return { call: "my_plans" };
  if (question.includes("時間割") && tools.includes("my_timetable"))
    return { call: "my_timetable" };
  if (question.includes("どこにいる") && tools.includes("friends_on_map"))
    return { call: "friends_on_map" };
  return BOT_ANSWER;
}

/** Answers the question who may receive what the bot is asked. */
const agree = (page: Page) => page.getByRole("button", { name: "わかった、話す" }).click();

const composer = (page: Page) => page.getByRole("textbox", { name: "メッセージを入力" });

async function send(page: Page, text: string): Promise<void> {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "送信", exact: true }).click();
}

/** Holds the server's AI provider for one test, pointed at a stand-in. */
async function withBot(
  request: Parameters<typeof adminAccount>[0],
  run: (stub: Stub, admin: Account) => Promise<void>,
  { says = answers, pace }: { says?: (turn: BotTurn) => BotReply; pace?: number } = {},
): Promise<void> {
  const release = await holdAiProvider();
  const admin = await adminAccount(request);
  const stub = await startBotStub(says, pace);
  try {
    await offerStub(request, admin, stub);
    await run(stub, admin);
  } finally {
    await withdrawStub(request, admin);
    await stub.close();
    await release();
  }
}

test("Tokuly Bot is found from a new chat, answers in its conversation, and can be switched off", async ({
  page,
  request,
  me,
  server,
}, testInfo) => {
  await withBot(request, async (stub) => {
    await page.goto("/chat");
    await page.getByRole("button", { name: "新しいチャット" }).click();
    await page.getByTestId("talk-to-bot").click();
    // The question stays until the server has kept the agreement.
    const said = await holdAnswers(server, "tokuly.chat.v1.AssistService/SetBotEnabled");
    await agree(page);
    await expect.poll(said.held).toBe(1);
    const yes = page.getByRole("button", { name: "わかった、話す" });
    await expect(yes).toHaveAttribute("aria-busy", "true");
    await said.release();
    await expect(yes).toHaveCount(0);

    // Its conversation opens, the name carrying the bot badge.
    await expect(page.getByTestId("conversation-title")).toHaveText(/^Tokuly Bot/);
    await expect(page.locator("header").getByTestId("bot-badge")).toBeVisible();
    await send(page, "渋谷でおすすめのカフェある？");
    await expect(page.getByTestId("message").filter({ hasText: BOT_ANSWER })).toBeVisible();
    // What the stand-in got: the question, without the asker's name or handle.
    const sent = JSON.stringify(stub.requests.at(-1)?.body ?? {});
    expect(sent).toContain("渋谷でおすすめのカフェある？");
    expect(sent).not.toContain(me.handle);
    await page.screenshot({ path: testInfo.outputPath("bot-direct.png") });

    // Switched off in the AI settings: the conversation says so and can switch it on again.
    await page.goto("/settings/chat-ai");
    const section = page.getByTestId("bot-settings");
    const toggle = section.getByRole("switch", { name: "Tokuly Bot と話す" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await page.goBack();
    await expect(page.getByTestId("bot-off")).toBeVisible();
    await page.getByTestId("bot-off").getByRole("button", { name: "オンにする" }).click();
    await agree(page);
    await expect(page.getByTestId("bot-off")).toBeHidden();
  });
});

/** Slow enough to look on: about nine seconds. */
const LONG = "むかしむかし、あるところに、おじいさんとおばあさんがいたよ。".repeat(8);

test("an answer appears as it is written, whoever asked stops it, and one that breaks off says so", async ({
  page,
  request,
  me: _me,
}, testInfo) => {
  const says = ({ prompt }: BotTurn): BotReply =>
    prompt.split("<question>")[1]?.includes("切れる") ? { breaksOff: "えっとね、それは" } : LONG;
  await withBot(
    request,
    async () => {
      await page.goto("/chat");
      await page.getByRole("button", { name: "新しいチャット" }).click();
      await page.getByTestId("talk-to-bot").click();
      await agree(page);
      await send(page, "むかしばなしして");
      const answer = page.getByTestId("message").filter({ has: page.getByTestId("answer-meta") });
      const stop = answer.getByTestId("stop-answer");
      await expect(stop).toBeVisible();
      const words = async () => (await answer.locator("p[dir=auto]").innerText()).length;
      const before = await words();
      await expect.poll(words).toBeGreaterThan(before + 8);
      await page.screenshot({ path: testInfo.outputPath("answer-writing.png") });
      const width = (await answer.getByTestId("answer-meta").boundingBox())?.width;
      await stop.click();
      await expect(answer.getByTestId("answer-cut-short")).toHaveText("とめた");
      const stopped = await words();
      expect(stopped).toBeLessThan(LONG.length);
      expect((await answer.getByTestId("answer-meta").boundingBox())?.width).toBe(width);
      await page.screenshot({ path: testInfo.outputPath("answer-stopped.png") });

      // The same from a read alone.
      await page.reload();
      await expect(answer.getByTestId("answer-cut-short")).toHaveText("とめた");
      expect(await words()).toBe(stopped);

      await send(page, "とちゅうで切れる話");
      const broken = answer.filter({ hasText: "えっとね、それは" });
      await expect(broken.getByTestId("answer-cut-short")).toHaveText("途中まで");
      await page.screenshot({ path: testInfo.outputPath("answer-interrupted.png") });
    },
    { says, pace: 150 },
  );
});

test("nothing moves above an answer that grows while somebody reads further up", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(
    request,
    async () => {
      const aoi = await createAccount(request, "aoi");
      await befriend(request, me, aoi);
      const { settings } = await rpc<{ settings: { bot: { id: string } } }>(
        request,
        `${ASSIST}/GetAssistSettings`,
        {},
        me,
      );
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        `${CONVERSATIONS}/CreateGroup`,
        { name: "放課後メンバー", memberIds: [aoi.userId] },
        me,
      );
      await rpc(
        request,
        `${CONVERSATIONS}/AddMembers`,
        { conversationId: conversation.id, userIds: [settings.bot.id] },
        me,
      );
      for (let count = 1; count <= 25; count++)
        await rpc(
          request,
          "tokuly.chat.v1.MessageService/SendMessage",
          {
            conversationId: conversation.id,
            clientId: crypto.randomUUID(),
            text: `${count}ばんめ`,
          },
          count % 2 ? aoi : me,
        );
      await page.goto(`/chat/${conversation.id}`);
      await composer(page).fill("@tokuly_bot むかしばなしして");
      await page.getByTestId("bot-mention-hint").getByRole("button", { name: "確認する" }).click();
      await agree(page);
      await expect(page.getByTestId("bot-mention-hint")).toBeHidden();
      await send(page, "@tokuly_bot むかしばなしして");
      const answer = page.getByTestId("message").filter({ has: page.getByTestId("answer-meta") });
      await expect(answer.getByTestId("stop-answer")).toBeVisible();

      await page.getByTestId("message-list").hover();
      await page.mouse.wheel(0, -900);
      const read = page.getByTestId("message").filter({ hasText: "10ばんめ" });
      await expect(read).toBeInViewport();
      await page.waitForTimeout(400);
      const top = async () => Math.round((await read.boundingBox())?.y ?? 0);
      const at = await top();
      const seen = new Set<number>();
      for (let look = 0; look < 25; look++) {
        seen.add(await top());
        await page.waitForTimeout(200);
      }
      expect([...seen]).toEqual([at]);
      await page.screenshot({ path: testInfo.outputPath("answer-elsewhere.png") });
    },
    { says: () => LONG, pace: 150 },
  );
});

test("Tokuly Bot looks at the picture it is shown, and says when its AI service cannot", async ({
  page,
  request,
  me,
}, testInfo) => {
  let sees = true;
  await withBot(
    request,
    async (stub) => {
      await page.goto("/chat");
      await page.getByRole("button", { name: "新しいチャット" }).click();
      await page.getByTestId("talk-to-bot").click();
      await expect(page.getByRole("dialog").getByText("写真をつけて聞いたり")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("bot-consent.png") });
      await agree(page);

      const show = async (text: string) => {
        await page.getByTestId("photo-input").setInputFiles(discPicture("flower.png"));
        await keepAsIs(page);
        await expect(page.getByTestId("attachment-chip")).toHaveCount(1);
        await send(page, text);
      };
      const answers = page.getByTestId("message");
      await show("この花の名前わかる？");
      await expect(answers.filter({ hasText: "写真は1枚だね！" })).toBeVisible();
      expect(JSON.stringify(stub.requests)).not.toContain(me.handle);
      await page.screenshot({ path: testInfo.outputPath("bot-picture.png") });

      sees = false;
      await show("じゃあこれは？");
      await expect(answers.filter({ hasText: "写真を見られないんだ" })).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("bot-picture-unseen.png") });
    },
    {
      says: ({ prompt, pictures }) => {
        if (pictures > 0 && !sees) return { refuses: "this model does not support image input" };
        if (pictures > 0) return `写真は${pictures}枚だね！`;
        return prompt.includes("the AI service the asker chose cannot look at pictures")
          ? "ごめん、いま選んでるAIは写真を見られないんだ"
          : BOT_ANSWER;
      },
    },
  );
});

test("in a group, Tokuly Bot answers when mentioned", async ({ page, request, me }, testInfo) => {
  await withBot(request, async () => {
    const aoi = await createAccount(request, "aoi");
    await befriend(request, me, aoi);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/CreateGroup`,
      { name: "放課後メンバー", memberIds: [aoi.userId] },
      me,
    );
    const { settings } = await rpc<{ settings: { bot: { id: string } } }>(
      request,
      `${ASSIST}/GetAssistSettings`,
      {},
      me,
    );

    // Invited from the member list, without being anybody's friend.
    await page.goto(`/chat/${conversation.id}`);
    await page.getByRole("button", { name: "放課後メンバーのトーク情報" }).click();
    await page.getByRole("button", { name: "Tokuly Bot を招待" }).click();
    await expect(
      page.getByTestId("member-row").filter({ hasText: "Tokuly Bot" }).getByTestId("bot-badge"),
    ).toBeVisible();
    const members = await rpc<{ members: { user: { account: { id: string } } }[] }>(
      request,
      `${CONVERSATIONS}/ListMembers`,
      { conversationId: conversation.id },
      me,
    );
    expect(members.members.map((member) => member.user.account.id)).toContain(settings.bot.id);

    // Before their first mention is sent, the writer is asked who may receive it.
    await page.goto(`/chat/${conversation.id}`);
    await composer(page).fill("@tokuly_bot 放課後どこ行く？");
    await page.getByTestId("bot-mention-hint").getByRole("button", { name: "確認する" }).click();
    await agree(page);
    await expect(page.getByTestId("bot-mention-hint")).toBeHidden();
    await send(page, "@tokuly_bot 放課後どこ行く？");
    const answer = page.getByTestId("message").filter({ hasText: BOT_ANSWER });
    await expect(answer).toBeVisible();
    await expect(answer.getByTestId("bot-badge")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("bot-group.png") });
  });
});

test("who was left out of what the bot read is asked there, and the asker is told", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(request, async (stub) => {
    const aoi = await createAccount(request, "aoi");
    await befriend(request, me, aoi);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/CreateGroup`,
      { name: "放課後メンバー", memberIds: [aoi.userId] },
      me,
    );
    const { settings } = await rpc<{ settings: { bot: { id: string }; recipient: object } }>(
      request,
      `${ASSIST}/GetAssistSettings`,
      {},
      me,
    );
    await rpc(
      request,
      `${ASSIST}/SetBotEnabled`,
      { enabled: true, agreedRecipient: settings.recipient, agreedWording: 7 },
      me,
    );
    await rpc(
      request,
      `${CONVERSATIONS}/AddMembers`,
      { conversationId: conversation.id, userIds: [settings.bot.id] },
      me,
    );
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, clientId: crypto.randomUUID(), text: "あおいの秘密" },
      aoi,
    );

    // Aoi has the conversation open; nothing is asked before an AI was.
    const context = await page
      .context()
      .browser()
      ?.newContext({
        baseURL: testInfo.project.use.baseURL,
        locale: "ja-JP",
        viewport: page.viewportSize() ?? undefined,
      });
    if (!context) throw new Error("no browser");
    try {
      const theirs = await context.newPage();
      await signInAs(theirs, aoi);
      await theirs.goto(`/chat/${conversation.id}`);
      await expect(theirs.getByTestId("message").getByText("あおいの秘密")).toBeVisible();
      await expect(theirs.getByTestId("ai-left-out")).toHaveCount(0);

      await page.goto(`/chat/${conversation.id}`);
      await send(page, "@tokuly_bot 放課後どこ行く？");
      const answer = page.getByTestId("message").filter({ hasText: BOT_ANSWER });
      await expect(answer.getByTestId("bot-left-out")).toBeVisible();
      expect(JSON.stringify(stub.requests.at(-1)?.body ?? {})).not.toContain("あおいの秘密");
      await expect(page.getByTestId("ai-left-out")).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath("bot-left-out-asker.png") });

      const line = theirs.getByTestId("ai-left-out");
      await expect(line).toBeVisible();
      // It lies over the list without covering a message, in a conversation of a few lines too.
      const lineBox = await line.boundingBox();
      const said = await theirs.getByTestId("message").getByText("あおいの秘密").boundingBox();
      if (!lineBox || !said) throw new Error("not on screen");
      expect(said.y).toBeGreaterThanOrEqual(lineBox.y + lineBox.height);
      await expect(theirs.getByTestId("bot-left-out")).toHaveCount(0);
      await theirs.screenshot({ path: testInfo.outputPath("bot-left-out-asked.png") });
      // Closed without an answer it can be opened again.
      await line.click();
      const question = theirs.getByTestId("ai-left-out-question");
      await expect(question).toContainText("相手がえらんだAIサービス");
      await theirs.keyboard.press("Escape");
      await expect(question).toBeHidden();
      await line.click();
      await expect(question).toBeVisible();
      await theirs.screenshot({ path: testInfo.outputPath("bot-left-out-question.png") });
      await theirs.getByRole("button", { name: "あとで" }).click();
      await expect(question).toBeHidden();
      await expect(line).toHaveCount(0);
      await theirs.reload();
      await expect(theirs.getByTestId("message").getByText("あおいの秘密")).toBeVisible();
      await expect(line).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
});

test("with the person's leave, Tokuly Bot answers from their plans in its conversation", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(request, async (stub) => {
    const tomorrow = new Date(Date.now() + 24 * 3600_000).toISOString();
    await rpc(
      request,
      "tokuly.plans.v1.PlanService/CreatePlan",
      {
        title: "カラオケ",
        time: { startAt: tomorrow, timeZone: "Asia/Tokyo" },
        place: { name: "渋谷駅 ハチ公前" },
      },
      me,
    );

    // Off until the person turns it on, in the AI settings.
    await page.goto("/settings/chat-ai");
    const toggle = page
      .getByTestId("bot-settings")
      .getByRole("switch", { name: "自分の予定を見ていい" });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await expect(toggle).toBeChecked();
    await toggle.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("bot-plans-setting.png") });

    await page
      .getByTestId("bot-settings")
      .getByRole("button", { name: "Tokuly Bot に話しかける" })
      .click();
    await agree(page);
    await expect(page.getByTestId("conversation-title")).toHaveText(/^Tokuly Bot/);
    await send(page, "明日の予定の集合どこだっけ？");
    await expect(
      page.getByTestId("message").filter({ hasText: "集合は渋谷駅 ハチ公前だよ！" }),
    ).toBeVisible();
    // The first plan earned a badge, whose card may lie over the conversation.
    const badge = page.getByRole("button", { name: "とじる" });
    if (await badge.isVisible()) await badge.click();
    await page.screenshot({ path: testInfo.outputPath("bot-plans-answer.png") });
    // The bot looked, and what it sent stayed nameless.
    const sent = JSON.stringify(stub.requests.at(-1)?.body ?? {});
    expect(sent).toContain("カラオケ");
    expect(sent).not.toContain(me.handle);
  });
});

test("with the person's leave, Tokuly Bot answers from their timetable, and not before", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(request, async (stub) => {
    const subjectId = await createSubject(request, me, "数学ⅠA");
    await createTerm(request, me, { name: "後期", subjectId, periods: [1, 2] });

    await page.goto("/settings/chat-ai");
    const section = page.getByTestId("bot-settings");
    await section.getByRole("button", { name: "Tokuly Bot に話しかける" }).click();
    // What is agreed to names the timetable, all of it in view once the sheet has come up.
    const agreement = page.getByRole("dialog");
    await expect(agreement).toContainText("時間割");
    await atRest(agreement);
    await page.screenshot({ path: testInfo.outputPath("bot-agreement.png") });
    await agree(page);
    await send(page, "明日の時間割おしえて");
    await expect(page.getByTestId("message").filter({ hasText: BOT_ANSWER })).toBeVisible();
    expect(JSON.stringify(stub.requests.at(-1)?.body ?? {})).not.toContain("数学ⅠA");

    await page.goto("/settings/chat-ai");
    const toggle = section.getByRole("switch", { name: "時間割を見ていい" });
    await expect(toggle).not.toBeChecked();
    // Turned on in place: no row of the settings moves.
    await toggle.scrollIntoViewIfNeeded();
    const before = await section.boundingBox();
    await toggle.click();
    await expect(toggle).toBeChecked();
    expect(await section.boundingBox()).toEqual(before);
    await page.screenshot({ path: testInfo.outputPath("bot-timetable-setting.png") });

    await section.getByRole("button", { name: "Tokuly Bot に話しかける" }).click();
    await expect(page.getByTestId("conversation-title")).toHaveText(/^Tokuly Bot/);
    await send(page, "明日の時間割、もう一回おしえて");
    await expect(
      page.getByTestId("message").filter({ hasText: "最初の授業は数学ⅠAだよ！" }),
    ).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("bot-timetable-answer.png") });
    expect(JSON.stringify(stub.requests.at(-1)?.body ?? {})).not.toContain(me.handle);
  });
});

test("with the person's leave, Tokuly Bot says where friends are who let AI services know, and no coordinates", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(request, async (stub) => {
    // Two friends on my map; only Ren lets an AI see what is hers.
    const ren = await createAccount(request, "Ren");
    const kai = await createAccount(request, "Kai");
    const spot = { lat: 35.68124, lng: 139.76712 };
    for (const friend of [ren, kai]) {
      await befriend(request, me, friend);
      await rpc(
        request,
        "tokuly.geo.v1.LocationService/SetGhostMode",
        { mode: "GHOST_MODE_PRECISE" },
        friend,
      );
      await rpc(
        request,
        "tokuly.geo.v1.LocationService/ReportLocations",
        {
          samples: [{ position: spot, accuracyMeters: 10, recordedAt: new Date().toISOString() }],
        },
        friend,
      );
    }
    await rpc(request, `${ASSIST}/SetAiMessageConsent`, { allow: true, wording: 6 }, ren);

    await page.goto("/settings/chat-ai");
    const section = page.getByTestId("bot-settings");
    const toggle = section.getByRole("switch", { name: "地図を見ていい" });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(toggle).toBeEnabled();
    await toggle.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("bot-map-setting.png") });

    await section.getByRole("button", { name: "Tokuly Bot に話しかける" }).click();
    await agree(page);
    await send(page, "みんなどこにいる？");
    const answer = page.getByTestId("message").filter({ hasText: "あたりにいるよ！" });
    await expect(answer).toBeVisible();
    await expect(answer).toContainText("Ren");
    await page.screenshot({ path: testInfo.outputPath("bot-map-answer.png") });

    const sent = JSON.stringify(stub.requests.at(-1)?.body ?? {});
    expect(sent).toContain("some_left_out");
    for (const kept of ["Kai", "35.68", "139.76", ren.handle, ren.userId])
      expect(sent).not.toContain(kept);
  });
});

test("a chat's members tell Tokuly Bot how to answer there, and see what the others wrote", async ({
  page,
  request,
  me,
}, testInfo) => {
  await withBot(request, async (stub) => {
    const aoi = await createAccount(request, "aoi");
    await befriend(request, me, aoi);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/CreateGroup`,
      { name: "軽音部", memberIds: [aoi.userId] },
      me,
    );
    const { settings } = await rpc<{ settings: { bot: { id: string }; recipient: object } }>(
      request,
      `${ASSIST}/GetAssistSettings`,
      {},
      me,
    );
    await rpc(
      request,
      `${ASSIST}/SetBotEnabled`,
      { enabled: true, agreedRecipient: settings.recipient, agreedWording: 7 },
      me,
    );
    const info = page.getByRole("button", { name: "軽音部のトーク情報" });
    const row = page.getByTestId("bot-instructions");
    await page.goto(`/chat/${conversation.id}`);
    await info.click();
    await expect(page.getByTestId("member-row").first()).toBeVisible();
    await expect(row).toBeHidden();
    await rpc(
      request,
      `${CONVERSATIONS}/AddMembers`,
      { conversationId: conversation.id, userIds: [settings.bot.id] },
      me,
    );

    // In a group, what the person writes goes along when others ask too: they are asked first,
    // and the answer moves neither the field nor the button.
    await row.click();
    const dialog = page.getByRole("dialog", { name: "Tokuly Bot への指示" });
    const field = dialog.getByRole("textbox", { name: "指示" });
    const save = dialog.getByRole("button", { name: "保存" });
    await field.fill("短めに答えて。わたしたちは軽音部だよ");
    await expect(save).toBeDisabled();
    await page.screenshot({ path: testInfo.outputPath("instructions-asked.png") });
    const yes = dialog.getByRole("button", { name: "いいよ" });
    await yes.scrollIntoViewIfNeeded();
    const before = await field.boundingBox();
    await yes.click();
    await expect(save).toBeEnabled();
    expect((await field.boundingBox())?.y).toBe(before?.y);
    await page.screenshot({ path: testInfo.outputPath("instructions-answered.png") });

    // Aoi saved first: theirs is shown, and what the person wrote stays.
    await rpc(request, `${ASSIST}/SetAiMessageConsent`, { allow: true, wording: 6 }, aoi);
    await rpc(
      request,
      `${ASSIST}/SetBotInstructions`,
      { conversationId: conversation.id, text: "関西弁で", revision: "0" },
      aoi,
    );
    await save.click();
    const changed = page.getByRole("dialog", { name: "ほかの人が先に変えたよ" });
    await expect(changed.getByTestId("bot-instructions-now")).toHaveText("関西弁で");
    await page.screenshot({ path: testInfo.outputPath("instructions-changed.png") });
    await changed.getByRole("button", { name: "キャンセル" }).click();
    await expect(field).toHaveValue("短めに答えて。わたしたちは軽音部だよ");
    await field.fill("関西弁で短めに答えて。わたしたちは軽音部だよ");
    await save.click();
    await expect(dialog).toBeHidden();
    await page.screenshot({ path: testInfo.outputPath("instructions-row.png") });

    // The chat says so without repeating it, and the bot gets it with the next question.
    await page.goto(`/chat/${conversation.id}`);
    await expect(page.getByText("Tokuly Botへの指示を変えたよ").last()).toBeVisible();
    await expect(page.getByText("関西弁で短めに")).toHaveCount(0);
    await send(page, "@tokuly_bot 放課後どこ行く？");
    await expect(page.getByTestId("message").filter({ hasText: BOT_ANSWER })).toBeVisible();
    expect(JSON.stringify(stub.requests.at(-1)?.body ?? {})).toContain(
      "関西弁で短めに答えて。わたしたちは軽音部だよ",
    );
    await page.screenshot({ path: testInfo.outputPath("instructions-line.png") });
  });
});

/** A model that keeps what is said with 覚えて, word for word, and knows what it is called. */
function remembers({ prompt, tools, toolResult }: BotTurn): BotReply {
  if (toolResult !== undefined) return "わかった！";
  const question = prompt.split("<question>")[1]?.split("</question>")[0]?.trim() ?? "";
  const words = question.match(/^(.+)、覚えて$/)?.[1];
  if (words && tools.includes("remember")) return { call: "remember", with: { words } };
  const known = prompt.match(/<about_asker>\s*1\. (.+)/)?.[1];
  return known ? `「${known}」だったね` : BOT_ANSWER;
}

test("with the person's leave, Tokuly Bot remembers what they say, and they see and delete it", async ({
  page,
  request,
  me: _me,
}, testInfo) => {
  await withBot(
    request,
    async () => {
      await page.goto("/settings/chat-ai/memory");
      const list = page.getByTestId("bot-memories");
      await expect(list).toContainText("いまはオフだから");
      // It stands in the header, and waits for the leave.
      const write = page.getByRole("button", { name: "自分で書く" });
      await expect(write).toBeDisabled();

      await page.goto("/settings/chat-ai");
      const section = page.getByTestId("bot-settings");
      const toggle = section.getByRole("switch", { name: "自分のことを覚えていい" });
      await expect(toggle).not.toBeChecked();
      await toggle.click();
      await expect(toggle).toBeChecked();
      await toggle.scrollIntoViewIfNeeded();
      await page.screenshot({ path: testInfo.outputPath("bot-memory-setting.png") });
      await section.getByRole("button", { name: "Tokuly Bot に話しかける" }).click();
      await agree(page);

      // The model may keep the words of the asker only: the answer says so, with the way to the list.
      await send(page, "ナッツは食べられない、覚えて");
      const line = page.getByTestId("bot-memory-line");
      await expect(line).toContainText("覚えたよ");
      await page.screenshot({ path: testInfo.outputPath("bot-memory-answer.png") });
      await send(page, "おやつなにがいい？");
      await expect(
        page.getByTestId("message").filter({ hasText: "「ナッツは食べられない」だったね" }),
      ).toBeVisible();
      await line.getByRole("link").click();

      const note = list.getByTestId("bot-memory");
      await expect(note).toHaveCount(1);
      await expect(note.getByRole("link", { name: "言ったメッセージを見る" })).toBeVisible();

      // By hand: about nobody else, and refused in place.
      await write.click();
      const dialog = page.getByRole("dialog");
      const field = dialog.getByRole("textbox", { name: "覚えてほしいこと" });
      await field.fill("@hanako は渋谷にいる");
      await dialog.getByRole("button", { name: "保存する" }).click();
      await expect(dialog).toContainText("ほかの人のことは書けないよ");
      await page.screenshot({ path: testInfo.outputPath("bot-memory-refused.png") });
      await field.fill("はるって呼んで");
      await dialog.getByRole("button", { name: "保存する" }).click();
      await expect(note).toHaveCount(2);
      await page.screenshot({ path: testInfo.outputPath("bot-memory-list.png") });

      await note
        .filter({ hasText: "ナッツ" })
        .getByRole("button", { name: /を消す$/ })
        .click();
      await dialog.getByRole("button", { name: "削除する" }).click();
      await expect(note).toHaveText([/はるって呼んで/]);
      await list.getByRole("button", { name: "ぜんぶ消す" }).click();
      await dialog.getByRole("button", { name: "ぜんぶ消す" }).click();
      await expect(list).toContainText("まだなにも覚えてないよ");
    },
    { says: remembers },
  );
});

test("what was missed in a group is summed up for the reader alone, and can be stopped", async ({
  page,
  request,
  me,
}, testInfo) => {
  const summary = "・土曜の10時に駅の前に集合だよ\n・お昼はみんなで決めるって".repeat(6);
  await withBot(
    request,
    async (stub) => {
      const [aoi, ren] = [await createAccount(request, "aoi"), await createAccount(request, "ren")];
      for (const friend of [aoi, ren]) await befriend(request, me, friend);
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        `${CONVERSATIONS}/CreateGroup`,
        { name: "放課後メンバー", memberIds: [aoi.userId, ren.userId] },
        me,
      );
      await rpc(request, `${ASSIST}/SetAiMessageConsent`, { allow: true, wording: 6 }, aoi);
      const say = (text: string, who: Account) =>
        rpc(
          request,
          "tokuly.chat.v1.MessageService/SendMessage",
          { conversationId: conversation.id, clientId: crypto.randomUUID(), text },
          who,
        );
      for (let index = 0; index < 20; index++) await say(`土曜のはなし その${index}`, aoi);
      await say("れんの秘密", ren);

      await page.goto(`/chat/${conversation.id}`);
      const divider = page.getByTestId("unread-divider");
      const offer = page.getByTestId("summarize-unread");
      await expect(offer).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("summary-offered.png") });
      const before = await divider.boundingBox();
      await offer.click();
      await agree(page);
      const sheet = page.getByTestId("summary");
      await expect(sheet.getByTestId("summary-text")).toContainText("土曜の10時");
      await expect(sheet.getByTestId("summary-left-out")).toBeVisible();
      // As it is laid out: while the dialog slides in, its box on the screen is a rounding error taller.
      const tall = () => sheet.evaluate((element: HTMLElement) => element.offsetHeight);
      const height = await tall();
      await page.screenshot({ path: testInfo.outputPath("summary-writing.png") });
      await sheet.getByRole("button", { name: "とめる" }).click();
      await expect(sheet.getByTestId("summary-state")).toHaveText("とめたよ");
      const stopped = await sheet.getByTestId("summary-text").textContent();
      expect(stopped?.length).toBeLessThan(summary.length);
      expect(await tall()).toBe(height);
      await page.screenshot({ path: testInfo.outputPath("summary-stopped.png") });

      const sent = JSON.stringify(stub.requests.at(-1)?.body ?? {});
      expect(sent).toContain("土曜のはなし その0");
      expect(sent).not.toContain("れんの秘密");
      expect(sent).not.toContain(aoi.handle);

      // Closed, it is gone; nothing in the timeline moved, and nobody has a line of it.
      await sheet.getByRole("button", { name: "閉じる" }).click();
      await expect(sheet).toHaveCount(0);
      expect(await divider.boundingBox()).toEqual(before);
      await expect(page.getByTestId("message").filter({ hasText: "10時に駅" })).toHaveCount(0);
      const theirs = await rpc<{ messages: { text: string }[] }>(
        request,
        "tokuly.chat.v1.MessageService/ListMessages",
        { conversationId: conversation.id },
        ren,
      );
      expect(JSON.stringify(theirs)).not.toContain("集合");
    },
    { says: () => summary, pace: 120 },
  );
});
