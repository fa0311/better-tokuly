import type { Page } from "@playwright/test";
import { sql } from "./database";
import { type BotTurn, holdAiProvider, offerStub, startBotStub, withdrawStub } from "./local-ai";
import {
  type Account,
  adminAccount,
  expect as baseExpect,
  befriend,
  createAccount,
  rpc,
  signInAs,
  test,
} from "./support";

// Tokuly Bot asked in a note: its answer is a part of the note, in a place the note has from the start. The "AI" is
// a local stand-in (see `local-ai.ts`).

const expect = baseExpect.configure({ timeout: 30_000 });
test.describe.configure({ timeout: 150_000 });
test.use({ viewport: { width: 360, height: 780 } });

const ASSIST = "tokuly.chat.v1.AssistService";
const NOTES = "tokuly.notes.v1.NoteService";
const SHORT = "駅前のカフェがおすすめだよ☕";
const LONG = "むかしむかし、あるところに、おじいさんとおばあさんがいたよ。".repeat(8).trim();

interface Note {
  id: string;
}

test("a note that mentions Tokuly Bot has the answer in it, and nothing moves when it comes", async ({
  page,
  request,
  me,
}, testInfo) => {
  const shot = (name: string) => page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  const as = async (account: Account, method: string, body: object) =>
    await rpc<{ note: Note; version: string }>(request, `${NOTES}/${method}`, body, account);
  const release = await holdAiProvider();
  const admin = await adminAccount(request);
  // Each answer waits until its place was looked at.
  let give = () => {};
  const stub = await startBotStub(async ({ prompt }: BotTurn) => {
    const question = prompt.split("<question>")[1] ?? "";
    await new Promise<void>((resolve) => {
      give = resolve;
    });
    if (question.includes("こわれて")) return { breaksOff: "とちゅう" };
    return question.includes("ながい") ? LONG : SHORT;
  });
  try {
    await offerStub(request, admin, stub);
    const ren = await createAccount(request, "ren");
    await befriend(request, me, ren);
    for (const account of [me, ren]) {
      const { version } = await as(account, "GetNoteRules", {});
      await as(account, "AgreeToNoteRules", { version });
    }
    const { settings } = await rpc<{ settings: { recipient: object } }>(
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

    const post = async (account: Account, text: string, more: object = {}) =>
      (await as(account, "CreateNote", { text, visibility: "VISIBILITY_FRIENDS", ...more })).note;
    const card = (note: Note) => page.locator(`[data-note-id="${note.id}"]`);
    const answer = (note: Note) => card(note).getByTestId("note-bot-answer");
    const box = async (note: Note) => await card(note).boundingBox();

    await post(ren, "きょうの放課後なにする？");
    await signInAs(page, me);
    await page.goto("/notes");
    await expect(page.getByTestId("note").first()).toBeVisible();

    // Written in the composer, it has the place of its answer from the first time it is shown.
    let asks = 0;
    const ask = async (text: string): Promise<Note> => {
      const note = await post(me, text);
      await page.reload();
      await expect(answer(note)).toContainText("答えを考えてるよ");
      await expect.poll(() => stub.requests.length).toBe(++asks);
      return note;
    };
    const settled = async (note: Note, name: string, says: string | RegExp) => {
      await shot(`timeline-${name}-asked`);
      const before = await box(note);
      give();
      await expect(answer(note)).toContainText(says);
      expect((await box(note))?.height).toBe(before?.height);
      await shot(`timeline-${name}`);
    };
    const short = await ask("@tokuly_bot 駅でおすすめある？");
    await settled(short, "answered", SHORT);
    await expect(answer(short).getByRole("button")).toBeHidden();
    await expect(answer(short).getByTestId("bot-badge")).toBeVisible();

    // Shown to more people it is asked again, in the same place, which its author is told where they change that.
    await card(short).getByRole("button", { name: "メニュー" }).click();
    await page.getByRole("menuitem", { name: "公開範囲を変える" }).click();
    const audiences = page.getByRole("dialog", { name: "公開範囲を変える" });
    await expect(audiences.getByTestId("bot-asked-again")).toBeVisible();
    await audiences.getByRole("radio", { name: /^フォロワー/ }).click();
    await shot("audience");
    const height = (await box(short))?.height;
    await audiences.getByRole("button", { name: "変更する" }).click();
    await expect(audiences).toBeHidden();
    await expect(answer(short)).toContainText("答えを考えてるよ");
    expect((await box(short))?.height).toBe(height);
    await expect.poll(() => stub.requests.length).toBe(++asks);
    give();
    await expect(answer(short)).toContainText(SHORT);

    const broken = await ask("@tokuly_bot こわれてみて");
    await settled(broken, "failed", "答えられなかったよ");
    await expect(answer(broken)).toContainText("AIサービスから答えがこなかったよ");
    await expect(answer(broken)).not.toContainText("とちゅう");

    const long = await ask("@tokuly_bot ながいはなしして");
    await settled(long, "long", "むかしむかし");
    const folded = await box(long);
    await answer(long).getByRole("button", { name: "もっと見る" }).click();
    expect((await box(long))?.height).toBeGreaterThan(folded?.height ?? 0);
    // The notes below make room for it.
    await expect
      .poll(async () => {
        const [open, below] = [await box(long), await box(broken)];
        return open && below ? below.y - (open.y + open.height) : undefined;
      })
      .toBeGreaterThanOrEqual(0);
    await shot("timeline-long-open");
    await answer(long).getByRole("button", { name: "とじる" }).click();
    expect((await box(long))?.height).toBe(folded?.height);

    // In its thread, a friend's note above that they did not allow an AI to read is left out, and the asker told.
    const above = await post(ren, "ひみつのはなしなんだけど", { visibility: "VISIBILITY_PUBLIC" });
    await page.goto(`/notes/${above.id}`);
    const reply = page.getByTestId("reply-box").getByRole("textbox");
    await reply.fill("@tokuly_bot どう思う？");
    await page.getByRole("button", { name: "返信を送る" }).click();
    const asked = page.getByTestId("note").filter({ hasText: "どう思う？" });
    await expect(asked.getByTestId("note-bot-answer")).toContainText("答えを考えてるよ");
    await asked.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(page.getByText("返信したよ！")).toBeHidden();
    await expect.poll(() => stub.requests.length).toBe(++asks);
    await shot("thread-asked");
    give();
    await expect(asked.getByTestId("note-bot-answer")).toContainText(SHORT);
    await expect(asked.getByTestId("note-bot-answer")).toContainText("見てないノートがあるよ");
    await shot("thread-answered");
    const sent = JSON.stringify(stub.requests.at(-1)?.body ?? {});
    expect(sent).toContain("どう思う？");
    for (const kept of ["ひみつのはなし", me.handle, ren.handle]) expect(sent).not.toContain(kept);

    // Somebody else reads the answer, not why another failed or what was left out.
    const theirs = await page
      .context()
      .browser()
      ?.newContext({
        viewport: page.viewportSize() ?? undefined,
        locale: "ja-JP",
      });
    if (!theirs) throw new Error("no browser");
    const reader = await theirs.newPage();
    await signInAs(reader, ren);
    await reader.goto(`/notes/${broken.id}`);
    await expect(reader.getByTestId("note-bot-answer")).toContainText("答えられなかったよ");
    await expect(reader.getByTestId("note-bot-answer")).not.toContainText("AIサービス");
    await reader.screenshot({ path: testInfo.outputPath("thread-failed-for-others.png") });
    await theirs.close();
  } finally {
    give();
    await withdrawStub(request, admin);
    await stub.close();
    await release();
  }
});

test("an answer taken back while the hour is used up says so in the place it had", async ({
  page,
  request,
  me,
}, testInfo) => {
  const release = await holdAiProvider();
  const admin = await adminAccount(request);
  // The stack of the tests has no limits: what the server keeps when there is none left is written instead.
  let give = () => {};
  let asked = 0;
  const stub = await startBotStub(async () => {
    if (++asked > 1) {
      await new Promise<void>((resolve) => {
        give = resolve;
      });
    }
    return SHORT;
  });
  try {
    await offerStub(request, admin, stub);
    const call = async <T>(method: string, body: object) => await rpc<T>(request, method, body, me);
    const { version } = await call<{ version: string }>(`${NOTES}/GetNoteRules`, {});
    await call(`${NOTES}/AgreeToNoteRules`, { version });
    const { settings } = await call<{ settings: { recipient: object } }>(
      `${ASSIST}/GetAssistSettings`,
      {},
    );
    const agreed = { enabled: true, agreedRecipient: settings.recipient, agreedWording: 7 };
    await call(`${ASSIST}/SetBotEnabled`, agreed);

    const ask = async (text: string) => {
      const body = { text, visibility: "VISIBILITY_FRIENDS" };
      return (await call<{ note: Note }>(`${NOTES}/CreateNote`, body)).note;
    };
    const failure = async (note: Note): Promise<string | undefined> => {
      type Asked = { note: { botAnswer: { state: string; failure?: string } } };
      let answer: Asked["note"]["botAnswer"] | undefined;
      await expect
        .poll(async () => {
          answer = (await call<Asked>(`${NOTES}/GetNote`, { noteId: note.id })).note.botAnswer;
          return answer.state;
        })
        .not.toBe("NOTE_ANSWER_STATE_ASKED");
      return answer?.failure;
    };
    const note = await ask("@tokuly_bot 駅でおすすめある？");
    expect(await failure(note)).toBeUndefined();
    await signInAs(page, me);
    await page.goto(`/notes/${note.id}`);
    const card = page.locator(`[data-note-id="${note.id}"]`);
    const answer = card.getByTestId("note-bot-answer");
    await expect(answer).toContainText(SHORT);
    const height = (await answer.boundingBox())?.height;
    await page.screenshot({ path: testInfo.outputPath("before-taken-back.png") });
    await card.getByRole("button", { name: "メニュー" }).click();
    await page.getByRole("menuitem", { name: "公開範囲を変える" }).click();
    const audiences = page.getByRole("dialog", { name: "公開範囲を変える" });
    await audiences.getByRole("radio", { name: /^フォロワー/ }).click();
    await audiences.getByRole("button", { name: "変更する" }).click();
    await expect(answer).toContainText("答えを考えてるよ");
    await expect.poll(() => asked).toBe(2);
    const used = sql(
      `UPDATE note_answers SET state = 3, failure = 5 WHERE note_id = '${note.id}' AND taken_back RETURNING state`,
    );
    expect(used).toContain("3");
    await page.reload();
    await expect(answer).toContainText("前の答えは消したよ");
    await expect(answer).not.toContainText(SHORT);
    await expect(audiences).toBeHidden();
    expect((await answer.boundingBox())?.height).toBe(height);
    // All of it is seen.
    const words = answer.locator("[aria-live]");
    expect(await words.evaluate((box) => box.scrollHeight - box.clientHeight)).toBe(0);
    await page.screenshot({ path: testInfo.outputPath("taken-back.png") });
  } finally {
    give();
    await withdrawStub(request, admin);
    await stub.close();
    await release();
  }
});

/** The composer for a new note. */
const writing = (page: Page) =>
  page.getByTestId("composer").getByRole("textbox", { name: "今何してる？" });

test("the composer tells the writer alone that Tokuly Bot will not answer them", async ({
  page,
  request,
  me,
}, testInfo) => {
  const release = await holdAiProvider();
  const admin = await adminAccount(request);
  const stub = await startBotStub(() => SHORT);
  try {
    await offerStub(request, admin, stub);
    const { version } = await rpc<{ version: string }>(request, `${NOTES}/GetNoteRules`, {}, me);
    await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
    await page.goto("/notes");
    await page.getByRole("button", { name: "ノートを書く" }).first().click();
    // It completes like anybody's.
    await writing(page).pressSequentially("@tokuly_b");
    await page.getByRole("option", { name: /Tokuly Bot/ }).click();
    await expect(writing(page)).toHaveValue(/^@tokuly_bot /);
    await writing(page).fill("@tokuly_bot おすすめは？");
    const hint = page.getByTestId("bot-mention-hint");
    await expect(hint).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("composer-hint.png") });
    await hint.getByRole("button").click();
    const agree = page.getByRole("button", { name: "わかった、話す" });
    await expect(page.getByText("返信先のノート")).toBeVisible();
    await agree.click({ trial: true });
    await page.screenshot({ path: testInfo.outputPath("composer-question.png") });
    await agree.click();
    await expect(hint).toBeHidden();
    await expect(writing(page)).toHaveValue("@tokuly_bot おすすめは？");
  } finally {
    await withdrawStub(request, admin);
    await stub.close();
    await release();
  }
});
