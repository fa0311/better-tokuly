/// <reference lib="webworker" />
/*
 * Tokuly service worker, built by vite-plugin-pwa (injectManifest) on Workbox.
 *
 *   1. Lifecycle             a new version waits until the person says "update"
 *   2. Offline               Workbox routes for static files, the app or the offline page for navigations
 *   3. Push                  show the notification the server sent, unless a page in front says it
 *   4. Notification click    focus or open the app at the notification's path
 *   5. Subscription change   tell open pages to register the new subscription
 *   6. Messages from pages   update now, keep the app for offline, clear the offline data, send what a page left
 *   7. Share target          keep what another app shared for the page that follows
 *
 * Messages to pages (received on `navigator.serviceWorker`):
 *   { type: "tokuly:notification-click", id, path }   answered through the message port
 *   { type: "tokuly:push", id, kind, path }                 answered with whether the page says it itself
 *   { type: "tokuly:push-subscription-change" }
 *
 * Messages from pages (`postMessage` on the worker; `workbox-window` on the page):
 *   { type: "SKIP_WAITING" }                 sent to a waiting worker: take over now
 *   { type: "tokuly:keep-app", ...KeepApp }  answered through the message port with { ok }
 *   { type: "tokuly:clear-offline-data" }    answered through the message port with { ok }
 *   { type: "tokuly:can-renew" }             answered with { ok }: a worker from before does not answer
 *   { type: "tokuly:renew", ...Renewal }     answered with { answer }: the `AuthResponse`, if there is one
 *   { type: "tokuly:send-late", ...LateWrites }   from a page that goes: nobody waits for an answer;
 *                                            every page hears { type: "tokuly:late-sent" } once they went out
 */
import { browserSession } from "@tokuly/api/browser-session";
import { API_MAJOR } from "@tokuly/api/version";
import { hasEnded } from "@tokuly/core/notifications/ended";
import { CacheExpiration, ExpirationPlugin } from "workbox-expiration";
import * as navigationPreload from "workbox-navigation-preload";
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkOnly, StaleWhileRevalidate } from "workbox-strategies";
import { isWebKit } from "../src/lib/device";
import { SHARE_IN_PATH, SHARED_CACHE, stashShared } from "../src/lib/shared-in";
import { dropOldest, type KeepApp, keepApp, keptApp, opensKept } from "./app-shell";
import { inPlaceOfPages, type LateWrites, type Renewal } from "./late-writes";
import { fresh, keepFor, stamped, storable } from "./policy";

declare const self: ServiceWorkerGlobalScope;

const APP_ICON = "/icons/icon-192.png";
/** The small single-colour image next to a notification in the status bar (Android). */
const APP_BADGE = "/icons/badge-96.png";
/** Where a click goes when no open page takes it: resolves `path` inside the app and marks `id` read. */
const OPEN_ROUTE = "/notifications/open";
const INBOX_PATH = "/notifications";

// ── 1. Lifecycle ────────────────────────────────────────────────────

/*
 * No `skipWaiting` here. The first worker of a browser activates by itself
 * and takes the open pages (`claim`). A later version stays "waiting" while a
 * page of the old one is open: the app shows "新しいバージョンがあるよ" and sends
 * `SKIP_WAITING` when the person taps it (section 6), so nobody's page changes
 * its worker underneath them.
 */
self.addEventListener("install", (event) => {
  addRoutes(event);
  // Not fatal: push must work even where the offline page cannot be fetched right now.
  event.waitUntil(storeOfflinePage(event).catch(() => {}));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      // Housekeeping after the pages are taken, so it never holds up their requests.
      await dropForeignCaches().catch(() => {});
      // When each built file was last used, which an earlier version wrote down.
      await new CacheExpiration(ASSETS_CACHE, { maxEntries: MAX_ASSETS }).delete().catch(() => {});
    })(),
  );
});

/**
 * Tells the browser what it can answer without this worker. Requests that never
 * concern it go to the network directly instead of waiting for it to wake up: API
 * calls, media and tiles stay exactly as fast as without a worker. The app's built
 * files come straight from the cache, or from the network where it lacks one: a page
 * asks for hundreds of them before it draws, and one by one through the worker they made
 * the second visit slower than the first. Where the browser cannot be told (no static
 * routing), the routes below do the same. WebKit is not told of that cache: with one kept in
 * memory, as of a private window, its network process ends at the first file it finds there and
 * the page stays white (27.2); and the worker answers it faster than that routing does.
 */
/** Static routing (`InstallEvent.addRoutes`), where the browser has it. */
type RoutingInstallEvent = ExtendableEvent & {
  addRoutes?: (
    routes: {
      condition: { urlPattern: unknown; requestMethod?: string };
      source: "network" | { cacheName: string };
    }[],
  ) => Promise<void>;
};

function addRoutes(event: RoutingInstallEvent): void {
  if (!event.addRoutes) return;
  try {
    const { URLPattern } = self as unknown as { URLPattern: new (init: object) => unknown };
    const under = (prefix: string) => new URLPattern({ pathname: `${prefix}*` });
    event.waitUntil(
      event
        .addRoutes([
          ...UNTOUCHED.map((prefix) => ({
            condition: { urlPattern: under(prefix) },
            source: "network" as const,
          })),
          ...(isWebKit(navigator.userAgent)
            ? []
            : [
                {
                  condition: { urlPattern: under("/assets/"), requestMethod: "GET" },
                  source: { cacheName: ASSETS_CACHE },
                },
              ]),
        ])
        .catch(() => {}),
    );
  } catch {
    // The listener's own check covers it.
  }
}

// ── 2. Offline ──────────────────────────────────────────────────────

/*
 * What is kept, and only this:
 *
 *   tokuly-shell    /offline.html, stored when the worker installs if it can be
 *                   fetched then (installing never waits on it), and again
 *                   after a page load once the stored copy is a day old
 *   tokuly-app      the document of a signed-in page, with nothing of anybody in it, and what
 *                   opens without a connection from it (`app-shell.ts`)
 *   tokuly-assets   /assets/*: the app's scripts, styles and fonts. Their names
 *                   carry a content hash, so a stored file never goes stale:
 *                   cache first, for as long as it is among the newest `MAX_ASSETS`.
 *   tokuly-map      /map-assets/*: map fonts and sprites. Answered from the
 *                   cache while a fresh copy is fetched for next time; 30 days.
 *
 * Only complete answers of this origin itself are kept (`policy.ts`). A map file
 * past its age is fetched again, and still answers when that fails.
 *
 * Navigations go to the network (with navigation preload). When it cannot be
 * reached, or says nothing for `ANSWER_WAIT_MS`, the kept app answers for the
 * pages that show what this browser kept of the account; for the others, and
 * where no account is kept, `/offline.html` does once it failed. Everything else is not touched at all:
 * `/api/`, `/media/`, `/tiles/` and `/rt/`, other origins, anything that is not
 * a GET (Workbox routes match GET only), signed or partial requests, and every
 * path that is not listed above. What a build needs the page says as it loads it, when it asks for the
 * app to be kept (`features/pwa/service-worker.ts`); without static routing it is also learned as it is used.
 *
 * Cache names start with `tokuly-` (the app's "clear offline data" relies on
 * it); bump a version when what is stored changes shape.
 */
const OFFLINE_URL = "/offline.html";
const SHELL_CACHE = "tokuly-shell-v1";
/** The app calls the API: one built for another MAJOR of it is not opened. */
const APP_CACHE = `tokuly-app-${API_MAJOR}`;
const ASSETS_CACHE = "tokuly-assets-v1";
const MAP_CACHE = "tokuly-map-v1";
const DAY_MS = 24 * 60 * 60_000;
/** What a build's tabs load is around 700 files (6 MB); this holds two builds. */
const MAX_ASSETS = 1_500;
/** On a connection that brings nothing (a train), the kept app opens after this. */
const ANSWER_WAIT_MS = 4_000;

/** Paths the worker never answers, not even for a navigation: they carry credentials or people's uploads. */
const UNTOUCHED = ["/api/", "/media/", "/tiles/", "/rt/"];

navigationPreload.enable();

const sameOrigin = (url: URL) => url.origin === self.location.origin;
const untouched = (url: URL) => UNTOUCHED.some((prefix) => url.pathname.startsWith(prefix));
// Signed requests and partial content are never stored.
const plain = (request: Request) =>
  !request.headers.has("authorization") && !request.headers.has("range");
/** Here a URL names one file, whatever headers ask for it: `Vary` is not allowed to cause a miss. */
const SAME_FILE = { ignoreVary: true };

/** The offline page, fetched from the server (not the HTTP cache) and kept, stamped, when it is an answer worth keeping. */
const offlinePage = new NetworkOnly({
  plugins: [
    {
      fetchDidSucceed: async ({ response }: { response: Response }) => {
        if (storable(response, self.location.origin))
          await (await caches.open(SHELL_CACHE)).put(OFFLINE_URL, await stamped(response.clone()));
        return response;
      },
    },
  ],
});
/**
 * Stores the offline page when none is stored or the stored copy is a day old (the age is the
 * copy's, so a worker that was stopped and started again does not fetch it anew). Rejects when it
 * cannot be fetched; what was stored stays.
 */
async function storeOfflinePage(event: ExtendableEvent): Promise<void> {
  const stored = await (await caches.open(SHELL_CACHE)).match(OFFLINE_URL);
  if (stored && fresh(stored, DAY_MS)) return;
  await offlinePage.handle({ event, request: new Request(OFFLINE_URL, { cache: "reload" }) });
}
const storedOfflinePage = async () =>
  (await (await caches.open(SHELL_CACHE)).match(OFFLINE_URL)) ?? bareOfflinePage();

// A page load that is not the app's (a file opened by its address): the browser has already asked
// for it (navigation preload), so that answer is used instead of asking a second time.
registerRoute(
  ({ request, url }) => request.mode === "navigate" && sameOrigin(url) && untouched(url),
  new NetworkOnly(),
);

/** A page load: from the network whenever it answers, so nobody is served an old app. */
const pageLoad = new NetworkOnly();
registerRoute(
  ({ request, url }) => request.mode === "navigate" && sameOrigin(url),
  async (options) => {
    const { pathname } = options.url;
    const kept = async () => {
      if (pathname !== "/" && !opensKept(pathname)) return undefined;
      const app = await keptApp(await caches.open(APP_CACHE), self.location.origin);
      // The front page sends whoever is signed in to the map, which its own code would do.
      return app && pathname === "/" ? Response.redirect("/map") : app;
    };
    const answer = pageLoad.handle(options).then((response) => {
      // Firefox hands over a preload that reached no server as an answer, a network error, instead of failing.
      if (response.type === "error") throw new TypeError("the page load reached no server");
      return response;
    });
    const late = new Promise((resolve) => setTimeout(resolve, ANSWER_WAIT_MS));
    const response = await Promise.race([
      answer,
      late.then(kept).then((app) => app ?? answer),
    ]).catch(async () => (await kept()) ?? storedOfflinePage());
    // Catches up when the offline page could not be stored at install time, or is a day old.
    options.event.waitUntil(storeOfflinePage(options.event).catch(() => {}));
    return response;
  },
);

/** A built file the cache lacks: from the network, and kept. How many stay is seen to once a visit (`keepAppFor`). */
const newAsset = new CacheFirst({
  cacheName: ASSETS_CACHE,
  matchOptions: SAME_FILE,
  plugins: [
    {
      cacheWillUpdate: async ({ response }: { response: Response }) =>
        storable(response, self.location.origin) ? stamped(response) : null,
    },
  ],
});
registerRoute(
  ({ request, url }) =>
    sameOrigin(url) &&
    plain(request) &&
    // `name-<hash>.ext`, as the build writes it. Anything else under /assets/ is not known to be immutable.
    url.pathname.startsWith("/assets/") &&
    /-[\w-]{8,}\.[a-z0-9]+$/i.test(url.pathname),
  // A page asks for hundreds before it draws: one that is there costs one call and nothing else.
  async ({ event, request }) =>
    (await caches.match(request, { ...SAME_FILE, cacheName: ASSETS_CACHE })) ??
    newAsset.handle({ event, request }),
);

registerRoute(
  ({ request, url }) =>
    sameOrigin(url) && plain(request) && url.pathname.startsWith("/map-assets/"),
  new StaleWhileRevalidate({
    cacheName: MAP_CACHE,
    matchOptions: SAME_FILE,
    plugins: [
      keepFor(30 * DAY_MS, () => caches.open(MAP_CACHE), self.location.origin, SAME_FILE),
      // Glyph ranges are around 100 KB each, and Japanese labels need many of them.
      new ExpirationPlugin({ maxEntries: 150 }),
    ],
  }),
);

/** Last resort when even the offline page is missing (it could never be fetched). */
function bareOfflinePage(): Response {
  const html =
    '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Tokuly</title><body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1.5rem">' +
    '<h1>オフラインみたい</h1><p>You are offline.</p><p><button onclick="location.reload()">もう一度ためす / Try again</button></p>';
  return new Response(html, {
    status: 503,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

/** Caches of earlier versions of this worker (the hand-written one's shell cache among them). */
async function dropForeignCaches(): Promise<void> {
  const known = [SHELL_CACHE, APP_CACHE, ASSETS_CACHE, MAP_CACHE, SHARED_CACHE];
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith("tokuly-") && !known.includes(name))
      .map((name) => caches.delete(name)),
  );
}

async function keepAppFor(page: KeepApp): Promise<void> {
  const assets = await caches.open(ASSETS_CACHE);
  await keepApp(page, {
    documents: await caches.open(APP_CACHE),
    assets,
    origin: self.location.origin,
    fetch: (request) => fetch(request),
  });
  await dropOldest(assets, MAX_ASSETS, page.assets);
}

/** Forgets everything stored for offline use, then stores the offline page again. */
async function clearOfflineData(event: ExtendableEvent): Promise<void> {
  const names = await caches.keys();
  await Promise.all(
    names.filter((name) => name.startsWith("tokuly-")).map((name) => caches.delete(name)),
  );
  await storeOfflinePage(event).catch(() => {});
}

// ── 3. Push ─────────────────────────────────────────────────────────

/*
 * The payload is a declarative push message (docs/domains/notify.md):
 *   { web_push: 8030,
 *     notification: { title, body, lang, navigate, tag, image, timestamp, requireInteraction,
 *                     data: { id, kind, category, path, extra, urgent, shown_until } },
 *     app_badge }
 */
self.addEventListener("push", (event) => {
  event.waitUntil(showPush(event.data));
});

async function showPush(data: PushMessageData | null): Promise<void> {
  let message: { notification?: unknown; app_badge?: unknown } | null = null;
  try {
    message = data ? data.json() : null;
  } catch {
    // Not JSON: fall through to the generic notification.
  }
  const notification =
    message && typeof message.notification === "object"
      ? (message.notification as Record<string, unknown> | null)
      : null;

  // A push ends in a visible notification, even one we cannot read, unless a page in front says it.
  const title =
    notification && typeof notification.title === "string" && notification.title
      ? notification.title
      : "Tokuly";
  const details: Record<string, unknown> = notification ?? {};
  const options: NotificationOptions & Record<string, unknown> = {
    body: typeof details.body === "string" ? details.body : "",
    icon: APP_ICON,
    badge: APP_BADGE,
    data: { ...((details.data as object) || {}), url: details.navigate || "" },
  };
  if (typeof details.lang === "string") options.lang = details.lang;
  if (details.image) options.image = details.image;
  if (details.timestamp) options.timestamp = details.timestamp;
  if (details.requireInteraction) options.requireInteraction = true;
  if (details.tag) {
    // Same tag = the newer notification replaces the older one, and announces itself again.
    options.tag = String(details.tag);
    options.renotify = true;
  }

  // No code runs when a notification's time is over: the next push takes down what ended meanwhile.
  for (const shown of await self.registration.getNotifications())
    if (hasEnded(shown.data, Date.now())) shown.close();
  if (!(await saidByPage(details.data))) await self.registration.showNotification(title, options);
  await setAppBadge(message ? message.app_badge : undefined);
}

/**
 * Whether this browser lets a push show nothing while a page of ours is in front. Chrome asks for no
 * notification of a site with a visible tab, and Firefox on a computer counts none against a site with a
 * tab open (its quota of silent pushes starts again with each). Safari takes the permission away over a
 * push that shows nothing, whatever is open, and Firefox for Android counts it.
 */
const MAY_STAY_QUIET =
  /Chrome\//.test(self.navigator.userAgent) ||
  (/Firefox\//.test(self.navigator.userAgent) && !/Android/.test(self.navigator.userAgent));

/**
 * Whether a page in front says what a push is about by itself: its toast, the map, the talk being
 * read. An SOS is shown all the same, since a page makes no sound.
 */
async function saidByPage(data: unknown): Promise<boolean> {
  const { id, kind, path } = (data ?? {}) as { id?: unknown; kind?: unknown; path?: unknown };
  if (!MAY_STAY_QUIET || kind === "geo.sos") return false;
  const pages = await self.clients.matchAll({ type: "window" });
  const answers = pages
    .filter((page) => page.visibilityState === "visible")
    .map((page) => answered(page, { type: "tokuly:push", id, kind, path }));
  return (await Promise.all(answers)).includes(true);
}

/** The unread count on the installed app's icon, where the platform has one. */
async function setAppBadge(count: unknown): Promise<void> {
  if (typeof count !== "number" || !self.navigator.setAppBadge) return;
  try {
    if (count > 0) await self.navigator.setAppBadge(count);
    else await self.navigator.clearAppBadge();
  } catch {
    // Cosmetic.
  }
}

// ── 4. Notification click ───────────────────────────────────────────

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openTarget(event.notification.data || {}));
});

async function openTarget(data: Record<string, unknown>): Promise<unknown> {
  const click = {
    type: "tokuly:notification-click",
    id: typeof data.id === "string" ? data.id : "",
    path: typeof data.path === "string" && data.path ? data.path : INBOX_PATH,
  };
  const fallback = new URL(OPEN_ROUTE, self.location.origin);
  fallback.searchParams.set("path", click.path);
  if (click.id) fallback.searchParams.set("id", click.id);

  const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const page =
    pages.find((client) => client.focused) ||
    pages.find((client) => client.visibilityState === "visible") ||
    pages[0];
  if (!page) return self.clients.openWindow(fallback.href);

  const focused = await page.focus().catch(() => page);
  // A page with the app running navigates by itself, without reloading. Any
  // other page (signed out, still loading) does not answer and is sent there.
  if ((await answered(focused, click)) !== undefined) return;
  await focused.navigate(fallback.href).catch(() => self.clients.openWindow(fallback.href));
}

/** Posts `message` to a page and resolves to what the page answers, `undefined` when it does not. */
function answered(client: WindowClient, message: unknown, timeoutMs = 1500): Promise<unknown> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(undefined), timeoutMs);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data);
    };
    client.postMessage(message, [channel.port2]);
  });
}

// ── 5. Subscription change ──────────────────────────────────────────

// The browser replaced or dropped the push subscription. Registering it needs
// the signed-in session, which only pages have; a closed app catches up on its
// next start.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((pages) => {
      for (const page of pages) page.postMessage({ type: "tokuly:push-subscription-change" });
    }),
  );
});

// ── 6. Messages from pages ──────────────────────────────────────────

/** The session the pages and this worker share. */
const { renew, sendLate } = inPlaceOfPages((input, init) => fetch(input, init), browserSession());

async function sendForPageGone(late: LateWrites): Promise<void> {
  if (!(await sendLate(late))) return;
  for (const page of await self.clients.matchAll({ type: "window" }))
    page.postMessage({ type: "tokuly:late-sent" });
}

self.addEventListener("message", (event) => {
  const type = event.data?.type;
  if (type === "SKIP_WAITING") {
    // The person tapped "update": activate now; every open page gets `controllerchange`.
    event.waitUntil(self.skipWaiting());
    return;
  }
  if (type === "tokuly:renew") {
    const answer = renew(event.data as Renewal).catch(() => undefined);
    event.waitUntil(answer.then((it) => event.ports[0]?.postMessage({ answer: it })));
    return;
  }
  const work =
    type === "tokuly:can-renew"
      ? Promise.resolve()
      : type === "tokuly:keep-app"
        ? keepAppFor(event.data as KeepApp)
        : type === "tokuly:clear-offline-data"
          ? clearOfflineData(event)
          : type === "tokuly:send-late"
            ? sendForPageGone(event.data as LateWrites)
            : undefined;
  if (!work) return;
  const reply = (ok: boolean) => event.ports[0]?.postMessage({ ok });
  event.waitUntil(
    work.then(
      () => reply(true),
      () => reply(false),
    ),
  );
});

// ── 7. Share target ─────────────────────────────────────────────────

/*
 * The installed app is in the system's share sheet (`share_target` in the manifest): what is
 * shared arrives as a form posted to `/share-in`. A page cannot read a posted form, so it is
 * kept here (`src/lib/shared-in.ts`) and the browser goes on to the page of the same address,
 * which reads it and asks where it should go. A share that could not be kept still opens that
 * page, which says nothing arrived.
 */
registerRoute(
  ({ url }) => sameOrigin(url) && url.pathname === SHARE_IN_PATH,
  async ({ request }) => {
    await request
      .formData()
      .then(stashShared)
      .catch(() => {});
    return Response.redirect(SHARE_IN_PATH, 303);
  },
  "POST",
);
