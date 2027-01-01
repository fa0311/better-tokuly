import { fromBinary } from "@bufbuild/protobuf";
import type { Page } from "@playwright/test";
import { notes } from "@tokuly/api";
import { promptReached } from "./moment-prompt";
import { postMoment } from "./moments";
import {
  type Account,
  befriend,
  createAccount,
  createButton,
  expect,
  failToLoadPart,
  make,
  mapAtRest,
  onlyTriedByHand,
  pressInToast,
  rpc,
  test,
} from "./support";

// The one create button (#2225): where it stands, what its sheet offers, and what it fills in.

const EVERYTHING = [
  "ノートを書く",
  "記憶をのこす",
  "ショートを投稿",
  "配信する",
  "いまの瞬間を撮る",
  "2秒Vlogを撮る",
  "チェックイン",
  "予定をつくる",
  "たまり場をつくる",
  "動画をアップロード",
];

const agree = async (page: Page, me: Account) => {
  const { version } = await rpc<{ version: number }>(
    page.request,
    "tokuly.notes.v1.NoteService/GetNoteRules",
    {},
    me,
  );
  await rpc(page.request, "tokuly.notes.v1.NoteService/AgreeToNoteRules", { version }, me);
};

/** The spot the map opens on, as it left it last time. */
const lookAt = (page: Page, lat: number, lng: number, zoom: number) =>
  page.addInitScript(
    ([lat, lng, zoom]) =>
      localStorage.setItem("tokuly.map.view", JSON.stringify({ center: [lng, lat], zoom })),
    [lat, lng, zoom] as const,
  );

test("the create button stands in one spot on every primary item and stays there", async ({
  page,
  me: _,
}) => {
  await page.goto("/notes");
  const spot = await createButton(page).boundingBox();
  for (const path of ["/map", "/chat", "/watch", "/shorts", "/me", "/places", "/plans"]) {
    await page.goto(path);
    await expect(createButton(page)).toBeVisible();
    expect(await createButton(page).boundingBox(), path).toEqual(spot);
  }
  // Scrolled to the end, it is where it was, and over nothing of the list.
  await page.goto("/me");
  const last = page.getByTestId("me-hub").getByRole("link").last();
  await last.scrollIntoViewIfNeeded();
  await page.mouse.move(300, 300);
  await page.mouse.wheel(0, 5000);
  await page.waitForTimeout(500);
  expect(await createButton(page).boundingBox()).toEqual(spot);
  const row = await last.boundingBox();
  const wide = (page.viewportSize()?.width ?? 0) >= 768;
  if (!wide) expect(row!.y + row!.height).toBeLessThanOrEqual(spot!.y);
});

test("the sheet offers everything, in one order, and moves nothing under it", async ({
  page,
  me: _,
}) => {
  await page.goto("/notes");
  const tray = page.getByTestId("day-row");
  // At rest: the page slides in.
  await tray.scrollIntoViewIfNeeded();
  const before = await tray.boundingBox();
  await createButton(page).click();
  await expect(page.getByRole("menuitem")).toHaveText(EVERYTHING);
  expect(await tray.boundingBox()).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();

  for (const [name, path] of [
    ["動画をアップロード", "/studio/upload"],
    ["ショートを投稿", "/shorts/new"],
    ["配信する", "/studio/live/new"],
    ["予定をつくる", "/plans/new"],
  ] as const) {
    await page.goto("/watch");
    await make(page, name);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test("today's photo is dimmed with its reason before the prompt and after it is posted", async ({
  page,
  me,
  request,
}) => {
  const entry = page.getByRole("menuitem", { name: "いまの瞬間を撮る" });
  await page.goto("/notes");
  await createButton(page).click();
  await expect(entry).toHaveAccessibleDescription(/まだ今日の合図が来てないよ/);
  await entry.click();
  await expect(page.getByText(/まだ今日の合図が来てないよ/)).toBeVisible();
  await expect(page).toHaveURL(/\/notes$/);

  promptReached([me]);
  await page.reload();
  await createButton(page).click();
  await expect(entry).toBeVisible();
  await expect(entry).not.toHaveAttribute("aria-description");
  await page.keyboard.press("Escape");

  await postMoment(request, me);
  await page.reload();
  await createButton(page).click();
  await expect(entry).toHaveAttribute("aria-description", /.+/);
});

test("a note from the map carries the spot looked at, and for everyone only its part of town", async ({
  page,
  me,
}) => {
  await agree(page, me);
  // The middle of what the map's panels leave free, which on a wide screen is beside the canvas's.
  await lookAt(page, 35.6601, 139.6995, 16);
  await page.goto("/map");
  // "Here" is what the map shows, so it has to show something first.
  await mapAtRest(page);
  await make(page, "ノートを書く");
  const composer = page.getByTestId("here-form");
  await expect(composer.getByText("渋谷区")).toBeVisible();
  await composer.getByRole("textbox", { name: "ひとこと" }).fill("ここから");
  const posted = page.waitForRequest(/NoteService\/CreateNote/);
  await page.getByRole("button", { name: "ノートする", exact: true }).click();
  const body = (await posted).postDataBuffer() ?? Buffer.alloc(0);
  const { place } = fromBinary(notes.CreateNoteRequestSchema, body);
  expect(place?.name).toBe("渋谷区");
  expect(place?.location).toMatchObject({ lat: 35.66, lng: 139.7 });

  // Taken off, it is a note like any other; elsewhere none is filled in.
  await make(page, "ノートを書く");
  await composer.getByRole("button", { name: "場所をはずす" }).click();
  await expect(composer.getByText("渋谷区")).toHaveCount(0);
  await page.goto("/notes");
  await make(page, "ノートを書く");
  const elsewhere = page.getByTestId("composer");
  await expect(elsewhere).toBeVisible();
  await expect(elsewhere.getByRole("button", { name: "場所をはずす" })).toHaveCount(0);
});

test("on a friend's page a plan and a hangout start with them, on a stranger's with nobody", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  const stranger = await createAccount(request, "stranger");
  await befriend(request, me, friend);
  await page.goto(`/u/${friend.handle}`);
  await expect(page.getByText(friend.displayName).first()).toBeVisible();
  await make(page, "予定をつくる");
  await expect(page).toHaveURL(new RegExp(`invite=${friend.userId}`));
  await page.goBack();
  await make(page, "たまり場をつくる");
  await expect(page.getByRole("dialog")).toContainText(friend.displayName);

  await page.goto(`/u/${stranger.handle}`);
  await expect(page.getByText(stranger.displayName).first()).toBeVisible();
  await make(page, "予定をつくる");
  await expect(page).toHaveURL(/\/plans\/new$/);
});

test("on a hashtag's page a note starts with the hashtag", async ({ page, me }) => {
  await agree(page, me);
  await page.goto("/notes/tags/放課後");
  await expect(page.getByText("0件のノート")).toBeVisible();
  await make(page, "ノートを書く");
  await expect(
    page.getByTestId("composer").getByRole("textbox", { name: "今何してる？" }),
  ).toHaveValue("#放課後 ");
});

test("an emoji is picked into a note and into a check-in where the caret is, beside the stamps", async ({
  page,
  me,
}, testInfo) => {
  await agree(page, me);
  await page.goto("/notes");
  for (const [what, field] of [
    ["ノートを書く", "今何してる？"],
    ["チェックイン", "ひとこと"],
  ] as const) {
    await make(page, what);
    const form = page
      .getByRole("dialog")
      .filter({ has: page.getByRole("textbox", { name: field }) });
    const words = form.getByRole("textbox", { name: field });
    await words.fill("花火の夜");
    await words.evaluate((area: HTMLTextAreaElement) => area.setSelectionRange(2, 2));
    await expect(form.getByRole("button", { name: "スタンプをつける" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${what}.png`) });
    await form.getByRole("button", { name: "絵文字", exact: true }).click();
    const picker = page.getByRole("dialog", { name: "絵文字をえらぶ" });
    await picker.getByRole("textbox").or(picker.getByRole("searchbox")).first().fill("fire");
    await picker
      .getByRole("button", { name: /🔥|fire/ })
      .first()
      .click();
    // It stays open for another one, over the form.
    await page.keyboard.press("Escape");
    await expect(picker).toBeHidden();
    await expect(words).toHaveValue("花火🔥の夜");
    await page.goto("/notes");
  }
});

test("the sheet's code not arriving says so and can be tried again", async ({
  page,
  me: _,
  server,
}) => {
  await page.goto("/notes");
  await expect(createButton(page)).toBeVisible();
  const heal = await failToLoadPart(server, "create", "create-sheet.tsx");
  await onlyTriedByHand(server);
  await createButton(page).click();
  const said = page.locator('[data-sonner-toast][data-removed="false"]', {
    hasText: "読み込めなかった",
  });
  await expect(said).toBeVisible();
  // Tried again and still not there, it is said again, and that stays: sonner lets the pressed one go.
  await said.evaluate((toast) => toast.setAttribute("data-pressed", ""));
  const again = page.waitForEvent("requestfailed", {
    predicate: (request) => request.url().includes("create-sheet"),
  });
  await pressInToast(said.getByRole("button", { name: "もう一度" }));
  await again;
  const saidAgain = page.locator('[data-sonner-toast][data-removed="false"]:not([data-pressed])', {
    hasText: "読み込めなかった",
  });
  await expect(saidAgain).toBeVisible();
  await expect(page.locator("[data-pressed]")).toHaveCount(0);
  await expect(saidAgain).toBeVisible();
  await heal();
  await pressInToast(saidAgain.getByRole("button", { name: "もう一度" }));
  await expect(page.getByRole("menuitem", { name: "ノートを書く", exact: true })).toBeVisible();
});
