import type { Locator, Page } from "@playwright/test";
import {
  adminAccount,
  atRest,
  befriend,
  createAccount,
  createButton,
  dragDown,
  expect,
  has,
  make,
  needs,
  pressFocused,
  rpc,
  shareHere,
  signInAs,
  tabKey,
  test,
} from "./support";

// Every overlay closes by a tap outside it, Escape, its close control, the back button (without
// leaving the page under it) and, as a sheet on a phone, by being dragged down
// (`docs/develop/ui.md`, "Sheets, dialogs and menus").

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

/** A tap on what is behind the overlay, near the top of the screen. */
async function tapOutside(page: Page): Promise<void> {
  const viewport = page.viewportSize()!;
  // A toast (such as the first XP of the day) sits at the top of a phone, above the backdrop.
  await expect(page.locator("[data-sonner-toast]")).toHaveCount(0, { timeout: 15_000 });
  if (isPhone(page)) await page.touchscreen.tap(viewport.width / 2, 40);
  else await page.mouse.click(viewport.width - 20, viewport.height / 2);
}

async function openTimeZoneDialog(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "変える", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "タイムゾーンをえらぶ" });
  await expect(dialog).toBeVisible();
  // Entering: the sheet is still moving until its transition ends.
  await page.waitForTimeout(400);
  return dialog;
}

test("a dialog closes every way, and back never leaves the page under it", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings");
  await page.goto("/settings/account");
  const dialog = () => page.getByRole("dialog", { name: "タイムゾーンをえらぶ" });

  await openTimeZoneDialog(page);
  await dialog().getByRole("button", { name: "閉じる", exact: true }).click();
  await expect(dialog()).toBeHidden();

  await openTimeZoneDialog(page);
  await page.keyboard.press("Escape");
  await expect(dialog()).toBeHidden();

  await openTimeZoneDialog(page);
  await tapOutside(page);
  await expect(dialog()).toBeHidden();

  if (isPhone(page) && has(page, "finger")) {
    const sheet = await openTimeZoneDialog(page);
    await dragDown(page, sheet);
    await expect(dialog()).toBeHidden();
  }

  await openTimeZoneDialog(page);
  await page.goBack();
  await expect(dialog()).toBeHidden();
  await expect(page).toHaveURL(/\/settings\/account$/);
  await expect(page.getByRole("button", { name: "変える", exact: true })).toBeVisible();

  // None of the closes left an entry behind: one back press leaves the page.
  await page.goBack();
  await expect(page).toHaveURL(/\/settings$/);
});

test("an open dialog keeps its form and what was typed across the phone width, and the next one takes the new form", async ({
  page,
  me: _,
}) => {
  const grabber = (dialog: Locator) => dialog.locator("[data-sheet-grabber]");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings/account");
  const dialog = await openTimeZoneDialog(page);
  await expect(grabber(dialog)).toBeVisible();
  const search = dialog.getByRole("searchbox", { name: /都市名でさがす/ });
  await search.fill("Tok");
  const element = await search.elementHandle();

  // Turned to a wide screen and back while open: the same sheet, the same field, the same text.
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(dialog).toBeVisible();
  await expect(grabber(dialog)).toBeVisible();
  expect(await element?.evaluate((input) => input.isConnected)).toBe(true);
  await expect(search).toHaveValue("Tok");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toHaveValue("Tok");
  expect(await element?.evaluate((input) => input.isConnected)).toBe(true);

  // Closed and opened again on a wide screen: a centred dialog.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: 1024, height: 768 });
  await openTimeZoneDialog(page);
  await expect(dialog).toBeVisible();
  await expect(grabber(dialog)).toHaveCount(0);
});

test("a reload closes the dialog that was open, and one back press then leaves the page", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings");
  await page.goto("/settings/account");
  await openTimeZoneDialog(page);
  await page.reload();
  await expect(page.getByRole("button", { name: "変える", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // The dialog's entry is still there; the press that lands on it goes on to the page before.
  await page.goBack();
  await expect(page).toHaveURL(/\/settings$/);
});

// Closing an overlay and navigating in the same moment ends on the new page, with the page the
// overlay was opened on right under it (#1493).

test("a menu item that navigates ends on its page, one back press from the menu's page", async ({
  page,
  me: _,
}) => {
  await page.goto("/notes");
  await page.goto("/watch");
  await createButton(page).click();
  await page.getByRole("menuitem", { name: "配信する" }).click();
  await expect(page).toHaveURL(/\/studio\/live\/new$/);
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/watch$/);
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);
});

test("a link inside a dialog ends on its page, one back press from the dialog's page", async ({
  page,
  me: _,
}) => {
  await page.goto("/notes");
  await page.goto("/me");
  await expect(page.getByTestId("me-hub")).toBeVisible();
  await page.keyboard.press("ControlOrMeta+k");
  const palette = page.getByRole("dialog", { name: "クイック検索" });
  await expect(palette).toBeVisible();
  await palette.getByRole("link", { name: "さがすページを開く" }).click();
  await expect(page).toHaveURL(/\/search$/);
  await expect(palette).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/me$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);
});

test("Escape and then a link, or a new address, end on the new page", async ({ page, me: _ }) => {
  await page.goto("/notes");
  await page.goto("/watch");
  const trigger = createButton(page);
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "チャット", exact: true }).click();
  await expect(page).toHaveURL(/\/chat$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/watch$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);

  await page.goto("/watch");
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/me");
  await expect(page).toHaveURL(/\/me$/);
  await expect(page.getByTestId("me-hub")).toBeVisible();
});

for (const [what, { at, opener, dialog: name, words, main, opens }] of Object.entries({
  "the place of a note": {
    at: "/notes",
    opener: "場所をつける",
    dialog: "場所をつける",
    words: "ひみつ基地",
    main: "タグづけ",
    opens: false,
  },
  "an audience": {
    at: "/circles",
    opener: "つくる",
    dialog: "シェア先をつくる",
    words: "部活",
    main: "つくる！",
    opens: true,
  },
}))
  test(`${what}: a dialog whose field takes the focus gives it back to what opened it`, async ({
    page,
    me,
    request,
  }) => {
    const notes = "tokuly.notes.v1.NoteService";
    const { version } = await rpc<{ version: number }>(request, `${notes}/GetNoteRules`, {}, me);
    await rpc(request, `${notes}/AgreeToNoteRules`, { version }, me);
    await page.goto(at);
    if (at === "/notes") {
      await make(page, "ノートを書く");
      // The note itself takes the focus as it opens.
      await atRest(page.getByRole("dialog"));
      await expect(page.getByRole("dialog").getByRole("textbox").first()).toBeFocused();
    }
    const button = page
      .getByRole(at === "/notes" ? "dialog" : "main")
      .getByRole("button", { name: opener, exact: true })
      .first();
    const dialog = page.getByRole("dialog", { name, exact: true });
    const field = dialog.getByRole("textbox").first();
    const open = async (how: "Enter" | "click") => {
      if (how === "click") await pressFocused(button);
      else {
        await button.focus();
        await page.keyboard.press("Enter");
      }
      await expect(field).toBeFocused();
      await atRest(dialog);
    };

    await open("Enter");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();

    await open("Enter");
    await dialog.getByRole("button", { name: "閉じる", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();

    await open("click");
    await field.fill(words);
    await dialog.getByRole("button", { name: main, exact: true }).click();
    await expect(dialog).toBeHidden();
    // What was made opens, and its page has no such button: nothing to give the focus back to.
    if (opens) await expect(page.getByRole("heading", { name: words, level: 1 })).toBeVisible();
    else await expect(button).toBeFocused();
  });

test("a menu that only just fits under its button stays there as the pointer goes to it", async ({
  page,
  me: _,
  request,
}) => {
  test.skip(isPhone(page), "a sheet on a phone");
  const other = await createAccount(request, "other");
  await page.goto(`/u/${other.handle}`);
  const more = page.getByTestId("profile-more");
  await expect(more).toBeVisible();
  await atRest(more);
  const menu = page.getByRole("menu");
  await more.click();
  await atRest(menu);
  const list = (await menu.boundingBox())!;
  const button = (await more.boundingBox())!;
  expect(list.y).toBeGreaterThan(button.y);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  // 6 px under the menu is what it needs: with the button a hair lower it would go above it.
  await page.setViewportSize({ width: 1280, height: Math.round(list.y + list.height) + 6 });
  await more.click();
  await atRest(menu);
  // Every place it has from here on, frame by frame.
  await menu.evaluate((element) => {
    const seen = new Set<number>();
    Object.assign(window, { seen });
    const look = () => {
      if (!element.isConnected) return;
      seen.add(Math.round(element.getBoundingClientRect().y));
      requestAnimationFrame(look);
    };
    look();
  });
  for (let turn = 0; turn < 3; turn++) {
    await more.hover({ force: true });
    await page.waitForTimeout(200);
    await page.getByRole("menuitem").last().hover();
    await page.waitForTimeout(200);
  }
  expect(
    await page.evaluate(() => [...(window as unknown as { seen: Set<number> }).seen]),
  ).toHaveLength(1);
});

test("a menu closes by a tap outside, Escape and back", async ({ page, me: _ }) => {
  await page.goto("/notes");
  await page.goto("/watch");
  const trigger = createButton(page);
  const menu = page.getByRole("menu");

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  // The header is full of controls: the tap goes to the page's title.
  const title = await page.getByRole("heading", { level: 1, name: "みる" }).boundingBox();
  await trigger.click();
  await expect(menu).toBeVisible();
  if (isPhone(page)) await page.touchscreen.tap(title!.x + 10, title!.y + title!.height / 2);
  else await page.mouse.click(title!.x + 10, title!.y + title!.height / 2);
  await expect(menu).toBeHidden();

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/watch$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);
});

test("on a phone a menu and a select are sheets, named and dragged down", async ({
  page,
  me: _,
}) => {
  test.skip(!isPhone(page), "a wide screen anchors them to their button");
  needs(page, "finger");
  await page.goto("/watch");
  await createButton(page).click();
  const menu = page.getByRole("dialog", { name: "つくる" });
  await expect(menu.getByRole("menuitem").first()).toBeVisible();
  // It has slid up to stand on the bottom edge.
  await expect
    .poll(async () => {
      const box = await menu.boundingBox();
      return box && Math.round(box.y + box.height);
    })
    .toBe(page.viewportSize()?.height);
  await dragDown(page, menu);
  await expect(menu).toBeHidden();

  await page.goto("/settings/account");
  await page.getByRole("combobox", { name: "ことば" }).click();
  const list = page.getByRole("dialog", { name: "ことば" });
  await expect(list.getByRole("option", { name: "デバイスに合わせる（日本語）" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await dragDown(page, list);
  await expect(list).toBeHidden();
  await expect(page.getByRole("combobox", { name: "ことば" })).toContainText("日本語");
});

test("a sheet counts a drag from where the finger went down, however few moves the page hears of it", async ({
  page,
  me: _,
}) => {
  test.skip(!isPhone(page), "a wide screen anchors the list to its button");
  needs(page, "finger");
  await page.goto("/settings/account");
  const list = page.getByRole("dialog", { name: "ことば" });
  const cdp = await page.context().newCDPSession(page);
  /** A drag down whose moves reached the page as one, as they do when it is busy. */
  const drag = async (by: (height: number) => number, ms: number) => {
    await page.getByRole("combobox", { name: "ことば" }).click();
    // Standing still, and nothing over the spot (a toast).
    await list.hover({ trial: true });
    await expect(page.locator("[data-sonner-toast]")).toHaveCount(0, { timeout: 15_000 });
    const box = (await list.boundingBox())!;
    const [x, y, start] = [box.x + box.width / 2, box.y + 12, Date.now() / 1000];
    const send = (type: "touchStart" | "touchMove" | "touchEnd", y: number, after: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: Math.round(y), id: 1 }],
        timestamp: start + after / 1000,
      });
    await send("touchStart", y, 0);
    await send("touchMove", y + by(box.height), ms - 16);
    await send("touchEnd", 0, ms);
  };

  // More than half its height, slowly; then a flick of less.
  await drag((height) => height * 0.5 + 30, 1000);
  await expect(list).toBeHidden();
  await drag((height) => height * 0.35, 80);
  await expect(list).toBeHidden();
  // Slow and short, it stays.
  await drag((height) => height * 0.35, 1000);
  await page.waitForTimeout(400);
  await expect(list).toBeVisible();
});

test("a sheet that leaves takes no press from what is under it, until it is gone", async ({
  page,
  me: _,
}) => {
  test.skip(!isPhone(page), "a wide screen has a card in its place");
  await page.goto("/settings/account");
  await page.getByRole("combobox", { name: "ことば" }).click();
  const sheet = page.getByRole("dialog", { name: "ことば" });
  // Standing still.
  await sheet.hover({ trial: true });
  // From the moment it is told to leave, in every frame until it is gone: whether a press in the middle of its
  // place would meet it.
  const watched = await sheet.evaluateHandle((element) => ({
    met: new Promise<boolean[]>((resolve) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const seen: boolean[] = [];
      const look = () => {
        if (!element.isConnected) return resolve(seen);
        const at = document.elementFromPoint(left + width / 2, top + height / 2);
        if (element.hasAttribute("data-closed")) seen.push(element.contains(at));
        requestAnimationFrame(look);
      };
      look();
    }),
  }));
  await page.keyboard.press("Escape");
  const met = await watched.evaluate((it) => it.met);
  expect(met.length).toBeGreaterThan(0);
  expect(met).not.toContain(true);
});

test("a select closes by back without leaving the page", async ({ page, me: _ }) => {
  await page.goto("/settings/account");
  await page.getByRole("combobox", { name: "ことば" }).click();
  const list = page.getByRole("listbox");
  await expect(list).toBeVisible();
  await page.goBack();
  await expect(list).toBeHidden();
  await expect(page).toHaveURL(/\/settings\/account$/);
});

test("a picker closes by a tap outside, Escape, back and dragging down", async ({
  page,
  me: _,
}) => {
  await page.goto("/emoji/my-deck");
  const picker = page.getByTestId("emoji-picker");
  const open = async () => {
    await page.getByRole("button", { name: "追加" }).click();
    await expect(picker).toBeVisible();
    await page.waitForTimeout(400);
  };

  await open();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();

  await open();
  await tapOutside(page);
  await expect(picker).toBeHidden();

  if (isPhone(page) && has(page, "finger")) {
    await open();
    await dragDown(page, picker);
    await expect(picker).toBeHidden();
  }

  await open();
  await page.goBack();
  await expect(picker).toBeHidden();
  await expect(page).toHaveURL(/\/emoji\/my-deck$/);
});

// A phone's keyboard, as the browser gives it to the page (`docs/develop/ui.md`, "The keyboard"): the page is shorter
// (`interactive-widget` of the viewport), or where the browser does not know that, only what is seen of it is.

/** The editor of who can see what, its name in hand. */
async function openCircleEditor(page: Page) {
  await page.goto("/circles");
  await page.getByRole("main").getByRole("button", { name: "つくる" }).first().click();
  const editor = page.getByRole("dialog", { name: "シェア先をつくる" });
  await atRest(editor);
  const name = editor.getByRole("textbox").first();
  await name.click();
  return { editor, name, save: editor.locator("button[type=submit]") };
}

test("over a keyboard a sheet stands whole, and the tabs make way for as long as it is up", async ({
  page,
  me: _,
}) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  const { name, save } = await openCircleEditor(page);
  await expect(page.locator("meta[name=viewport]")).toHaveAttribute(
    "content",
    /interactive-widget=resizes-content/,
  );
  const tabs = page.getByRole("navigation", { name: "main", includeHidden: true }).last();
  await expect(tabs).toBeVisible();
  await page.setViewportSize({ width: 390, height: 430 });
  await expect(name).toBeInViewport({ ratio: 1 });
  await expect(save).toBeInViewport({ ratio: 1 });
  await expect(tabs).toBeHidden();
  // Put away with the field still in hand.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(tabs).toBeVisible();
});

test("over a keyboard the buttons of a form stay in view while its fields scroll", async ({
  page,
  me: _,
}) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  await page.goto("/settings/profile");
  await page.getByRole("button", { name: "設定する" }).first().click();
  const status = page.getByRole("dialog");
  await atRest(status);
  const words = status.getByRole("textbox").last();
  await words.fill("あそぼ");
  await page.setViewportSize({ width: 390, height: 380 });
  await expect(words).toBeInViewport({ ratio: 1 });
  const share = status.locator("button[type=submit]");
  await expect(share).toBeInViewport({ ratio: 1 });
  // At the very foot: no field shows under them.
  const { y, height } = (await share.boundingBox())!;
  expect(380 - y - height).toBeLessThan(24);
});

test("over a keyboard the text of a long field is written under the page's bar, never behind it", async ({
  page,
  request,
}) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  await signInAs(page, await adminAccount(request));
  await page.goto("/admin/announcements/new");
  const words = page.getByRole("textbox", { name: "本文" }).first();
  const edges = async () => {
    const [field, bar] = await Promise.all([
      words.boundingBox(),
      page.locator("[data-page-header]").boundingBox(),
    ]);
    return { top: field!.y, foot: field!.y + field!.height, bar: bar!.y + bar!.height };
  };
  await words.click({ position: { x: 40, y: 20 } });
  // As the page has heard of the keyboard, before anything is drawn: nobody sees the field where it was.
  const heard = await page.evaluateHandle(() => ({
    top: new Promise<number>((resolve) =>
      window.addEventListener(
        "resize",
        () => resolve(document.activeElement!.getBoundingClientRect().top),
        { once: true },
      ),
    ),
  }));
  await page.setViewportSize({ width: 390, height: 390 });
  const first = await heard.evaluate(({ top }) => top);
  // Higher than what is left of the page: its first line is in view.
  const { top, bar } = await edges();
  expect(top - bar).toBeGreaterThanOrEqual(-1);
  expect(top).toBeLessThan(200);
  expect(first).toBeCloseTo(top, 0);
  // Gone into at its last line, that one is.
  await words.fill(Array.from({ length: 14 }, (_, at) => `${at + 1}`).join("\n"));
  await words.blur();
  await page.setViewportSize({ width: 390, height: 844 });
  await words.evaluate((field) => field.scrollIntoView({ block: "center" }));
  await words.click({ position: { x: 40, y: (await words.boundingBox())!.height - 30 } });
  await page.setViewportSize({ width: 390, height: 390 });
  await expect.poll(async () => (await edges()).foot).toBeLessThan(390);
});

test("the keyboard goes through the toasts and on", async ({ page, me: _me }) => {
  await page.goto("/map");
  await shareHere(page);
  const toasts = page.locator("[data-sonner-toast]");
  await expect(toasts.first()).toBeVisible();
  await toasts.first().focus();
  await page.keyboard.press(tabKey(page));
  const inside = () =>
    page.evaluate(() => document.activeElement?.closest("[data-sonner-toaster]") !== null);
  // Each toast and its button once, and it is out.
  const stops = await page
    .locator("[data-sonner-toaster]")
    .locator("li, button")
    .evaluateAll((all) => all.length);
  for (let tab = 0; tab < stops && (await inside()); tab++) await page.keyboard.press(tabKey(page));
  expect(await inside()).toBe(false);
  // And stays out.
  await page.keyboard.press(tabKey(page));
  expect(await inside()).toBe(false);
});

test("a toast that is up makes way for the field somebody goes into, and for its list", async ({
  page,
  request,
}) => {
  test.skip(!isPhone(page), "a wide screen has its toasts at the top");
  const admin = await adminAccount(request);
  const flags = "tokuly.admin.v1.FeatureFlagService";
  const name = `e2e_flag_${crypto.randomUUID().slice(0, 8)}`;
  await rpc(request, `${flags}/CreateFlag`, { name, description: "e2e", enabled: false }, admin);
  try {
    await signInAs(page, admin);
    await page.goto(`/admin/flags?q=${name}`);
    await page.getByRole("switch", { name: `${name} を有効にする` }).click();
    const toast = page.locator("[data-sonner-toast]").filter({ hasText: name });
    await expect(toast).toBeVisible();
    await page.getByRole("tab", { name: "ユーザーで確認" }).click();
    const field = page.getByRole("combobox", { name: "確認するユーザー" });
    const clear = async () => {
      const [over, from, list] = await Promise.all([
        toast.boundingBox(),
        field.boundingBox(),
        page.getByRole("listbox").boundingBox(),
      ]);
      return (
        over!.y >= 0 && (over!.y + over!.height <= from!.y || over!.y >= list!.y + list!.height)
      );
    };
    await field.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect.poll(clear).toBe(true);
    await page.setViewportSize({ width: 390, height: 430 });
    await expect.poll(clear).toBe(true);
  } finally {
    await rpc(request, `${flags}/DeleteFlag`, { name }, admin);
  }
});

test("over a keyboard the field that names a note's place and all its answers are in view", async ({
  page,
  me,
  request,
}) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  const notes = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${notes}/GetNoteRules`, {}, me);
  await rpc(request, `${notes}/AgreeToNoteRules`, { version }, me);
  await page.goto("/notes");
  await make(page, "ノートを書く");
  await page.getByRole("button", { name: "場所をつける" }).click();
  const naming = page.getByRole("dialog", { name: "場所をつける" });
  await atRest(naming);
  await page.setViewportSize({ width: 390, height: 430 });
  await expect(naming.getByRole("textbox")).toBeInViewport({ ratio: 1 });
  for (const answer of ["タグづけ", "マップの場所からえらぶ", "キャンセル"])
    await expect(naming.getByRole("button", { name: answer })).toBeInViewport({ ratio: 1 });
});

test("a keyboard laid over the page has the sheet on top of it", async ({ page, me: _ }) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  const { editor, name, save } = await openCircleEditor(page);
  const seen = (height?: number) =>
    page.evaluate((height) => {
      if (height)
        Object.defineProperty(visualViewport, "height", { value: height, configurable: true });
      else delete (visualViewport as { height?: number }).height;
      visualViewport?.dispatchEvent(new Event("resize"));
    }, height);
  const foot = () => editor.evaluate((sheet) => Math.round(sheet.getBoundingClientRect().bottom));
  await seen(430);
  await expect.poll(foot).toBe(430);
  for (const part of [name, save])
    expect(await part.evaluate((each) => each.getBoundingClientRect().bottom)).toBeLessThan(430);
  await seen();
  await expect.poll(foot).toBe(844);
});

test("on a phone held sideways, over its keyboard, a dialog scrolls as a whole to its button", async ({
  page,
  me: _,
}) => {
  await page.setViewportSize({ width: 880, height: 330 });
  const { name, save } = await openCircleEditor(page);
  await page.setViewportSize({ width: 880, height: 120 });
  await name.pressSequentially("部");
  await expect(name).toBeInViewport({ ratio: 0.9 });
  await save.scrollIntoViewIfNeeded();
  await expect(save).toBeInViewport({ ratio: 0.9 });
});

test("over a keyboard the people a long note may name stand beside the line being typed", async ({
  page,
  request,
  me,
}) => {
  test.skip(!isPhone(page), "a wide screen has no keyboard on it");
  for (const name of ["aoi", "ren", "mio", "sora"])
    await befriend(request, me, await createAccount(request, name));
  await page.goto("/notes");
  await page.getByRole("button", { name: "ノートを書く" }).first().click();
  await page.getByRole("button", { name: "同意してはじめる" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("button", { name: "ノートする" })).toBeVisible();
  await atRest(sheet);
  await page.setViewportSize({ width: 390, height: 430 });
  const words = sheet.getByRole("textbox").first();
  await words.fill("きょうは文化祭\n".repeat(20));
  // Read from its start again, then written on at its end. A Japanese keyboard gives the full-width sign.
  await words.evaluate((field) => field.scrollIntoView({ block: "start" }));
  await words.pressSequentially("＠");
  // Its candidates come with the first letter, and take a line of the page.
  await page.setViewportSize({ width: 390, height: 385 });
  const people = page.getByRole("listbox");
  await expect(people.getByRole("option", { name: "aoi" })).toBeAttached();
  await expect(people).toBeInViewport({ ratio: 1 });
  const { y, height } = (await people.boundingBox())!;
  expect(height).toBeGreaterThan(60);
  const save = (await sheet.getByRole("button", { name: "ノートする" }).boundingBox())!;
  expect(y + height).toBeLessThanOrEqual(save.y);
  await people.getByRole("option", { name: "aoi" }).click();
  await expect(words).toHaveValue(/文化祭\n@aoi\S* $/);
  // The field is as high as its words again.
  await words.fill("きょうは文化祭");
  expect((await words.boundingBox())!.height).toBeLessThan(150);
});

test("a talk read at its end stays there as the keyboard comes, also where the browser scrolls it first", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  for (let index = 1; index <= 16; index++)
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      {
        conversationId: conversation.id,
        clientId: crypto.randomUUID(),
        text: `メッセージ ${index}`,
      },
      me,
    );
  await page.goto(`/chat/${conversation.id}`);
  const list = page.getByTestId("message-list");
  await expect(list).toHaveAttribute("data-ready", "true");
  await expect(list).toHaveAttribute("data-at-end", "true");
  // The end it settles at after opening is held on to in any case: this is about later.
  await page.waitForTimeout(2000);
  // What Chrome does on a phone: the list is shorter, and has scrolled, before its observers hear of it.
  await list.evaluate((element) => {
    element.style.flex = "none";
    element.style.height = `${element.clientHeight - 250}px`;
    element.dispatchEvent(new Event("scroll"));
  });
  await expect(page.getByText("メッセージ 16", { exact: true })).toBeInViewport({ ratio: 1 });
  await expect(list).toHaveAttribute("data-at-end", "true");
});
