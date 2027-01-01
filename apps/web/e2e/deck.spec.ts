import type { APIRequestContext, Locator, Page, Route } from "@playwright/test";
import { refusedKeepsFocus } from "./keyboard";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  openSettingsRow,
  rpc,
  signInAs,
  test,
} from "./support";

// Each step waits for a column's code and its first page: on a busy machine that takes a while.
test.describe.configure({ timeout: 120_000 });
const expect = baseExpect.configure({ timeout: 20_000 });

const NOTES = "tokuly.notes.v1.NoteService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

/** `as` writes `text` in a conversation. */
async function say(
  request: APIRequestContext,
  as: Account,
  conversationId: string,
  text: string,
): Promise<void> {
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId, clientId: crypto.randomUUID(), text },
    as,
  );
}

/** The columns of the deck, by their names, left to right. */
const columnNames = (page: Page) =>
  page
    .locator("[data-deck-column]")
    .evaluateAll((columns) => columns.map((column) => column.getAttribute("aria-label")));

const column = (page: Page, name: string): Locator =>
  page.locator(`[data-deck-column][aria-label="${name}"]`);

/** A friend of `me` who may post notes. */
async function friendOf(request: APIRequestContext, me: Account): Promise<Account> {
  const friend = await createAccount(request, "deckfriend");
  await befriend(request, me, friend);
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, friend);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, friend);
  return friend;
}

test.describe("on a wide screen", () => {
  test.beforeEach(({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the deck is for wide screens");
    void page;
  });

  test("after a reload new notes wait over the ones that were kept, and nothing moves", async ({
    page,
    request,
    me,
  }) => {
    const friend = await friendOf(request, me);
    const write = (text: string) =>
      rpc(request, `${NOTES}/CreateNote`, { text, visibility: "VISIBILITY_FRIENDS" }, friend);
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      {
        appearanceChange: {
          deck: { enabled: true, columns: [{ id: "home", kind: "notes-home", width: 360 }] },
        },
      },
      me,
    );
    await write("まえからあるノート");
    await page.clock.install();
    await page.goto("/deck");
    const friends = column(page, "ともだち");
    const kept = friends.getByTestId("note").filter({ hasText: "まえからあるノート" });
    await expect(kept).toBeVisible();
    // Longer than a timeline waits before it looks for newer ones, and what is on screen is kept by then.
    await page.clock.fastForward(90_000);
    await page.goto("about:blank");
    await write("るすのあいだのノート");
    await page.goto("/deck");
    await expect(kept).toBeVisible();
    const before = (await kept.boundingBox())?.y;
    const word = friends.getByRole("button", { name: "新しいノート 1件" });
    await expect(word).toBeVisible();
    expect((await kept.boundingBox())?.y).toBe(before);
    await word.click();
    await expect(friends.getByTestId("note").first()).toContainText("るすのあいだのノート");
  });

  test("by the keyboard alone: all notifications marked read in their column keep the focus, refused and read", async ({
    page,
    request,
    me,
    server,
  }) => {
    const other = await createAccount(request, "deckfollower");
    await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: me.userId }, other);
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      {
        appearanceChange: {
          deck: { enabled: true, columns: [{ id: "inbox", kind: "notifications", width: 360 }] },
        },
      },
      me,
    );
    await page.goto("/deck");
    const all = column(page, "お知らせ").getByRole("button", { name: "ぜんぶ既読にする" });
    await expect(all).toBeEnabled();
    await refusedKeepsFocus(page, server, "tokuly.notify.v1.InboxService/MarkRead", all);

    // Read after all: the button has nothing left to do, and the focus stays in the bar of the column.
    await server.unroute("**/api/tokuly.notify.v1.InboxService/MarkRead");
    await page.keyboard.press("Enter");
    await expect(all).toBeDisabled();
    await expect(column(page, "お知らせ").getByRole("tab", { name: "すべて" })).toBeFocused();
  });

  test("the deck is turned on, built and rearranged by keyboard, and stays as it was left", async ({
    page,
    server,
    request,
    me,
  }) => {
    const friend = await friendOf(request, me);
    // The notices of a first friend: the friend, and the badge for it. They come a moment later.
    await expect
      .poll(async () => {
        const inbox = await rpc<{ notifications?: unknown[] }>(
          request,
          "tokuly.notify.v1.InboxService/ListNotifications",
          {},
          me,
        );
        return inbox.notifications?.length;
      })
      .toBe(2);

    // Off until turned on: the rail has no way in yet.
    await page.goto("/settings");
    const rail = page.getByRole("navigation", { name: "main" }).first();
    await expect(rail.getByRole("link", { name: "デッキ" })).toHaveCount(0);
    await openSettingsRow(page, "appearance", /デッキ/);
    const toggle = page.getByRole("switch");
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toBeChecked();
    await rail.getByRole("link", { name: "デッキ" }).click();

    // A first deck: home, notifications and mentions.
    await expect(page.getByRole("heading", { level: 1, name: "デッキ" })).toBeVisible();
    await expect.poll(() => columnNames(page)).toEqual(["ともだち", "お知らせ", "メンション"]);
    await expect(
      column(page, "お知らせ").getByRole("link", { name: /ともだちになったよ！/ }),
    ).toBeVisible();

    // The columns are the app's own views: a friend's mention arrives in both, live.
    await rpc(
      request,
      `${NOTES}/CreateNote`,
      { text: `@${me.handle} デッキに届くかな？`, visibility: "VISIBILITY_FRIENDS" },
      friend,
    );
    await expect(column(page, "メンション").getByText("デッキに届くかな？")).toBeVisible({
      timeout: 30_000,
    });
    // Over the notices that are there it waits behind a word, as in the inbox.
    await column(page, "お知らせ").getByRole("button", { name: "新しいお知らせ 1件" }).click();
    await expect(column(page, "お知らせ").getByText(/デッキに届くかな？/)).toBeVisible();

    // A column added from the command palette lands at the right end, with the focus on it.
    await page.keyboard.press("ControlOrMeta+k");
    const palette = page.getByRole("dialog", { name: "クイック検索" });
    await palette.getByRole("combobox").fill("みんなのノート");
    await expect(
      palette.getByRole("option", { name: /みんなのノート.*デッキに追加/ }),
    ).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect
      .poll(() => columnNames(page))
      .toEqual(["ともだち", "お知らせ", "メンション", "みんなのノート"]);
    await expect(column(page, "みんなのノート")).toBeFocused();
    await expect(palette).toHaveCount(0);

    // A column that asks which one: a hashtag, from the deck's own "add" key.
    await page.keyboard.press("a");
    const dialog = page.getByRole("dialog", { name: "どれを並べる？" });
    await dialog.getByRole("button", { name: "ハッシュタグ" }).click();
    await page.getByRole("textbox", { name: "ハッシュタグ" }).fill("decktest");
    await page.keyboard.press("Enter");
    await expect(column(page, "#decktest")).toBeFocused();

    // Moving between columns and moving them, with the keys only.
    await page.keyboard.press("1");
    await expect(column(page, "ともだち")).toBeFocused();
    await page.keyboard.press("]");
    await expect(column(page, "お知らせ")).toBeFocused();
    await page.keyboard.press("}");
    await expect
      .poll(() => columnNames(page))
      .toEqual(["ともだち", "メンション", "お知らせ", "みんなのノート", "#decktest"]);
    await expect(column(page, "お知らせ")).toBeFocused();
    // The grip moves its column with the arrow keys too.
    await column(page, "#decktest").getByRole("button", { name: "#decktestを移動" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect
      .poll(() => columnNames(page))
      .toEqual(["ともだち", "メンション", "お知らせ", "#decktest", "みんなのノート"]);

    // Removed from its menu (opened with "M"), and back with "undo".
    await page.keyboard.press("5");
    await page.keyboard.press("m");
    await page.getByRole("menuitem", { name: "列をはずす" }).click();
    await expect.poll(() => columnNames(page)).not.toContain("みんなのノート");
    await page.getByRole("button", { name: "もとに戻す" }).click();
    await expect.poll(() => columnNames(page)).toContain("みんなのノート");

    // Wider by keyboard, on the edge between columns.
    const edge = page.getByRole("separator", { name: "メンションの幅" });
    await edge.focus();
    await page.keyboard.press("ArrowRight");
    await expect(edge).toHaveAttribute("aria-valuenow", "400");
    // The account has it, and with it everything before: no save waits behind another.
    await expect
      .poll(async () => {
        const { settings } = await rpc<{
          settings: { appearance: { deck: { columns: { kind: string; width?: number }[] } } };
        }>(request, "tokuly.identity.v1.AccountService/GetSettings", {}, me);
        const { columns } = settings.appearance.deck;
        return columns.find(({ kind }) => kind === "notes-mentions")?.width;
      })
      .toBe(400);

    // From here on nothing reaches the account before the page goes: the save is held on the
    // way, as when the page is reloaded or closed within a save's wait. (The account never has
    // the layout this step ends with.)
    let holding = true;
    let held: Route | undefined;
    await server.route("**/UpdateSettings", (route) => {
      if (holding) held = route;
      else void route.continue();
    });
    await page.keyboard.press("5");
    await page.keyboard.press("m");
    await page.getByRole("menuitem", { name: "列をはずす" }).click();
    const left = ["ともだち", "メンション", "お知らせ", "#decktest"];
    await expect.poll(() => columnNames(page)).toEqual(left);
    await expect.poll(() => held !== undefined).toBe(true);
    holding = false;

    // After a reload it is as it was left, also once the account's older copy has arrived:
    // this one is saved to the account instead.
    const asLeft = async () => {
      await expect.poll(() => columnNames(page)).toEqual(left);
      await expect(page.getByRole("separator", { name: "メンションの幅" })).toHaveAttribute(
        "aria-valuenow",
        "400",
      );
    };
    const arrived = page.waitForResponse((response) => response.url().endsWith("/GetSettings"));
    const resaved = page.waitForResponse((response) => response.url().endsWith("/UpdateSettings"), {
      timeout: 10_000,
    });
    await page.reload();
    // The held save never arrives: the page it came from is gone.
    await held?.abort().catch(() => {});
    await arrived;
    await resaved;
    await asLeft();

    // The layout is the account's: read from it again, it is the same.
    const read = page.waitForResponse((response) => response.url().endsWith("/GetSettings"));
    await page.reload();
    await read;
    await asLeft();
  });

  test("the field a dialog's next step brings keeps the focus on a device that draws late", async ({
    page,
    request,
    me,
  }) => {
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      {
        appearanceChange: {
          deck: { enabled: true, columns: [{ id: "home", kind: "notes-home", width: 360 }] },
        },
      },
      me,
    );
    // Once told to, every frame comes this much later.
    const LATE_MS = 400;
    await page.addInitScript((ms) => {
      const next = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) =>
        document.documentElement.dataset.late
          ? window.setTimeout(() => next(callback), ms)
          : next(callback);
    }, LATE_MS);
    await page.goto("/deck");
    await expect(column(page, "ともだち")).toBeVisible();
    await page.keyboard.press("a");
    const kind = page
      .getByRole("dialog", { name: "どれを並べる？" })
      .getByRole("button", { name: "ハッシュタグ" });
    await kind.focus();
    await page.evaluate(() => {
      document.documentElement.dataset.late = "yes";
    });
    // The button pressed goes with its step; the field of the next one has the focus.
    await page.keyboard.press("Enter");
    const field = page.getByRole("textbox", { name: "ハッシュタグ" });
    await expect(field).toBeFocused();
    // Frames asked for before the field came have been drawn by now.
    await page.evaluate(() => new Promise((drawn) => requestAnimationFrame(drawn)));
    await expect(field).toBeFocused();
    await page.keyboard.type("decktest");
    await page.keyboard.press("Enter");
    await expect(column(page, "#decktest")).toBeVisible();
  });

  test("a note and a profile open inside the column, and the column goes back to its timeline", async ({
    page,
    request,
    me,
  }) => {
    const friend = await friendOf(request, me);
    await rpc(
      request,
      `${NOTES}/CreateNote`,
      { text: `@${me.handle} 列のなかで開くよ`, visibility: "VISIBILITY_FRIENDS" },
      friend,
    );
    const layout = {
      enabled: true,
      columns: [
        { id: "mentions", kind: "notes-mentions", params: {}, title: "", width: 400 },
        { id: "home", kind: "notes-home", params: {}, title: "", width: 360 },
      ],
    };
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
      `tokuly.deck.${me.userId}`,
      JSON.stringify(layout),
    ] as const);
    await page.goto("/deck");
    const mentions = column(page, "メンション");
    const back = mentions.getByRole("button", { name: "メンションにもどる" });

    // The card opens its note inside the column; the deck stays, and the focus is on the column.
    await mentions.getByText("列のなかで開くよ").click();
    await expect(mentions.getByRole("heading", { level: 1, name: "ノート" })).toBeVisible();
    await expect(back).toBeVisible();
    await expect(mentions).toBeFocused();
    await expect(page).toHaveURL(/\/deck$/);
    await expect.poll(() => columnNames(page)).toEqual(["メンション", "ともだち"]);

    // A link inside it (the author) opens there too, on top.
    // (The timeline stays laid out under it, hidden, so only the visible link counts.)
    await mentions
      .locator(`a[href="/u/${friend.handle}"]`)
      .filter({ visible: true })
      .first()
      .click();
    await expect(
      mentions.getByText(`@${friend.handle}`).filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(mentions.getByRole("heading", { level: 1, name: "ノート" })).toHaveCount(0);
    await expect(page).toHaveURL(/\/deck$/);

    // Back one page with the header's button, then out with Escape.
    await back.click();
    await expect(mentions.getByRole("heading", { level: 1, name: "ノート" })).toBeVisible();
    await expect(mentions).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(back).toHaveCount(0);
    await expect(mentions.getByText("列のなかで開くよ")).toBeVisible();
    await expect(page).toHaveURL(/\/deck$/);
  });

  test("nothing in a column moves or is cut: its header as a page opens, a note's actions at any width", async ({
    page,
    request,
    me,
  }) => {
    const friend = await friendOf(request, me);
    await rpc(
      request,
      `${NOTES}/CreateNote`,
      { text: "せまい列のノート", visibility: "VISIBILITY_FRIENDS" },
      friend,
    );
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      {
        appearanceChange: {
          deck: { enabled: true, columns: [{ id: "home", kind: "notes-home", width: 360 }] },
        },
      },
      me,
    );
    await page.goto("/deck");
    const home = column(page, "ともだち");
    const note = home.getByTestId("note");
    const last = note.getByRole("button", { name: "保存する" });
    /** How far the last action stands inside its card. */
    const inside = async () => {
      const [card, action] = [await note.boundingBox(), await last.boundingBox()];
      return card && action ? card.x + card.width - (action.x + action.width) : -1;
    };
    await expect(last).toBeVisible();
    expect(await inside()).toBeGreaterThanOrEqual(0);
    const edge = page.getByRole("separator", { name: "ともだちの幅" });
    await edge.press("Home");
    await expect(edge).toHaveAttribute("aria-valuenow", "320");
    expect(await inside()).toBeGreaterThanOrEqual(0);

    /** Where the header's name and its controls stand; each control has 44 px. */
    const header = () =>
      Promise.all(
        [
          home.getByRole("heading", { level: 3, name: "ともだち" }),
          home.getByRole("button", { name: "ともだちを移動" }),
          home.getByRole("button", { name: "ともだちのメニュー" }),
        ].map((part) => part.boundingBox()),
      );
    const before = await header();
    for (const box of before.slice(1)) expect(box).toMatchObject({ width: 44, height: 44 });
    await note.getByText("せまい列のノート").click();
    const back = home.getByRole("button", { name: "ともだちにもどる" });
    await expect(back).toBeVisible();
    expect(await back.boundingBox()).toMatchObject({ width: 44, height: 44 });
    expect(await header()).toEqual(before);
  });

  test("a list made while adding a column is the column", async ({ page, request, me }) => {
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      {
        appearanceChange: {
          deck: { enabled: true, columns: [{ id: "home", kind: "notes-home", width: 360 }] },
        },
      },
      me,
    );
    await page.goto("/deck");
    await expect(column(page, "ともだち")).toBeVisible();
    await page.keyboard.press("a");
    await page.getByRole("dialog").getByRole("button", { name: "リスト" }).click();
    await page.getByTestId("nothing-noteLists").getByRole("button").click();
    await page.getByRole("textbox", { name: "名前" }).fill("推しの列");
    await page.keyboard.press("Enter");
    await expect.poll(() => columnNames(page)).toEqual(["ともだち", "推しの列"]);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(column(page, "推しの列")).toBeFocused();
    await expect(page).toHaveURL(/\/deck$/);
  });

  test("the settings this browser kept from before a change do not bring the old deck back", async ({
    page,
    server,
    request,
    me,
  }) => {
    const service = "tokuly.identity.v1.AccountService";
    const columns = ["notes-home", "notes-mentions"].map((kind) => ({
      id: kind,
      kind,
      width: 360,
    }));
    await rpc(
      request,
      `${service}/UpdateSettings`,
      { appearanceChange: { deck: { enabled: true, columns } } },
      me,
    );
    await page.goto("/deck");
    await expect.poll(() => columnNames(page)).toEqual(["ともだち", "メンション"]);
    // The settings are kept in this browser every few seconds; the page goes before the next time.
    const kept = () =>
      page.evaluate(
        () =>
          new Promise<string>((resolve, reject) => {
            const open = indexedDB.open("tokuly-kept");
            open.onerror = () => reject(open.error);
            open.onsuccess = () => {
              const read = open.result.transaction("kept").objectStore("kept").get("queries");
              read.onerror = () => reject(read.error);
              read.onsuccess = () => {
                open.result.close();
                resolve(read.result?.text ?? "");
              };
            };
          }),
      );
    await expect.poll(kept).toContain("notes-mentions");
    await page.evaluate(() => {
      IDBObjectStore.prototype.put = function put() {
        return this.get("queries");
      };
    });
    const saved = page.waitForResponse((response) => response.url().endsWith("/UpdateSettings"));
    await page.keyboard.press("1");
    await expect(column(page, "ともだち")).toBeFocused();
    await page.keyboard.press("}");
    await saved;

    // Every order the page draws from its first frame on, with the server's copy held back.
    await server.route("**/GetSettings", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.addInitScript(() => {
      const seen = new Set<string>();
      Object.assign(window, { seen });
      const look = () => {
        const names = [...document.querySelectorAll("[data-deck-column]")].map((each) =>
          each.getAttribute("aria-label"),
        );
        if (names.length > 0) seen.add(names.join());
        requestAnimationFrame(look);
      };
      look();
    });
    const read = page.waitForResponse((response) => response.url().endsWith("/GetSettings"));
    await page.reload();
    await read;
    await expect(column(page, "ともだち").getByTestId("nothing-notesHome")).toBeVisible();
    const orders = await page.evaluate(() => [
      ...(window as unknown as { seen: Set<string> }).seen,
    ]);
    expect(orders).toEqual(["メンション,ともだち"]);
  });

  test("a change whose save the server never got is saved after a reload, not undone", async ({
    page,
    server,
    request,
    me,
  }) => {
    const service = "tokuly.identity.v1.AccountService";
    const columns = [
      { id: "home", kind: "notes-home", width: 360 },
      { id: "mentions", kind: "notes-mentions", width: 360 },
    ];
    await rpc(
      request,
      `${service}/UpdateSettings`,
      { appearanceChange: { deck: { enabled: true, columns } } },
      me,
    );
    /** How many columns the account has. */
    const onAccount = async () => {
      const { settings } = await rpc<{
        settings: { appearance: { deck: { columns: unknown[] } } };
      }>(request, `${service}/GetSettings`, {}, me);
      return settings.appearance.deck.columns.length;
    };
    await page.goto("/deck");
    await expect.poll(() => columnNames(page)).toEqual(["ともだち", "メンション"]);

    // The save goes nowhere, and the page stays long enough to keep its settings in the browser.
    // (The route stays: taking it away would let the held save through.)
    let lost = true;
    await server.route("**/UpdateSettings", async (route) => {
      if (!lost) await route.continue();
    });
    await page.keyboard.press("2");
    await page.keyboard.press("m");
    await page.getByRole("menuitem", { name: "列をはずす" }).click();
    await expect.poll(() => columnNames(page)).toEqual(["ともだち"]);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise<boolean>((resolve, reject) => {
              const opening = indexedDB.open("tokuly-kept");
              opening.onerror = () => reject(opening.error);
              opening.onsuccess = () => {
                const read = opening.result.transaction("kept").objectStore("kept").get("queries");
                read.onerror = () => reject(read.error);
                read.onsuccess = () => {
                  opening.result.close();
                  const text: string = read.result?.text ?? "";
                  resolve(text.includes("notes-home") && !text.includes("notes-mentions"));
                };
              };
            }),
        ),
      )
      .toBe(true);
    expect(await onAccount()).toBe(2);

    // The next page has what the browser kept well before the account's own copy.
    let answer = () => {};
    const asked = new Promise<void>((resolve) => {
      answer = resolve;
    });
    await server.route("**/GetSettings", async (route) => {
      await asked;
      await route.continue();
    });
    lost = false;
    await page.reload();
    await expect.poll(() => columnNames(page)).toEqual(["ともだち"]);
    await expect.poll(onAccount).toBe(1);
    answer();
    await expect.poll(() => columnNames(page)).toEqual(["ともだち"]);
  });

  test("two conversations side by side are both being read: what arrives in either is not unread", async ({
    page,
    request,
    me,
  }) => {
    // Two friends, a conversation with each, and a deck of the two side by side.
    const conversations: string[] = [];
    const friends: Account[] = [];
    for (const name of ["aoi", "ren"]) {
      const friend = await createAccount(request, name);
      await befriend(request, me, friend);
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        `${CONVERSATIONS}/OpenDirect`,
        { userId: friend.userId },
        me,
      );
      await say(request, friend, conversation.id, `${name}だよ`);
      friends.push(friend);
      conversations.push(conversation.id);
    }
    const layout = {
      enabled: true,
      columns: conversations.map((conversationId, index) => ({
        id: `chat-${index}`,
        kind: "chat-conversation",
        params: { conversationId },
        title: "",
        width: 360,
      })),
    };
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
      `tokuly.deck.${me.userId}`,
      JSON.stringify(layout),
    ] as const);
    await page.goto("/deck");
    const columns = page.locator("[data-deck-column]");
    await expect(columns.nth(0).getByText("aoiだよ")).toBeVisible();
    await expect(columns.nth(1).getByText("renだよ")).toBeVisible();

    // The columns read what was there.
    await expect
      .poll(async () => {
        const counts = await rpc<{ unread?: { badge?: number } }>(
          request,
          `${CONVERSATIONS}/GetUnreadCounts`,
          {},
          me,
        );
        return counts.unread?.badge ?? 0;
      })
      .toBe(0);
    const badge = page.locator('nav[aria-label="main"] a[href="/chat"]').first();
    await expect(badge).not.toContainText(/\d/);
    // From here on the chat entry must never show a count, not even for a moment: neither the app's
    // own count nor the server's totals (asked before a column has marked its message read).
    await badge.evaluate((link) => {
      const seen = window as unknown as { countShown?: string };
      new MutationObserver(() => {
        if (/\d/.test(link.textContent ?? "")) seen.countShown = link.textContent ?? "";
      }).observe(link, { subtree: true, childList: true, characterData: true });
    });

    // A message in each column: each column reads its own as it comes.
    await say(request, friends[1] as Account, conversations[1] as string, "右の列にとどいた？");
    await expect(columns.nth(1).getByText("右の列にとどいた？")).toBeVisible();
    await say(request, friends[0] as Account, conversations[0] as string, "左の列にも！");
    await expect(columns.nth(0).getByText("左の列にも！")).toBeVisible();
    await page.waitForTimeout(1_500);
    expect(
      await page.evaluate(() => (window as { countShown?: string }).countShown),
    ).toBeUndefined();
  });

  test("a conversation column scrolled out of view reads nothing until it is scrolled back", async ({
    page,
    request,
    me,
  }) => {
    const friend = await createAccount(request, "aoi");
    await befriend(request, me, friend);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/OpenDirect`,
      { userId: friend.userId },
      me,
    );
    const unread = async () =>
      (
        await rpc<{ unread?: { badge?: number } }>(
          request,
          `${CONVERSATIONS}/GetUnreadCounts`,
          {},
          me,
        )
      ).unread?.badge ?? 0;
    // Four timelines fill the window; the conversation stands to their right, out of view.
    const fillers = ["notes-home", "notes-global", "notes-mentions", "notifications"];
    const layout = {
      enabled: true,
      columns: [
        ...fillers.map((kind) => ({ id: kind, kind, params: {}, title: "", width: 360 })),
        {
          id: "chat",
          kind: "chat-conversation",
          params: { conversationId: conversation.id },
          title: "",
          width: 360,
        },
      ],
    };
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
      `tokuly.deck.${me.userId}`,
      JSON.stringify(layout),
    ] as const);
    await page.goto("/deck");
    const chat = page.locator('[data-deck-column="chat"]');
    await expect(chat).toBeAttached();
    await expect(chat).not.toBeInViewport({ ratio: 0.5 });

    await say(request, friend, conversation.id, "見えてないよね？");
    await expect(chat.getByText("見えてないよね？")).toBeAttached();
    await page.waitForTimeout(1_500);
    expect(await unread()).toBe(1);

    // In view, it is read.
    await chat.scrollIntoViewIfNeeded();
    await expect(chat).toBeInViewport({ ratio: 0.5 });
    await expect.poll(unread).toBe(0);
  });

  test("the same conversation in two columns stays open for the other person while one scrolls away", async ({
    page,
    request,
    me,
    browser,
  }, testInfo) => {
    const friend = await createAccount(request, "aoi");
    await befriend(request, me, friend);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/OpenDirect`,
      { userId: friend.userId },
      me,
    );
    // The conversation twice, then two timelines: scrolled to the last, the first column leaves.
    const chat = (id: string) => ({
      id,
      kind: "chat-conversation",
      params: { conversationId: conversation.id },
      title: "",
      width: 360,
    });
    const filler = (kind: string) => ({ id: kind, kind, params: {}, title: "", width: 360 });
    const layout = {
      enabled: true,
      columns: [chat("left"), chat("right"), filler("notes-home"), filler("notes-global")],
    };
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
      `tokuly.deck.${me.userId}`,
      JSON.stringify(layout),
    ] as const);
    await page.goto("/deck");
    const left = page.locator('[data-deck-column="left"]');
    const right = page.locator('[data-deck-column="right"]');
    await expect(left).toBeInViewport({ ratio: 0.5 });
    await expect(right).toBeInViewport({ ratio: 0.5 });

    // The other person sees the conversation is open here.
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      locale: "ja-JP",
      viewport: testInfo.project.use.viewport,
    });
    const theirs = await context.newPage();
    await signInAs(theirs, friend);
    await theirs.goto(`/chat/${conversation.id}`);
    const subtitle = theirs.getByTestId("conversation-subtitle");
    await expect(subtitle).toHaveText("いまトークを見てるよ");

    // One column scrolls away; the other still shows it, so it stays open.
    await page.locator('[data-deck-column="notes-global"]').scrollIntoViewIfNeeded();
    await expect(left).not.toBeInViewport({ ratio: 0.5 });
    await expect(right).toBeInViewport({ ratio: 0.5 });
    await theirs.waitForTimeout(2_000);
    await expect(subtitle).toHaveText("いまトークを見てるよ");
    await context.close();
  });

  test("a note linked in a chat message opens inside the conversation's column; another site in a new tab", async ({
    page,
    request,
    me,
  }) => {
    const friend = await friendOf(request, me);
    const { note } = await rpc<{ note: { id: string } }>(
      request,
      `${NOTES}/CreateNote`,
      { text: "メッセージから開くノート", visibility: "VISIBILITY_FRIENDS" },
      friend,
    );
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/OpenDirect`,
      { userId: friend.userId },
      me,
    );
    const layout = {
      enabled: true,
      columns: [
        {
          id: "chat",
          kind: "chat-conversation",
          params: { conversationId: conversation.id },
          title: "",
          width: 400,
        },
      ],
    };
    await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [
      `tokuly.deck.${me.userId}`,
      JSON.stringify(layout),
    ] as const);
    await page.context().route("https://example.com/**", (route) => route.fulfill({ body: "ok" }));
    await page.goto("/deck");
    const origin = new URL(page.url()).origin;
    await say(
      request,
      friend,
      conversation.id,
      `これ見て ${origin}/notes/${note.id} と https://example.com/ と ${origin}/map`,
    );
    const chat = page.locator('[data-deck-column="chat"]');

    // Another site: a new tab, the deck stays.
    const external = chat.getByRole("link", { name: "https://example.com/" });
    await expect(external).toHaveAttribute("target", "_blank");
    const popup = page.waitForEvent("popup");
    await external.click();
    await (await popup).close();
    await expect(page).toHaveURL(/\/deck$/);

    // With Ctrl or Cmd held, the browser's: the note in a new tab, the deck stays.
    const noteLink = chat.getByRole("link", { name: `${origin}/notes/${note.id}` });
    // (A tab opened in the background is the context's, not a popup of this page.)
    const opened = page.context().waitForEvent("page");
    await noteLink.click({ modifiers: ["ControlOrMeta"] });
    const tab = await opened;
    await tab.waitForURL(`**/notes/${note.id}`);
    await tab.close();
    await expect(page).toHaveURL(/\/deck$/);

    // A page of this app the column cannot show: a new tab too, not the whole app away from the deck.
    const mapTab = page.waitForEvent("popup");
    await chat.getByRole("link", { name: `${origin}/map` }).click();
    const mapPage = await mapTab;
    await mapPage.waitForURL("**/map");
    await mapPage.close();
    await expect(page).toHaveURL(/\/deck$/);

    // A note of this app: inside the column, the deck stays.
    await noteLink.click();
    await expect(chat.getByRole("heading", { level: 1, name: "ノート" })).toBeVisible();
    // (The card under the message says the same words: the page of the note itself is meant.)
    await expect(chat.getByTestId("note").getByText("メッセージから開くノート")).toBeVisible();
    await expect(page).toHaveURL(/\/deck$/);
  });
});

test.describe("on a phone", () => {
  test.beforeEach(({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone", "phones keep the normal app");
    void page;
  });

  test("the deck is not offered", async ({ page, me: _me }) => {
    await page.goto("/settings/group/appearance");
    await expect(page.getByRole("link", { name: /^見た目/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /デッキ/ })).toHaveCount(0);

    await page.goto("/deck");
    await expect(page.getByText("デッキは広い画面向けだよ")).toBeVisible();
    await expect(page.locator("[data-deck-column]")).toHaveCount(0);
  });
});
