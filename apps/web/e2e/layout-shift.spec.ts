import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

/**
 * Nothing on the main pages moves while they load: their loading states take the room of what
 * comes, so the Cumulative Layout Shift of opening each, with something on it, stays under 0.05.
 */

const NOTES = "tokuly.notes.v1.NoteService";

async function post(request: APIRequestContext, account: Account, text: string): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
  await rpc(request, `${NOTES}/CreateNote`, { text }, account);
}

/** Every shift the page made since it started loading that no input caused, summed. */
async function layoutShift(page: Page): Promise<{ total: number; sources: string[] }> {
  await page.waitForLoadState("networkidle");
  // What arrives after the requests settle: fonts, images, the parts loaded when idle.
  await page.waitForTimeout(1500);
  return page.evaluate(
    () => (window as unknown as { __shift: { total: number; sources: string[] } }).__shift,
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const shift = { total: 0, sources: [] as string[] };
    (window as unknown as { __shift: typeof shift }).__shift = shift;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node }[];
      })[]) {
        if (entry.hadRecentInput) continue;
        shift.total += entry.value;
        for (const source of entry.sources ?? []) {
          const node = source.node;
          const element = node instanceof Element ? node : node?.parentElement;
          if (!element) continue;
          const label =
            element.getAttribute("data-testid") ??
            `${element.tagName.toLowerCase()}.${String(element.className).split(" ").slice(0, 4).join(".")}`;
          shift.sources.push(`${entry.value.toFixed(4)} ${label}`);
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
});

const PAGES = [
  "/map",
  "/chat",
  "/notes",
  "/watch",
  "/shorts",
  "/settings",
  "/settings/birthdate",
  "/me",
  // Pages whose loading states were once smaller than what came.
  "/notifications/settings",
  "/stamps/studio",
  "/ask",
  "/plans/free",
  "/wallet",
  "/quest/ranking",
] as const;

test("the main pages do not move while they load", async ({ page, request, me }) => {
  test.setTimeout(180_000);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await post(request, friend, "きょうは晴れ！");
  await post(request, me, "こんにちは");

  const shifts: Record<string, { total: number; sources: string[] }> = {};
  for (const path of [...PAGES, `/u/${me.handle}`]) {
    await page.goto(path);
    shifts[path] = await layoutShift(page);
  }
  for (const [path, shift] of Object.entries(shifts))
    expect(shift.total, `layout shift of ${path}: ${shift.sources.join(", ")}`).toBeLessThan(0.05);
});

test("a page opened from another arrives with its words", async ({ page, me }) => {
  test.setTimeout(120_000);
  void me;
  for (const path of ["/wallet", "/friends", "/settings", "/quest"]) {
    await page.goto("/me");
    await page.waitForLoadState("networkidle");
    // Every frame from the tap on: a title drawn without its text is words that came late.
    await page.evaluate((target) => {
      const seen = { empty: false };
      (window as unknown as { __words: typeof seen }).__words = seen;
      const sample = () => {
        const title = document.querySelector("main h1");
        if (location.pathname === target && title && !title.textContent?.trim()) seen.empty = true;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }, path);
    await page.locator(`main a[href="${path}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("main h1").first()).not.toBeEmpty();
    await page.waitForTimeout(500);
    const words = await page.evaluate(
      () => (window as unknown as { __words: { empty: boolean } }).__words,
    );
    expect(words.empty, `${path} showed its title without the text`).toBe(false);
    const shift = await page.evaluate(
      () => (window as unknown as { __shift: { total: number; sources: string[] } }).__shift,
    );
    expect(shift.total, `layout shift of ${path}: ${shift.sources.join(", ")}`).toBeLessThan(0.05);
  }
});

/** The boxes of some controls, rounded: what a press beside them must not change. */
async function places(page: Page, testIds: readonly string[]) {
  const boxes: Record<string, number[]> = {};
  for (const id of testIds) {
    const box = await page.getByTestId(id).first().boundingBox();
    boxes[id] = box ? [box.x, box.y, box.width, box.height].map(Math.round) : [];
  }
  return boxes;
}

test("a tie's button keeps its size and moves nothing beside it", async ({ page, request, me }) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await page.goto(`/u/${friend.handle}`);
  const row = ["follow-button", "main-message", "profile-more"] as const;
  const follow = page.getByTestId("follow-button");
  await expect(follow).toHaveAttribute("data-relation", "none");
  await page.waitForLoadState("networkidle");
  const before = await places(page, row);
  await follow.click();
  await expect(follow).toHaveAttribute("data-relation", "active");
  await expect(follow).toBeEnabled();
  // The pointer is off it: a hovered button is lifted by a pixel, and takes a moment to come down.
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await expect.poll(() => places(page, row)).toEqual(before);
});

test("an error of a form takes the room kept for it: the button stays under the finger", async ({
  page,
}) => {
  const button = page.locator("form button[type=submit]");
  // Where it is laid out: a button lifts a little under the pointer.
  const place = () => button.evaluate((element: HTMLElement) => element.offsetTop);

  await page.goto("/login");
  await page.getByLabel("メールアドレス または ハンドル").fill("devtest-nobody@example.com");
  await page.getByLabel("パスワード", { exact: true }).fill("not-the-password");
  const before = await place();
  await button.click();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  expect(await place()).toBe(before);

  // The box's own error: the terms are agreed to no more.
  await page.goto("/signup");
  const box = page.getByRole("checkbox");
  await box.check();
  const beforeBox = await place();
  await box.uncheck();
  await box.blur();
  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  expect(await place()).toBe(beforeBox);
});

/** Where the headings and every part of the forms are laid out (a hovered button is only lifted). */
function laidOut(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "main :is(h2, form :is(label, input, textarea, button))",
      ),
    ].map((element) => {
      let y = 0;
      for (let at: Element | null = element; at instanceof HTMLElement; at = at.offsetParent)
        y += at.offsetTop;
      const name = element.getAttribute("name") ?? element.textContent?.trim().slice(0, 20);
      return `${element.tagName.toLowerCase()} ${name}: ${y}, ${element.offsetHeight} high`;
    }),
  );
}

/** Makes the errors come and go: neither moves anything. */
async function errorsMoveNothing(
  page: Page,
  wrong: () => Promise<void>,
  right: () => Promise<void>,
) {
  const errors = page.locator("main").getByRole("alert");
  await expect(errors).toHaveCount(0);
  const before = await laidOut(page);
  await wrong();
  await expect(errors.first()).toBeVisible();
  expect(await laidOut(page)).toEqual(before);
  await right();
  await expect(errors).toHaveCount(0);
  expect(await laidOut(page)).toEqual(before);
}

test("the errors of fields come and go and nothing moves: signed out", async ({ page }) => {
  await page.goto("/login");
  const send = page.locator("form button[type=submit]");
  await expect(send).toBeEnabled();
  await errorsMoveNothing(
    page,
    () => send.click(),
    async () => {
      await page.locator("input[name=identifier]").fill("devtest-nobody");
      await page.locator("input[name=password]").fill("a-password");
    },
  );

  await page.goto("/signup");
  await expect(send).toBeEnabled();
  await errorsMoveNothing(
    page,
    async () => {
      await page.locator("input[name=handle]").fill("a");
      await send.click();
      await expect(page.locator("main").getByRole("alert")).toHaveCount(6);
    },
    async () => {
      await page.locator("input[name=displayName]").fill("ためし");
      await page.locator("input[name=handle]").fill(`devtest_${Date.now().toString(36)}`);
      await page.locator("input[name=email]").fill("devtest-nobody@example.com");
      await page.locator("input[name=password]").fill("correct-horse-battery");
      await page.locator("input[name=birthdate]").fill("2008-04-02");
      await page.getByRole("checkbox").check();
    },
  );
});

test("the errors of fields come and go and nothing moves: the profile's forms", async ({
  page,
  me,
}) => {
  await page.goto("/settings/profile");
  const name = page.locator("input[name=displayName]");
  await expect(name).toHaveValue(me.displayName);
  await expect(page.locator("input[name=schoolName]")).toBeVisible();
  // A dense one: two fields and a button on a row, which share one line.
  await page.getByRole("button", { name: "リンクを追加" }).click();
  await page.waitForLoadState("networkidle");
  const title = page.locator('input[name="links[0].title"]');
  const url = page.locator('input[name="links[0].url"]');
  await errorsMoveNothing(
    page,
    async () => {
      await name.fill("");
      await page.locator("input[name=handle]").fill("a");
      await page.locator("textarea[name=bio]").fill("あ".repeat(600));
      await title.fill("ブログ");
      await url.fill("no address");
      await url.blur();
      await expect(page.locator("main").getByRole("alert")).toHaveCount(4);
    },
    async () => {
      await name.fill("ためし");
      await page.locator("input[name=handle]").fill(me.handle);
      await page.locator("textarea[name=bio]").fill("こんにちは");
      await url.fill("https://example.com/");
    },
  );
});
