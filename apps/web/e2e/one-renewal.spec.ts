import type { BrowserContext, Page, Request, Route } from "@playwright/test";
import { likedNote } from "./notes";
import { type Server, standIn, underWorker, withoutPongs } from "./server";
import { expect, needs, test } from "./support";

// The tabs of a browser and its service worker have one refresh token, and the server ends the session when a
// token comes back that two newer ones have replaced. So one of them asks at a time, and the others go on with
// what it was given (`packages/api/src/browser-session.ts`; the orders of answers in its `one-session.test.ts`).

const RENEWAL = /AuthService\/RefreshToken$/;

/** The renewals of every tab and the worker, from now on. */
function renewals(context: BrowserContext): Request[] {
  const asked: Request[] = [];
  context.on("request", (request) => {
    if (RENEWAL.test(request.url())) asked.push(request);
  });
  return asked;
}

/**
 * Lets the renewals of a page through until `hold`, and those it held once `letGo` is called. Made before the page
 * opens: a request that is on its way as Playwright begins to look at them can hang for good.
 */
async function gate(server: Server) {
  const held: Route[] = [];
  let open = true;
  await server.route(RENEWAL, async (route) => {
    if (open) await route.continue();
    else held.push(route);
  });
  return {
    hold: () => {
      open = false;
    },
    letGo: async () => {
      open = true;
      await Promise.all(held.map((route) => route.continue()));
    },
  };
}

/** Another tab at `path`, or `page` itself, signed in and with a token. */
async function openTab(page: Page, path: string): Promise<Page> {
  const signed = page.waitForRequest((request) => Boolean(request.headers().authorization));
  await page.goto(path);
  await signed;
  return page;
}

/** The page comes to the front when its token is about to run out. */
const comeToFront = (page: Page) =>
  page.evaluate(() => {
    const now = Date.now;
    Date.now = () => now.call(Date) + 14.5 * 60_000;
    document.dispatchEvent(new Event("visibilitychange"));
    Date.now = now;
  });

/** Signed in still, by the server's word: the page starts anew, is given a token and stays. */
async function expectSignedIn(page: Page) {
  await openTab(page, "/settings");
  await expect(page).toHaveURL(/\/settings$/);
}

/** Who has the turn to renew, and who waits for it. */
const turns = (page: Page) =>
  page.evaluate(async () => {
    const { held = [], pending = [] } = await navigator.locks.query();
    const of = (locks: LockInfo[]) =>
      locks.filter(({ name }) => name === "tokuly.session").map(({ clientId }) => clientId);
    return { has: of(held), wait: of(pending) };
  });

test("tabs that come to the front together ask once for the next token", async ({
  page,
  context,
  me: _,
}) => {
  const tabs = [page, await context.newPage(), await context.newPage()];
  const gates = await Promise.all(tabs.map(async (tab) => gate(await standIn(tab))));
  for (const tab of tabs) await openTab(tab, "/settings");
  for (const { hold } of gates) hold();
  const asked = renewals(context);
  for (const tab of tabs) await comeToFront(tab);
  await expect.poll(() => asked.length).toBe(1);

  const answered = context.waitForEvent("response", (response) => RENEWAL.test(response.url()));
  await Promise.all(gates.map(({ letGo }) => letGo()));
  expect((await answered).status()).toBe(200);
  await expect.poll(() => turns(page)).toEqual({ has: [], wait: [] });
  expect(asked).toHaveLength(1);
  for (const tab of tabs) await expectSignedIn(tab);
});

for (const [clock, off] of [
  ["ahead", 1],
  ["behind", -1],
] as const)
  test(`a device whose clock is a day ${clock} goes on with its token from page to page`, async ({
    page,
    context,
    me: _,
  }) => {
    await context.clock.setSystemTime(Date.now() + off * 86_400_000);
    const asked = renewals(context);
    const refused: string[] = [];
    context.on("response", (response) => {
      if (response.status() === 401) refused.push(response.url());
    });
    await openTab(page, "/settings");
    for (const name of ["チャット", "じぶん"]) {
      const signed = page.waitForRequest((request) => Boolean(request.headers().authorization));
      await page
        .getByRole("navigation", { name: "main" })
        .getByRole("link", { name })
        .filter({ visible: true })
        .first()
        .click();
      expect((await (await signed).response())?.ok()).toBe(true);
    }
    expect(asked).toHaveLength(1);
    expect(refused).toEqual([]);
  });

test("a tab that is closed in the middle of its renewal lets the next one ask", async ({
  page,
  context,
  me: _,
}) => {
  // A worker is of every tab: the first one has none either.
  await standIn(page);
  await openTab(page, "/settings");
  const closed = await context.newPage();
  const { hold } = await gate(await standIn(closed));
  await openTab(closed, "/settings");
  hold();
  const asked = renewals(context);
  await comeToFront(closed);
  await expect.poll(() => asked.length).toBe(1);
  await comeToFront(page);

  const answered = page.waitForResponse(RENEWAL);
  await closed.close();
  expect((await answered).status()).toBe(200);
  expect(asked).toHaveLength(2);
  await expectSignedIn(page);
});

test("a write left to the worker goes with the token another tab was given", async ({
  page,
  context,
  request,
  me,
}) => {
  needs(page, "askedByWorker");
  const { path, liked } = await likedNote(request, me);
  await withoutPongs(page);
  const leaving = await openTab(page, path);
  await leaving.waitForFunction(() => navigator.serviceWorker.controller);
  // Opened last: no other tab's answer is on its way to it.
  const other = await context.newPage();
  const { hold, letGo } = await gate(underWorker(other));
  await openTab(other, "/settings");
  hold();
  const asked = renewals(context);
  await comeToFront(other);
  await expect.poll(() => asked.length).toBe(1);

  // Its token has run out, and the turn is the other tab's.
  await leaving.evaluate(() => {
    const now = Date.now;
    Date.now = () => now.call(Date) + 16 * 60_000;
  });
  await leaving.getByRole("button", { name: "いいね" }).first().click();
  await expect.poll(async () => (await turns(other)).wait).toHaveLength(1);
  const [left] = (await turns(other)).wait;
  await leaving.close();
  // The worker waits in the place of the page that went.
  await expect
    .poll(async () => (await turns(other)).wait.filter((id) => id !== left))
    .toHaveLength(1);
  await letGo();
  await expect.poll(liked).toBe(true);
  expect(asked).toHaveLength(1);
  await expectSignedIn(other);
});
