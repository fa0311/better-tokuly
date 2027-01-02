import type { Page, Route } from "@playwright/test";

/**
 * A page for which the test answers in the server's place: it holds an answer back, refuses, or says something of its
 * own. The fixture `server` of `support.ts` is the test's page as one, `standIn` makes one of another person's page.
 *
 * Such a page has no service worker. Once a worker has taken a page over, Playwright's WebKit no longer sees what the
 * page asks for, and Chromium's now and then (#2366): the server answers instead of the test. A helper that answers
 * for the server takes a `Server` and not a `Page`, so that no test can leave this out.
 */
export interface Server {
  readonly page: Page;
  readonly route: Page["route"];
  /** Takes the answers for `url` away again. */
  readonly unroute: (url: Parameters<Page["unroute"]>[0]) => Promise<void>;
}

/** Makes `page`, which has loaded nothing yet, one the test answers for. */
export async function standIn(page: Page): Promise<Server> {
  if (page.url() !== "about:blank")
    throw new Error(
      "A page is told that the test answers for the server before it loads anything.",
    );
  // What Playwright's `serviceWorkers: "block"` does, which can only be said as the context is made.
  await page.addInitScript(() => {
    if (self.ServiceWorkerContainer)
      ServiceWorkerContainer.prototype.register = () => new Promise<never>(() => {});
  });
  return answered(page);
}

/**
 * The page as it is, for a test about what the worker does when an answer is lost: it keeps its worker. Only
 * Playwright's Chromium shows what a worker asks for, so such a test holds there alone.
 */
export const underWorker = (page: Page): Server => answered(page);

const answered = (page: Page): Server => ({
  page,
  route: (url, handler, options) =>
    page.route(url, (route, request) => handler(readable(route), request), options),
  unroute: (url) => page.unroute(url),
});

/**
 * For a test that lets time pass for `page` alone: its realtime connection, which says what time it is on the server
 * with every pong, never comes about. Called before the page loads anything.
 */
export const withoutPongs = (page: Page) => page.routeWebSocket(/\/rt\/ws/, () => {});

/** What Playwright reads the body of an answer from. In another encoding it hands the body over as it came. */
const READ_BY_PLAYWRIGHT = "gzip, deflate, br";

/** `route`, whose `fetch()` asks the server for an encoding that the test can read: a browser may ask for zstd too. */
export function readable(route: Route): Route {
  const fetch = route.fetch.bind(route);
  route.fetch = (options) =>
    fetch({
      ...options,
      headers: {
        ...(options?.headers ?? route.request().headers()),
        "accept-encoding": READ_BY_PLAYWRIGHT,
      },
    });
  return route;
}
