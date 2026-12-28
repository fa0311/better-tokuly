import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

// The scroll rules of `docs/develop/ui.md`: a page opens at its top, back returns to where the person
// was, and another tab or another thing shown starts at the top. Pages scroll in their `Scroller`
// (`src/components/ui/scroller.tsx`), which the router knows.

test.describe.configure({ timeout: 90_000 });

const NOTES = "tokuly.notes.v1.NoteService";

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

async function agree(request: APIRequestContext, account: Account): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
}

async function post(request: APIRequestContext, account: Account, text: string): Promise<void> {
  await rpc(request, `${NOTES}/CreateNote`, { text }, account);
}

/** The element that scrolls the page being shown. */
/** The page's own; the placeholder a profile shows until it is read is one too, and busy. */
const scroller = (page: Page): Locator =>
  page.locator('[data-scroll-restoration-id="page"]:not([aria-busy])');

const scrollTop = (page: Page): Promise<number> =>
  scroller(page).evaluate((element) => Math.round(element.scrollTop));

/** Scrolls the page down by `by` pixels, as a person would, and waits until it is there. */
async function scrollDown(page: Page, by: number): Promise<number> {
  await scroller(page).hover();
  await page.mouse.wheel(0, by);
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(by / 2);
  // The position settles (smooth scrolling) before it is read.
  let last = -1;
  await expect
    .poll(async () => {
      const now = await scrollTop(page);
      const settled = now === last;
      last = now;
      return settled;
    })
    .toBe(true);
  return last;
}

/**
 * Clicks `target` and returns where the page was at that press: the place a person comes back to.
 * Reading it before the click is too early, as rows are still being measured and the click brings
 * its target into view itself.
 */
async function clickKeepingPlace(page: Page, target: Locator): Promise<number> {
  const press = await scroller(page).evaluateHandle((element) => {
    const place = { top: -1 };
    addEventListener("pointerdown", () => (place.top = Math.round(element.scrollTop)), {
      capture: true,
      once: true,
    });
    return place;
  });
  await target.click();
  return press.evaluate((place) => place.top);
}

/** A friend of `me` with a long profile: a dozen tall notes, the oldest one naming `me`. */
async function longProfile(request: APIRequestContext, me: Account, run: string): Promise<Account> {
  const friend = await createAccount(request, "scroller");
  await befriend(request, me, friend);
  await agree(request, friend);
  await post(request, friend, `${run} いちばん古い @${me.handle}`);
  for (let index = 0; index < 12; index++)
    await post(request, friend, `${run} ノート ${index}\n\n\n.\n\n\n.`);
  return friend;
}

test("back returns to where the page was; a new page starts at its top", async ({
  page,
  me,
  request,
}) => {
  const run = `e2e スクロール ${tag()}`;
  const friend = await longProfile(request, me, run);
  await agree(request, me);
  await post(request, me, `${run} もどる @${friend.handle}`);

  await page.goto(`/u/${friend.handle}`);
  const notes = page.getByTestId("note");
  await expect(notes.filter({ hasText: `${run} ノート 11` })).toBeVisible();
  expect(await scrollTop(page)).toBe(0);

  // Down the profile, into a note and back: the same place.
  await scrollDown(page, 1400);
  const opened = notes
    .filter({ hasText: `${run} ノート` })
    .filter({ visible: true })
    .last()
    .getByText(/ノート \d+/);
  const text = (await opened.textContent()) ?? "";
  const position = await clickKeepingPlace(page, page.getByText(text, { exact: true }));
  expect(position).toBeGreaterThan(700);
  await expect(page).toHaveURL(/\/notes\/[^/]+$/);
  // The address changes before the page does.
  await expect(page.getByTestId("reply-box")).toBeVisible();
  expect(await scrollTop(page)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/u/${friend.handle}$`));
  // Within a few pixels: rows measured again after coming back may differ slightly from the first look.
  await expect.poll(async () => Math.abs((await scrollTop(page)) - position)).toBeLessThan(60);
  await expect(notes.getByText(text, { exact: true })).toBeInViewport();

  // Another profile from this one: at its top.
  const mention = notes
    .filter({ hasText: `${run} いちばん古い` })
    .getByRole("link", { name: `@${me.handle}` });
  await mention.scrollIntoViewIfNeeded();
  expect(await scrollTop(page)).toBeGreaterThan(400);
  await mention.click();
  await expect(page).toHaveURL(new RegExp(`/u/${me.handle}$`));
  await expect(notes.filter({ hasText: `${run} もどる` })).toBeVisible();
  expect(await scrollTop(page)).toBe(0);

  // A page visited before, opened anew rather than by going back: at its top too.
  await notes
    .filter({ hasText: `${run} もどる` })
    .getByRole("link", { name: `@${friend.handle}` })
    .click();
  await expect(page).toHaveURL(new RegExp(`/u/${friend.handle}$`));
  await expect(notes.filter({ hasText: `${run} ノート 11` })).toBeVisible();
  expect(await scrollTop(page)).toBe(0);

  // Twice back: the first visit, where it was left.
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/u/${me.handle}$`));
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/u/${friend.handle}$`));
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(400);
});

test("another tab starts at the top", async ({ page, me, request }) => {
  const run = `e2e タブ ${tag()}`;
  await longProfile(request, me, run);

  await page.goto("/notes?tab=home");
  await expect(page.getByTestId("note").filter({ hasText: `${run} ノート 11` })).toBeVisible();
  await scrollDown(page, 1400);
  const everyone = page.getByRole("tab", { name: "みんな" });
  await everyone.click();
  await expect(page).toHaveURL(/tab=global/);
  // The address changes before the page does.
  await expect(everyone).toHaveAttribute("aria-selected", "true");
  expect(await scrollTop(page)).toBe(0);
});

test("a tab under a profile's header leaves the page where it is, also when its view is shorter", async ({
  page,
  me,
  request,
}) => {
  const friend = await longProfile(request, me, `e2e プロフィールのタブ ${tag()}`);
  await page.goto(`/u/${friend.handle}`);
  await expect(page.getByTestId("note").first()).toBeVisible();
  const tabs = page.getByRole("tablist");
  const tabsTop = async () => Math.round((await tabs.boundingBox())?.y ?? -1);

  await scroller(page).evaluate((element) => element.scrollTo({ top: 420 }));
  const top = await tabsTop();
  // The media tab of someone who posted only text is nearly empty: shorter than where the page is.
  for (const tab of ["media", "replies"]) {
    await page
      .getByRole("tab")
      .nth(tab === "media" ? 2 : 1)
      .click();
    await expect(page).toHaveURL(new RegExp(`tab=${tab}`));
    await expect.poll(tabsTop).toBe(top);
    expect(await scrollTop(page)).toBe(420);
  }
  // Another page still starts at its top, and is as long as its own content again.
  await page.goto("/me");
  await scroller(page).evaluate((element) => element.scrollTo({ top: 300 }));
  await page.locator('main a[href="/settings"]').first().click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect.poll(() => scrollTop(page)).toBe(0);
});

test("the edge of a row of tabs fades where more of them follow", async ({
  page,
  me: _me,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/notes");
  const tabs = page.getByRole("tablist").first();
  const fadesOf = async (rail: Locator) => {
    // A page without a screen draws no frame of its own, and says that it scrolled with the next one.
    await page.screenshot();
    return rail.evaluate((element) =>
      ["left", "right"].filter((side) => element.hasAttribute(`data-more-${side}`)),
    );
  };
  const fades = () => fadesOf(tabs);
  await expect(tabs).toBeVisible();
  await expect.poll(fades).toEqual(["right"]);
  const rail = await tabs.boundingBox();
  await tabs.evaluate((element) => element.scrollTo({ left: 60 }));
  await expect.poll(fades).toEqual(["left", "right"]);
  await page.screenshot({ path: testInfo.outputPath("fades.png") });
  await tabs.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
  await expect.poll(fades).toEqual(["left"]);
  // Nothing moves for it.
  expect(await tabs.boundingBox()).toEqual(rail);

  // The names of the section's pages above them do the same.
  const names = page.getByTestId("section-switcher-notes").locator("> div");
  await names.evaluate((element) => element.scrollTo({ left: 0 }));
  await expect.poll(() => fadesOf(names)).toEqual(["right"]);
  await names.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
  await expect.poll(() => fadesOf(names)).toEqual(["left"]);

  // Where they all fit, there is no fade.
  await page.goto("/activity?tab=friends");
  await expect(page.getByRole("tab").first()).toBeVisible();
  await expect.poll(fades).toEqual([]);
});
