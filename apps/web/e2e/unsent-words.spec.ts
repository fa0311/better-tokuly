import { readFileSync, rmSync } from "node:fs";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { chooseFromLibrary, mediaEditor } from "./media";
import { discPicture, uploadPicture } from "./pictures";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  dragDown,
  expect,
  has,
  make,
  needs,
  rpc,
  test,
} from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

// What the person closes over words they typed, or work they made, asks before it is lost, in the one place
// a followed link asks too (`src/lib/unsent.ts`).

const question = (page: Page) => page.getByRole("dialog", { name: "とちゅうのまま閉じる？" });
const keep = (page: Page) => question(page).getByRole("button", { name: "つづける" });
const discard = (page: Page) => question(page).getByRole("button", { name: "消して閉じる" });

const WAYS: Record<string, (page: Page, dialog: Locator) => Promise<unknown>> = {
  Escape: (page) => page.keyboard.press("Escape"),
  "the X": (_page, dialog) => dialog.getByRole("button", { name: "閉じる" }).click(),
  "a press outside": (page) => page.mouse.click(8, 8),
  "the back button": (page) => page.goBack(),
  "a drag down": (page, dialog) => dragDown(page, dialog),
};

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

/** Closing over what was made in `dialog` asks each way: kept it is as it was (`as`), given up it is gone. */
async function asksOver(page: Page, dialog: Locator, as: () => Promise<void>) {
  for (const way of [
    "Escape",
    "the X",
    ...(isPhone(page) && has(page, "finger") ? ["a drag down"] : []),
  ]) {
    await WAYS[way]!(page, dialog);
    await keep(page).click();
    await expect(question(page)).toBeHidden();
    // Dragged away and kept, it comes back to its place.
    await atRest(dialog);
    await as();
  }
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

for (const [way, close] of Object.entries(WAYS))
  test(`${way} closes an empty dialog at once, and asks over typed words`, async ({
    page,
    me: _,
  }) => {
    test.skip(way === "a drag down" && !isPhone(page), "only a phone's sheet is dragged");
    if (way === "a drag down") needs(page, "finger");
    await page.goto("/circles");
    const editor = page.getByRole("dialog", { name: "シェア先をつくる" });
    const open = async () => {
      await page.getByRole("main").getByRole("button", { name: "つくる" }).first().click();
      await expect(editor).toBeVisible();
      // Slid in: a press outside is one.
      await atRest(editor);
    };
    const name = editor.getByRole("textbox").first();

    await open();
    await close(page, editor);
    await expect(editor).toBeHidden();
    await expect(question(page)).toHaveCount(0);

    await open();
    await name.click();
    await page.keyboard.type("部活");
    await page.keyboard.press("ArrowLeft");
    await close(page, editor);
    await expect(question(page)).toBeVisible();
    await keep(page).click();
    await expect(question(page)).toBeHidden();
    // Whoever was typing goes on where they were.
    await expect(name).toBeFocused();
    await page.keyboard.type("の");
    await expect(name).toHaveValue("部の活");

    // The same way out of the question is a no as well.
    await close(page, editor);
    await expect(question(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(question(page)).toBeHidden();
    await expect(name).toHaveValue("部の活");

    await close(page, editor);
    await discard(page).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/circles$/);
  });

test("a place that was looked for is work too: closing over it asks, a map only opened does not", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name: "放課後メンバー", memberIds: [friend.userId] },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  const place = page.getByRole("dialog", { name: "位置情報を送る" });
  const open = async () => {
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "位置情報" }).click();
    await expect(place).toBeVisible();
  };
  await open();
  await page.keyboard.press("Escape");
  await expect(place).toBeHidden();

  await open();
  await place.getByRole("button", { name: "場所をさがす" }).click();
  const finder = page.getByTestId("place-finder");
  await finder.getByRole("searchbox").fill("札幌");
  await finder
    .getByRole("listitem")
    .filter({ hasText: "札幌" })
    .first()
    .getByRole("button")
    .first()
    .click();
  await expect(finder).toHaveCount(0);
  await place.getByRole("button", { name: "閉じる" }).click();
  await keep(page).click();
  await expect(page.getByLabel("場所のなまえ")).toHaveValue(/札幌/);
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the note composer keeps words with what was set for them, and asks over the rest", async ({
  page,
  request,
  me,
}) => {
  const { version } = await rpc<{ version: number }>(
    request,
    "tokuly.notes.v1.NoteService/GetNoteRules",
    {},
    me,
  );
  await rpc(request, "tokuly.notes.v1.NoteService/AgreeToNoteRules", { version }, me);
  await page.goto("/notes");
  const composer = page.getByRole("dialog", { name: "ノートを書く" });
  const words = composer.getByRole("textbox").first();
  const warning = composer.getByRole("textbox", { name: "注意書き" });
  const tool = (name: string) => composer.getByRole("button", { name });

  await make(page, "ノートを書く");
  await words.fill("あとで書く");
  await tool("センシティブな内容としてかくす").click();
  await warning.fill("ネタバレ");
  await page.keyboard.press("Escape");
  await expect(composer).toBeHidden();
  await expect(question(page)).toHaveCount(0);
  await expect(page.getByText("下書きに保存したよ", { exact: true })).toBeVisible();

  await make(page, "ノートを書く");
  await expect(words).toHaveValue("あとで書く");
  await expect(warning).toHaveValue("ネタバレ");
  // Thrown away, what was set for them goes with them.
  await tool("すてる").click();
  await expect(words).toHaveValue("");
  await expect(warning).toHaveCount(0);

  await words.fill("どっち？");
  await composer.getByRole("button", { name: "アンケート", exact: true }).click();
  await page.keyboard.press("Escape");
  await keep(page).click();
  await expect(composer.getByRole("button", { name: "アンケートをはずす" })).toBeVisible();

  // Kept on the server, with the poll.
  await page.keyboard.press("Escape");
  await question(page).getByRole("button", { name: "下書き" }).click();
  await expect(composer).toBeHidden();
  const { drafts } = await rpc<{ drafts: { content: { text: string; poll?: object } }[] }>(
    request,
    "tokuly.notes.v1.NoteDraftService/ListDrafts",
    {},
    me,
  );
  expect(drafts).toEqual([
    expect.objectContaining({
      content: expect.objectContaining({ text: "どっち？", poll: expect.anything() }),
    }),
  ]);

  await make(page, "ノートを書く");
  await expect(words).toHaveValue("");
  await words.fill("やめる");
  await composer.getByRole("button", { name: "アンケート", exact: true }).click();
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(composer).toBeHidden();
  await make(page, "ノートを書く");
  await expect(words).toHaveValue("");

  // The name of a place that is still being typed is kept nowhere, so no draft is offered over it. Given up,
  // the note is as it was.
  const naming = page.getByRole("dialog", { name: "場所をつける" });
  const place = naming.getByRole("textbox", { name: "場所のなまえ (例: 渋谷駅)" });
  await words.fill("ついた");
  await tool("場所をつける").click();
  await page.keyboard.press("Escape");
  await expect(naming).toBeHidden();
  await expect(question(page)).toHaveCount(0);
  await tool("場所をつける").click();
  await place.fill("いつもの");
  await page.keyboard.press("Escape");
  await expect(question(page).getByRole("button", { name: "下書き" })).toHaveCount(0);
  await keep(page).click();
  await expect(place).toHaveValue("いつもの");
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(naming).toBeHidden();
  await expect(words).toHaveValue("ついた");
});

test("words for a topic wait in that topic, those of an ordinary note in the composer", async ({
  page,
  request,
  me,
}) => {
  const notes = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${notes}/GetNoteRules`, {}, me);
  await rpc(request, `${notes}/AgreeToNoteRules`, { version }, me);
  const { channel } = await rpc<{ channel: { id: string } }>(
    request,
    "tokuly.notes.v1.NoteChannelService/CreateChannel",
    { name: `e2e 部活 ${me.handle}` },
    me,
  );
  const composer = page.getByTestId("composer");
  const words = composer.getByRole("textbox").first();
  const leave = async (text: string) => {
    await words.fill(text);
    await page.keyboard.press("Escape");
    await expect(composer).toBeHidden();
  };
  const post = page.getByRole("button", { name: "このトピックに投稿" }).first();

  await page.goto(`/notes/channels/${channel.id}`);
  await post.click();
  await expect(words).toHaveValue("");
  await leave("部活の話");

  // 「＋」 of a topic's page writes into the topic too: an ordinary note is made elsewhere.
  await page.goto("/notes");
  await make(page, "ノートを書く");
  await expect(words).toHaveValue("");
  await leave("ただのノート");

  await page.goto(`/notes/channels/${channel.id}`);
  await post.click();
  await expect(words).toHaveValue("部活の話");
  await page.keyboard.press("Escape");
  await expect(composer).toBeHidden();
  await page.goto("/notes");
  await make(page, "ノートを書く");
  await expect(words).toHaveValue("ただのノート");
});

test("what another app shared into a note is asked about, or kept, when the rules are put off", async ({
  page,
  me: _,
}) => {
  /** Shares with the installed app: what its service worker keeps for the share page. */
  const share = async (text: string, file?: { name: string; type: string; bytes: Buffer }) => {
    await page.goto("/map");
    // It runs by then: WebKit keeps a cache of a test only while a page or a worker is there.
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.evaluate(
      async ([text, file]) => {
        const cache = await caches.open("tokuly-shared-in-v1");
        if (file) {
          const bytes = Uint8Array.from(atob(file.bytes), (byte) => byte.charCodeAt(0));
          await cache.put("/__shared-in/file/0", new Response(bytes));
        }
        const files = file ? [{ name: file.name, type: file.type, lastModified: 1 }] : [];
        await cache.put("/__shared-in/meta", new Response(JSON.stringify({ text, files })));
      },
      [text, file && { ...file, bytes: file.bytes.toString("base64") }] as const,
    );
    await page.goto("/share-in");
    await page.getByRole("button", { name: "ノートに書く" }).click();
  };
  const rules = page.getByRole("dialog", { name: "ノートのルール" });
  const later = rules.getByRole("button", { name: "あとで" });

  // A picture and a video are kept nowhere.
  const picture = discPicture("sora.png");
  const video = makeTestVideo("shared", { width: 320, height: 240, seconds: 2 });
  for (const file of [
    { name: picture.name, type: picture.mimeType, bytes: picture.buffer },
    { name: "umi.mp4", type: "video/mp4", bytes: readFileSync(video) },
  ]) {
    await share("", file);
    await later.click();
    await keep(page).click();
    await expect(rules).toBeVisible();
    await later.click();
    await discard(page).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  rmSync(video);

  // Words are kept, and the next ones shared go under them.
  for (const text of ["よんでみて", "これも"]) {
    await share(text);
    await later.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText("下書きに保存したよ", { exact: true })).toBeVisible();
  }
  await make(page, "ノートを書く");
  await rules.getByRole("button", { name: "同意してはじめる" }).click();
  await expect(page.getByTestId("composer").getByRole("textbox").first()).toHaveValue(
    "よんでみて\nこれも",
  );
});

test("what is left at a place keeps its words with what they become, and asks over the rest", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await page.goto("/map");
  const form = page.getByTestId("here-form");
  const words = form.getByRole("textbox", { name: "ひとこと" });
  const kind = (name: string) => form.getByRole("button", { name, exact: true });

  // The rules of notes are not agreed to: the words wait for the next opening all the same.
  await make(page, "チェックイン");
  await kind("ノート").click();
  await words.fill("ベンチの裏");
  await page.keyboard.press("Escape");
  await expect(form).toBeHidden();
  await expect(question(page)).toHaveCount(0);

  await make(page, "チェックイン");
  await expect(words).toHaveValue("ベンチの裏");
  await expect(kind("ノート")).toHaveAttribute("aria-pressed", "true");

  // People are kept nowhere.
  await form.getByRole("button", { name: "えらぶ" }).first().click();
  const picker = page.getByRole("dialog", { name: "いっしょにいる人" });
  await picker.getByText(`@${friend.handle}`).click();
  await picker.getByRole("button", { name: "これでOK" }).click();
  await expect(picker).toHaveCount(0);
  await page.keyboard.press("Escape");
  await keep(page).click();
  await expect(words).toHaveValue("ベンチの裏");
  await page.keyboard.press("Escape");
  await discard(page).click();
  await expect(form).toBeHidden();

  // Given up, nothing of it comes back.
  await make(page, "チェックイン");
  await expect(words).toHaveValue("");
  await expect(kind("ノート")).toHaveAttribute("aria-pressed", "false");
});

test("a stamp's cut-out asks once something is cut, not over the picture as it was chosen", async ({
  page,
  me: _,
}) => {
  await page.goto("/stamps/library?tab=personal");
  const cutout = page.getByRole("dialog", { name: "切り抜く" });
  const open = async () => {
    await page.getByRole("main").getByRole("button", { name: "つくる", exact: true }).click();
    await page.getByTestId("stamp-source").setInputFiles(discPicture("maru.png"));
    await expect(cutout.getByTestId("cutout-stage")).toBeVisible();
    await atRest(cutout);
  };
  await open();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await open();
  await cutout.getByRole("radio", { name: "けす" }).click();
  await cutout.getByTestId("cutout-stage").click();
  const undo = cutout.getByRole("button", { name: "もとに戻す" });
  await expect(undo).toBeEnabled();
  await asksOver(page, cutout, () => expect(undo).toBeEnabled());
});

test("a picture changed in the editor asks, one only looked at does not", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  const editor = mediaEditor(page);
  const crop = editor.getByRole("button", { name: "切りとる" });
  const open = async () => {
    await chooseFromLibrary(
      page,
      async () => {
        await page.getByTestId("composer").getByRole("button", { name: "追加する" }).click();
        await page.getByRole("menuitem", { name: "写真・ファイル" }).click();
      },
      discPicture("maru.png"),
    );
    await expect(crop).toBeVisible();
    await atRest(editor);
  };
  await open();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await open();
  await crop.click();
  await editor.getByRole("button", { name: "回転" }).click();
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor.getByTestId("editor-preview")).toBeVisible();
  await asksOver(page, editor, () => expect(editor.getByTestId("editor-preview")).toBeVisible());
  await expect(page.getByTestId("attachment-chip")).toHaveCount(0);
});

test("subtitles from a file ask, an empty form does not", async ({ page, request, me }) => {
  await makeVideoChannel(request, me, "字幕の部屋");
  const file = makeTestVideo("subtitled", { width: 320, height: 180, seconds: 1 });
  const video = await makeVideo(request, me, file, "字幕まち", {
    publish: false,
    processed: false,
  }).finally(() => rmSync(file));
  await page.goto(`/studio/videos/${video.shortId}`);
  await page.getByRole("tab", { name: "字幕" }).click();
  const form = page.getByRole("dialog");
  const open = async () => {
    await page.getByRole("main").getByRole("button", { name: "字幕を追加" }).click();
    await expect(form.getByLabel("字幕の内容")).toBeVisible();
    await atRest(form);
  };
  await open();
  await page.keyboard.press("Escape");
  await expect(form).toHaveCount(0);

  await open();
  const line = "WEBVTT\n\n00:00:00.000 --> 00:00:30.000\nこんにちは\n";
  await form.getByTestId("subtitle-file").setInputFiles({
    name: "ja.vtt",
    mimeType: "text/vtt",
    buffer: Buffer.from(line),
  });
  // Put there by a file, not typed.
  await expect(form.getByLabel("字幕の内容")).toHaveValue(line);
  await asksOver(page, page.getByRole("dialog").filter({ hasText: "字幕の内容" }), () =>
    expect(form.getByLabel("字幕の内容")).toHaveValue(line),
  );
});

const CHOICES: Record<
  string,
  {
    path: (request: APIRequestContext, me: Account) => Promise<string>;
    open: (page: Page) => Promise<void>;
    title: string;
    /** What is chosen in it, no word typed. */
    choice: (dialog: Locator) => Locator;
    /** A list that opens: what is taken in it. A choice in view is pressed and is on, or off, after it. */
    option?: string;
  }
> = {
  "a plan": {
    path: async (request, me) => {
      const { plan } = await rpc<{ plan: { id: string } }>(
        request,
        "tokuly.plans.v1.PlanService/CreatePlan",
        { title: "カラオケ" },
        me,
      );
      return `/plans/${plan.id}`;
    },
    open: async (page) => {
      await page.getByRole("button", { name: "予定のメニュー" }).click();
      await page.getByRole("menuitem", { name: "編集する" }).click();
    },
    title: "予定を編集",
    choice: (dialog) => dialog.getByRole("radio", { name: "日にちだけ" }),
  },
  "a highlight": {
    path: async (request, me) => {
      const assetId = await uploadPicture(
        request,
        me,
        discPicture("sora.png"),
        "ASSET_PURPOSE_STORY",
      );
      await rpc(
        request,
        "tokuly.notes.v1.StoryService/CreateStory",
        { title: "e2e 夏休み", items: [{ assetId, caption: "" }] },
        me,
      );
      return `/u/${me.handle}`;
    },
    open: (page) =>
      page.getByTestId("highlights").getByRole("button", { name: "新しいハイライト" }).click(),
    title: "新しいハイライト",
    choice: (dialog) => dialog.getByRole("checkbox").first(),
  },
  "a term": {
    path: async () => "/school/timetable",
    open: (page) => page.getByRole("button", { name: "時間割をつくる" }).click(),
    title: "新しい学期",
    choice: (dialog) => dialog.getByRole("switch", { name: /祝日は休みにする/ }),
  },
  "a playlist": {
    path: async (request, me) => {
      const { playlist } = await rpc<{ playlist: { id: string } }>(
        request,
        "tokuly.video.v1.PlaylistService/CreatePlaylist",
        { title: "おさらい", visibility: "VISIBILITY_PRIVATE" },
        me,
      );
      return `/playlist/${playlist.id}`;
    },
    open: async (page) => {
      await page.getByRole("button", { name: "おさらいのメニュー" }).click();
      await page.getByRole("menuitem", { name: "編集する" }).click();
    },
    title: "再生リストを編集",
    choice: (dialog) => dialog.getByTestId("audience-field").getByRole("combobox"),
    option: "みんな",
  },
  "a list": {
    path: async () => "/notes/lists",
    open: (page) => page.getByRole("button", { name: "リストを作ろう！" }).click(),
    title: "リストを作ろう！",
    choice: (dialog) => dialog.getByRole("switch"),
  },
};

for (const [what, { path, open, title, choice, option }] of Object.entries(CHOICES))
  test(`${what} asks over what is only chosen in its editor, not over an untouched one`, async ({
    page,
    request,
    me,
  }) => {
    await page.goto(await path(request, me));
    const editor = page.getByRole("dialog", { name: title });
    await open(page);
    await expect(choice(editor)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(editor).toBeHidden();
    await expect(question(page)).toHaveCount(0);

    await open(page);
    const chosen = choice(editor);
    const before = !option && (await chosen.isChecked());
    await chosen.click();
    if (option) await page.getByRole("option", { name: option }).click();
    await asksOver(page, editor, () =>
      option
        ? expect(chosen).toContainText(option)
        : expect(chosen).toBeChecked({ checked: !before }),
    );
  });

// In a window as wide as a phone and a tablet it is a dialog, in a wider one a column beside the talk.
for (const width of [390, 1000, 1280])
  test(`a group's new name asks before its panel is closed over it, ${width} wide`, async ({
    page,
    request,
    me,
  }) => {
    const friend = await createAccount(request, "friend");
    await befriend(request, me, friend);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/CreateGroup",
      { name: "なかよし", memberIds: [friend.userId] },
      me,
    );
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/chat/${conversation.id}`);
    const docked = width >= 1180;
    const panel = docked ? page.getByTestId("side-panel") : page.getByRole("dialog").first();
    const open = async () => {
      await page.getByRole("button", { name: "なかよしのトーク情報" }).click();
      await panel.getByRole("button", { name: "グループ名を変更" }).click();
    };
    const name = panel.getByRole("textbox", { name: "グループ名" });
    const ways = docked
      ? ["the X"]
      : ["Escape", "the X", ...(width < 640 ? [] : ["a press outside"])];

    // Not over the name as it was.
    await open();
    await expect(name).toHaveValue("なかよし");
    await WAYS["the X"]!(page, panel);
    await expect(panel).toBeHidden();
    await expect(question(page)).toHaveCount(0);

    await open();
    await name.fill("なかよし3人組");
    for (const way of ways) {
      await atRest(panel);
      await WAYS[way]!(page, panel);
      await keep(page).click();
      await expect(question(page)).toBeHidden();
      await expect(name).toHaveValue("なかよし3人組");
    }
    await WAYS["the X"]!(page, panel);
    await discard(page).click();
    await expect(panel).toBeHidden();
  });
