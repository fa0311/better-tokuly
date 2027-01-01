import { expect, type Page, type WebSocketRoute } from "@playwright/test";
import type { Server } from "./server";

/**
 * The race of `docs/domains/realtime.md#client-contract`, rule 2, set up in a browser: a
 * read whose answer the server made before a push, landing after the push.
 *
 * `holdAnswers` lets the page's requests to `procedure` (as `rpc` takes it) reach
 * the server at once and keeps their answers from the page until `release()`.
 * `pushes` counts the realtime frames that reach the page and name `needle`
 * (an ID: frames are protobuf, its text is in them as it is). Both keep the
 * page on WebSocket, which Playwright can watch; call them before the page
 * loads.
 */
export async function holdAnswers(server: Server, procedure: string) {
  await onWebSocket(server.page);
  let holding = true;
  let asked = 0;
  let answered = 0;
  const held: (() => Promise<void>)[] = [];
  await server.route(
    (url) => url.pathname.endsWith(`/${procedure}`),
    async (route) => {
      if (!holding) return route.fallback();
      asked++;
      const response = await route.fetch();
      answered++;
      if (holding) held.push(() => route.fulfill({ response }));
      else await route.fulfill({ response });
    },
  );
  return {
    /** Whether the page asked, and every request it made so far has its answer from the server. */
    answered: () => asked > 0 && answered === asked,
    async release() {
      holding = false;
      for (const fulfill of held.splice(0)) await fulfill();
    },
  };
}

/**
 * Counts the realtime frames the page receives that contain `needle`; any frame when it is empty.
 *
 * The first frame of all says that what is sent to the person arrives. What is sent to a topic does only once the
 * topic is followed, which may be later: the server then says its audience on it, the first frame that names it.
 */
export async function pushes(page: Page, needle = "") {
  await onWebSocket(page);
  const bytes = Buffer.from(needle);
  let count = 0;
  page.on("websocket", (socket) => {
    if (!socket.url().includes("/rt/")) return;
    socket.on("framereceived", ({ payload }) => {
      const frame = typeof payload === "string" ? Buffer.from(payload) : payload;
      if (frame.includes(bytes)) count++;
    });
  });
  return () => count;
}

/**
 * Lets the test drop the page's realtime connection, on WebSocket, which Playwright can stand
 * in. `drop()` closes the connection in use once it was welcomed (the gateway's first frame);
 * what it returns says whether the connection after it was welcomed yet: what the page reads
 * from then on (rule 1 after a reconnect) is made after the subscriptions are back. Call before
 * the page loads.
 */
export async function droppableConnection(page: Page) {
  await onWebSocket(page);
  const sockets: { ws: WebSocketRoute; welcomed: boolean }[] = [];
  await page.routeWebSocket(/\/rt\/ws/, (ws) => {
    const socket = { ws, welcomed: false };
    sockets.push(socket);
    const server = ws.connectToServer();
    ws.onMessage((message) => server.send(message));
    server.onMessage((message) => {
      socket.welcomed = true;
      ws.send(message);
    });
  });
  return {
    async drop() {
      await expect.poll(() => sockets.at(-1)?.welcomed).toBe(true);
      const next = sockets.length;
      await sockets.at(-1)?.ws.close();
      return () => sockets[next]?.welcomed === true;
    },
  };
}

/**
 * Stands between the page and the realtime gateway (on WebSocket, which
 * Playwright can stand in). `drop()` ends the connection; the one the page
 * opens next reaches the gateway only at `reconnect()`, and its Welcome makes
 * the page read again. What was sent in between was never pushed.
 */
export async function realtimeLine(page: Page) {
  let held: (() => void)[] | null = null;
  let open: { page: WebSocketRoute; server: WebSocketRoute } | undefined;
  await onWebSocket(page);
  await page.routeWebSocket(/\/rt\/ws/, (ws) => {
    const server = ws.connectToServer();
    open = { page: ws, server };
    ws.onMessage((message) => {
      if (held) held.push(() => server.send(message));
      else server.send(message);
    });
  });
  return {
    async drop() {
      held = [];
      await open?.server.close();
      await open?.page.close();
    },
    reconnect() {
      for (const send of held ?? []) send();
      held = null;
    },
  };
}

/**
 * Keeps the page from following the topics that name `topic` until `release()`: what is pushed there until then
 * reaches nobody here, as it is for a page whose subscription is still on its way. `asked` says whether the page
 * has asked to follow one.
 */
export async function lateSubscription(page: Page, topic: string) {
  let held: (() => void)[] | null = [];
  const bytes = Buffer.from(topic);
  await onWebSocket(page);
  await page.routeWebSocket(/\/rt\/ws/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((message) => {
      const names = (typeof message === "string" ? Buffer.from(message) : message).includes(bytes);
      if (held && names) held.push(() => server.send(message));
      else server.send(message);
    });
  });
  return {
    asked: () => held === null || held.length > 0,
    release() {
      for (const send of held ?? []) send();
      held = null;
    },
  };
}

const welcomed = new WeakMap<Page, () => boolean>();

/**
 * Watches the page's realtime connection for `live`. Call before the page loads (`test.beforeEach`). It keeps the
 * page on WebSocket, which Playwright can watch, and which connects at once in Firefox too: there a page with a
 * `route` of Playwright's gets no answer over WebTransport, and takes WebSocket five seconds later.
 */
export async function watchRealtime(page: Page): Promise<void> {
  await onWebSocket(page);
  let up = false;
  welcomed.set(page, () => up);
  page.on("websocket", (socket) => {
    if (!socket.url().includes("/rt/")) return;
    up = false;
    // The gateway's first frame is its Welcome, which confirms every topic the page follows.
    socket.on("framereceived", () => {
      up = true;
    });
  });
}

/** Resolves once the page's realtime connection is up, so that nothing sent afterwards is missed. */
export async function live(page: Page): Promise<void> {
  const up = welcomed.get(page);
  if (!up) throw new Error("`watchRealtime` comes before the page loads.");
  await expect(page.getByRole("navigation", { name: "main" }).first()).toBeVisible();
  await expect.poll(up, { timeout: 20_000 }).toBe(true);
}

const onWebSocketPages = new WeakSet<Page>();

export async function onWebSocket(page: Page) {
  if (onWebSocketPages.has(page)) return;
  onWebSocketPages.add(page);
  await page.addInitScript(() => {
    Reflect.deleteProperty(globalThis, "WebTransport");
  });
}
