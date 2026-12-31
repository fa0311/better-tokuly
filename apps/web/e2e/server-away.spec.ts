import type { Page } from "@playwright/test";
import type { Server } from "./server";
import { createChannel, createStream } from "./streams";
import { createAccount, expect, signInAs, signInOnce, test } from "./support";

/**
 * A page that is open, or opened, while the server does not answer (every update): nobody is taken
 * for signed out, no guest is sent to sign in, and all of it comes back without a reload
 * (`docs/domains/realtime.md#client-contract`, rule 6).
 */
test.describe.configure({ timeout: 120_000 });

/** The proxy answers in the server's place, as while an update starts it anew. Returns what ends it. */
async function serverAway(server: Server): Promise<() => Promise<void>> {
  const api = /\/api\//;
  await server.route(api, (route) => route.fulfill({ status: 502, body: "" }));
  return () => server.unroute(api);
}

/** The first thing a person may do about a read that failed. */
const failed = (page: Page) => page.getByRole("alert").getByRole("button");
/** The server is asked again at growing distances, fifteen seconds at most. */
const BACK = { timeout: 30_000 };

test("a guest stays on the page they opened, and it draws once the server is back", async ({
  page,
  request,
  server,
}) => {
  const owner = await createAccount(request, "streamer");
  await createChannel(request, owner);
  const stream = await createStream(request, owner, { title: "みんなで見る配信" });

  const back = await serverAway(server);
  await page.goto(`/live/${stream.shortId}`);
  await expect(failed(page)).toBeVisible({ timeout: 20_000 });
  await expect(page).toHaveURL(new RegExp(`/live/${stream.shortId}$`));
  await expect(page.getByTestId("live-room")).toHaveCount(0);

  await back();
  await expect(page.getByTestId("live-room")).toBeVisible(BACK);
  await expect(page).toHaveURL(new RegExp(`/live/${stream.shortId}$`));
});

test("somebody signed in is never drawn as a guest, whether or not this browser remembers who", async ({
  page,
  request,
  server,
}) => {
  const me = await createAccount(request, "viewer");
  await createChannel(request, me);
  const stream = await createStream(request, me, { title: "更新のあいだの配信" });
  const guestWay = page.getByRole("link", { name: "ログイン" });

  // Only that there is a session is known here, not whose: nothing was kept yet.
  await signInOnce(page, me);
  let back = await serverAway(server);
  await page.goto(`/live/${stream.shortId}`);
  await expect(failed(page)).toBeVisible({ timeout: 20_000 });
  await expect(guestWay).toHaveCount(0);
  await back();
  await expect(page.getByTestId("live-room")).toBeVisible(BACK);
  await expect(guestWay).toHaveCount(0);

  // Remembered: the app's own frame is there at once, and the page's content comes by itself.
  back = await serverAway(server);
  await page.reload();
  await expect(failed(page).first()).toBeVisible({ timeout: 20_000 });
  await expect(guestWay).toHaveCount(0);
  await back();
  await expect(page.getByTestId("live-room")).toBeVisible(BACK);
  await expect(guestWay).toHaveCount(0);
});

test("a page whose code did not arrive is loaded again by itself", async ({
  page,
  request,
  server,
}) => {
  const me = await createAccount(request, "reader");
  await signInAs(page, me);
  await page.goto("/map");
  await expect(page.getByRole("navigation").first()).toBeVisible();
  // The whole server: the code of a page not opened yet, and whether it is there again.
  const all = /.*/;
  await server.route(all, (route) => route.fulfill({ status: 502, body: "" }));
  await page.evaluate(() => {
    window.history.pushState({}, "", "/wallet");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toBeVisible();
  await server.unroute(all);
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toHaveCount(0, BACK);
  await expect(page).toHaveURL(/\/wallet$/);
});
