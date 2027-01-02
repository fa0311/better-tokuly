// @vitest-environment jsdom
import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { chat, common, community, create } from "@tokuly/api";
import { accountPerson, chatKeys, type Timeline } from "@tokuly/core/chat";
import { type Call, type Id, readResponse, requestOf } from "@tokuly/miniapp/protocol";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "#/lib/i18n";
import { dev } from "./api";
import { MiniAppScreen } from "./screen";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** The API, and every request it was sent. */
const service = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("#/lib/api", () => ({
  API_PATH: "/api",
  api: () => ({ service: () => service.current, session: { peekAccessToken: () => "token" } }),
}));
vi.mock("#/stores/session", async (original) => ({
  ...(await original<object>()),
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
  useSessionStatus: () => "signedIn",
  useGuest: () => false,
}));
vi.mock("#/features/engagement", () => ({ ReportDialog: () => null }));
vi.mock("sonner", async (original) => {
  const sonner = await original<typeof import("sonner")>();
  return { ...sonner, toast: Object.assign(vi.fn(), sonner.toast, { error: vi.fn() }) };
});

const ORIGIN = "https://warikan.example";
const PAY = {
  method: "pay",
  amount: 50,
  title: "ページのことば",
  reference: "order-7",
  idempotencyKey: "order-7-first",
} as const;
/** What the server made of it: the sheet shows this, never what the page sent. */
const payment = (state = dev.AppPaymentState.REQUESTED, trial = false) =>
  create(dev.AppPaymentSchema, { id: "p1", amount: 60n, title: "ジュース", state, trial });

const ja = createI18n("ja");
let root: Root;
let host: HTMLDivElement;
let sent: { method: string; request: unknown }[];
let left: { url: string; body: string }[];
let heard: { response: ReturnType<typeof readResponse>; target: string }[];

function serve({
  coins = 100n,
  trial = false,
  confirm = async (): Promise<unknown> => ({ payment: payment(dev.AppPaymentState.PAID) }),
} = {}) {
  const record = (method: string, result: () => Promise<unknown>) => (request: unknown) => {
    sent.push({ method, request });
    return result();
  };
  service.current = {
    getMiniApp: async () => ({
      miniApp: create(dev.MiniAppSchema, {
        appId: "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b",
        name: "割り勘",
        launchUrl: `${ORIGIN}/`,
        origin: ORIGIN,
        scopes: [{ scope: "wallet:write", description: { ja: "コイン", en: "Coins" } }],
        developer: { handle: "dev" },
      }),
      grantedScopes: ["wallet:write"],
    }),
    openMiniApp: async () => ({}),
    getBalance: async () => ({ balance: { coins, earnings: 0n } }),
    requestAppPayment: record("request", async () => ({
      payment: payment(dev.AppPaymentState.REQUESTED, trial),
    })),
    confirmAppPayment: record("confirm", confirm),
    declineAppPayment: record("decline", async () => ({
      payment: payment(dev.AppPaymentState.DECLINED),
    })),
  };
}
const made = (method: string) => sent.filter((call) => call.method === method);

beforeEach(() => {
  sent = [];
  left = [];
  heard = [];
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    left.push({ url, body: init.body });
    return new Response("{}");
  });
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("min-width"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  // Its bar says where it ends.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const find = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const frame = () => find("mini-app-frame") as HTMLIFrameElement;
const text = (id: string) => find(id)?.textContent ?? "";
const button = (name: RegExp) =>
  [...document.querySelectorAll("button")].find((one) => name.test(one.textContent ?? ""));
const press = (element: HTMLElement | undefined | null) => act(async () => element?.click());
/** React draws what a timer changed once `act` ends, so each look is after one of its own. */
const until = (check: () => void) =>
  vi.waitFor(
    async () => {
      await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
      check();
    },
    { timeout: 3_000 },
  );

async function open({ client = new QueryClient(), c = "", t = "" } = {}) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <MiniAppScreen
          appId="0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b"
          search={{ o: ORIGIN, c, t } as never}
        />
      ),
    }),
    history: createMemoryHistory(),
  });
  await act(async () =>
    root.render(
      <I18nextProvider i18n={ja}>
        <QueryClientProvider client={client}>
          <RouterProvider router={router as never} />
        </QueryClientProvider>
      </I18nextProvider>,
    ),
  );
  await until(() => expect(frame()).not.toBeNull());
  const { contentWindow } = frame();
  if (contentWindow)
    contentWindow.postMessage = ((data: unknown, target: string) =>
      heard.push({ response: readResponse(data), target })) as never;
}

/** The page in the frame asks; `source` and `origin`: another window does. */
const say = (
  id: Id,
  call: Call,
  { source = frame().contentWindow as Window, origin = "null" } = {},
) =>
  window.dispatchEvent(new MessageEvent("message", { data: requestOf(id, call), source, origin }));
const answerTo = (id: Id) => heard.find(({ response }) => response?.id === id)?.response;
const refusalOf = (id: Id) => {
  const answer = answerTo(id);
  return answer && !answer.ok ? answer.error.code : undefined;
};

it("shows the server's amount and title, and pays once however often the button is pressed", async () => {
  let arrives = () => {};
  serve({
    confirm: () =>
      new Promise((resolve) => {
        arrives = () => resolve({ payment: payment(dev.AppPaymentState.PAID) });
      }),
  });
  await open();
  await act(async () => say("1", PAY));
  await until(() => expect(text("mini-app-payment-after")).toBe("T40"));
  expect(text("mini-app-payment-title")).toBe("ジュース");
  expect(text("mini-app-payment-amount")).toBe("T60");
  expect(document.body.textContent).not.toContain("ページのことば");
  // Not at once: the page chooses when the sheet appears.
  expect(find("mini-app-pay")).toHaveProperty("disabled", true);
  await until(() => expect(find("mini-app-pay")).toHaveProperty("disabled", false));
  await act(async () => {
    find("mini-app-pay")?.click();
    find("mini-app-pay")?.click();
  });
  await press(button(/やめる/));
  expect(answerTo("1")).toBeUndefined();
  await act(async () => arrives());
  await until(() =>
    expect(answerTo("1")).toMatchObject({ ok: true, result: { id: "p1", state: "paid" } }),
  );
  expect(made("confirm")).toHaveLength(1);
  expect(made("decline")).toHaveLength(0);
});

it("says of a trial that no coins move, and asks for none", async () => {
  serve({ coins: 10n, trial: true });
  await open();
  await act(async () => say("1", PAY));
  await until(() => expect(text("mini-app-payment-after")).toBe("T10"));
  expect(document.body.textContent).toContain("コインは動かないよ");
  expect(text("mini-app-payment-problem")).toBe("");
  await until(() => expect(find("mini-app-pay")).toHaveProperty("disabled", false));
  expect(text("mini-app-pay")).toBe("おためしで60コイン支払う");
});

it("declines when the sheet is closed, with too few coins too", async () => {
  serve({ coins: 10n });
  await open();
  await act(async () => say("1", PAY));
  await until(() => expect(text("mini-app-payment-problem")).toContain("50"));
  expect(find("mini-app-pay")).toHaveProperty("disabled", true);
  await press(button(/やめる/));
  await until(() => expect(refusalOf("1")).toBe("INSUFFICIENT_COINS"));
  expect(made("decline")).toMatchObject([{ request: { id: "p1" } }]);
});

it("keeps the sheet for another try after a refusal", async () => {
  serve({
    confirm: async () => {
      throw new ConnectError("limit 3000 yen", Code.FailedPrecondition, {
        "x-tokuly-error": "SPENDING_LIMIT_REACHED",
      });
    },
  });
  await open();
  await act(async () => say("1", PAY));
  await until(() => expect(find("mini-app-pay")).toHaveProperty("disabled", false));
  await press(find("mini-app-pay"));
  await until(() => expect(text("mini-app-payment-problem")).toContain("今月使えるのはここまで"));
  expect(answerTo("1")).toBeUndefined();
  await press(button(/やめる/));
  await until(() => expect(refusalOf("1")).toBe("SPENDING_LIMIT"));
  expect(JSON.stringify(heard)).not.toContain("3000");
});

it("answers a second payment at once with BUSY", async () => {
  serve();
  await open();
  await act(async () => {
    say("1", PAY);
    say("2", { ...PAY, idempotencyKey: "order-8-first" });
  });
  await until(() => expect(refusalOf("2")).toBe("BUSY"));
  expect(made("request")).toHaveLength(1);
});

it("takes no payment from any window but the frame's own opaque page", async () => {
  serve();
  await open();
  await act(async () => {
    say("1", PAY, { source: window });
    say("2", PAY, { origin: ORIGIN });
    say("3", PAY, { origin: window.location.origin });
  });
  expect([sent, heard]).toEqual([[], []]);
});

it("declines what the page before asked, and answers nothing to the one that came", async () => {
  serve();
  await open();
  await act(async () => frame().dispatchEvent(new Event("load")));
  await act(async () => say("1", PAY));
  await until(() => expect(find("mini-app-payment")).not.toBeNull());
  await act(async () => frame().dispatchEvent(new Event("load")));
  await until(() =>
    expect(left).toEqual([
      {
        url: expect.stringContaining("/api/tokuly.dev.v1.AppPaymentService/DeclineAppPayment"),
        body: '{"id":"p1"}',
      },
    ]),
  );
  expect(answerTo("1")).toBeUndefined();
});

it("declines in a call that outlives the page when the person leaves", async () => {
  serve();
  await open();
  await act(async () => say("1", PAY));
  await until(() => expect(find("mini-app-payment")).not.toBeNull());
  await act(async () => window.dispatchEvent(new Event("pagehide")));
  expect(left).toHaveLength(1);
  expect(made("confirm")).toHaveLength(0);
});

it("says once that a mini app of another version cannot connect, and leaves its page as it is", async () => {
  const failed = vi.mocked(toast.error).mockClear();
  serve();
  await open();
  await act(async () => {
    for (const id of ["1", "2"])
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { jsonrpc: "2.0", id, method: "tokuly/hello", params: { protocol: 1 } },
          source: frame().contentWindow,
          origin: "null",
        }),
      );
  });
  await until(() => expect(failed).toHaveBeenCalled());
  expect(failed.mock.calls.map(([words]) => words)).toEqual([
    "このミニアプリは、ちがうバージョンのTokuly向けだから、つながらないよ",
  ]);
  expect([refusalOf("1"), refusalOf("2")]).toEqual(["PROTOCOL_MISMATCH", "PROTOCOL_MISMATCH"]);
  expect(frame()).not.toBeNull();
});

it("puts a shared card into the talk by its own answer, not only by the live connection", async () => {
  serve();
  const posted: unknown[] = [];
  const message = create(chat.MessageSchema, { id: "m1", conversationId: "c1", seq: 1n });
  const person = (id: string) =>
    accountPerson(create(common.UserSummarySchema, { id, handle: id, displayName: id }));
  Object.assign(service.current, {
    getConversation: async () => ({
      conversation: create(chat.ConversationSchema, {
        id: "c1",
        kind: chat.ConversationKind.DIRECT,
        members: [person("me"), person("yui")],
      }),
    }),
    sendMessage: async (request: unknown) => {
      posted.push(request);
      return { message };
    },
  });
  const client = new QueryClient();
  const talk: Timeline = {
    messages: [],
    olderCursor: "",
    hasOlder: false,
    newerCursor: "",
    hasNewer: false,
  };
  client.setQueryData(chatKeys.timeline("c1"), talk);
  await open({ client, c: "c1" });
  const buttons = [{ label: "払った", path: "/?paid=1" }];
  await act(async () =>
    say("1", { method: "shareCard", card: { title: "割り勘", text: "", path: "/", buttons } }),
  );
  // The sheet shows the card as it will be, its button included, and nothing of it leads anywhere yet.
  const preview = document.querySelector("[data-testid=mini-app-share-preview]");
  expect(preview?.textContent).toContain("払った");
  expect(preview?.querySelector("a, button")).toBeNull();
  await until(() => expect(button(/^送る$/)).toHaveProperty("disabled", false));
  await press(button(/^送る$/));
  await until(() => expect(answerTo("1")).toMatchObject({ ok: true, result: { shared: true } }));
  expect(client.getQueryData<Timeline>(chatKeys.timeline("c1"))?.messages).toEqual([message]);
  // As a card, not as a text with a link: the server writes the text.
  expect(posted).toEqual([
    expect.objectContaining({
      conversationId: "c1",
      miniAppCard: expect.objectContaining({
        title: "割り勘",
        buttons: [expect.objectContaining(buttons[0])],
      }),
    }),
  ]);
  expect(posted[0]).not.toHaveProperty("text");
});

const CARD = { title: "割り勘", text: "", path: "/", buttons: [] };
/** A mini app opened from the thread "あそぶ日", with the replies posted there. */
async function openInThread(more: object) {
  serve();
  const posted: unknown[] = [];
  const thread = create(community.ThreadSchema, {
    id: "t1",
    shortId: "abc",
    title: "あそぶ日",
    viewer: { canReply: true },
    ...more,
  });
  Object.assign(service.current, {
    getThread: async () => ({ thread }),
    createReply: async (request: unknown) => {
      posted.push(request);
      return { reply: create(community.ReplySchema, { id: "r1", threadId: "t1" }) };
    },
  });
  await open({ t: "t1" });
  await act(async () => say("0", { method: "hello" }));
  await act(async () => say("1", { method: "shareCard", card: CARD }));
  return posted;
}

it("posts a card shared from a thread as a reply there, once the person sends it", async () => {
  const posted = await openInThread({ pseudonym: { number: 1 } });
  expect(answerTo("0")).toMatchObject({ result: { inConversation: true } });
  const sheet = document.querySelector("[role=dialog]")?.textContent;
  expect(sheet).toContain("スレッドに返信する？");
  expect(sheet).toContain("「割り勘」がこのカードを「あそぶ日」に送ろうとしているよ。");
  expect(sheet).toContain("匿名のニックネームで返信するよ");
  expect(posted).toEqual([]);
  await until(() => expect(button(/^送る$/)).toHaveProperty("disabled", false));
  await press(button(/^送る$/));
  await until(() => expect(answerTo("1")).toMatchObject({ ok: true, result: { shared: true } }));
  expect(posted).toEqual([
    { threadId: "t1", miniAppCard: expect.objectContaining({ title: "割り勘" }) },
  ]);
});

it("shares nothing in a thread the person may not reply in, and says so at the start", async () => {
  const posted = await openInThread({ viewer: { canReply: false } });
  expect(answerTo("0")).toMatchObject({ result: { inConversation: false } });
  expect(refusalOf("1")).toBe("NOT_IN_CONVERSATION");
  expect(posted).toEqual([]);
});

const HERE = { latitude: 35.6595, longitude: 139.7005, accuracy: 12 };
/** A browser where location is `state`, and whose person or device answers `answer`. */
function locating(state: "granted" | "prompt", answer: "here" | "refused" | "lost") {
  const reads = vi.fn((found: PositionCallback, failed: PositionErrorCallback) =>
    answer === "here"
      ? found({ coords: HERE, timestamp: 1_767_000_000_000 } as GeolocationPosition)
      : failed({
          code: answer === "refused" ? 1 : 2,
          PERMISSION_DENIED: 1,
        } as GeolocationPositionError),
  );
  for (const [name, value] of Object.entries({
    geolocation: { getCurrentPosition: reads },
    permissions: { query: async () => ({ state }) },
  }))
    Object.defineProperty(navigator, name, { configurable: true, value });
  return reads;
}
const POSITION = { method: "getCurrentPosition" } as const;

it("reads the position only after the yes, once, and hands it to the frame alone", async () => {
  const reads = locating("granted", "here");
  serve();
  await open();
  await act(async () => say("1", POSITION));
  await until(() =>
    expect(document.body.textContent).toContain("「割り勘」にいまの場所をわたす？"),
  );
  // Not at once: the page chooses when the sheet appears.
  expect(button(/^わたす$/)).toHaveProperty("disabled", true);
  await until(() => expect(button(/^わたす$/)).toHaveProperty("disabled", false));
  expect(reads).not.toHaveBeenCalled();
  await press(button(/^わたす$/));
  await until(() =>
    expect(answerTo("1")).toEqual({
      id: "1",
      ok: true,
      result: { ...HERE, timestamp: 1_767_000_000_000 },
    }),
  );
  expect(reads).toHaveBeenCalledTimes(1);
  expect(sent).toEqual([]);
  // Asked again the next time.
  await act(async () => say("2", POSITION));
  await until(() => expect(button(/^わたす$/)).toBeDefined());
  expect(answerTo("2")).toBeUndefined();
});

it("reads nothing after a no, and stays quiet for a moment", async () => {
  const reads = locating("granted", "here");
  serve();
  await open();
  await act(async () => say("1", POSITION));
  await until(() => expect(button(/今はしない/)).toBeDefined());
  await press(button(/今はしない/));
  await until(() => expect(refusalOf("1")).toBe("CONSENT_DENIED"));
  await act(async () => say("2", POSITION));
  expect(refusalOf("2")).toBe("BUSY");
  expect(reads).not.toHaveBeenCalled();
});

it.each([
  ["the person refuses the browser's prompt", "prompt", "refused", []],
  ["the device does not know", "granted", "lost", ["現在地がわからなかったよ"]],
] as const)("says that there is no position when %s", async (_, state, answer, words) => {
  const failed = vi.mocked(toast.error).mockClear();
  locating(state, answer);
  serve();
  await open();
  await act(async () => say("1", POSITION));
  await until(() => expect(button(/^わたす$/)).toHaveProperty("disabled", false));
  await press(button(/^わたす$/));
  await until(() => expect(refusalOf("1")).toBe("POSITION_UNAVAILABLE"));
  await until(() => expect(failed.mock.calls.map(([said]) => said)).toEqual(words));
  await until(() => expect(button(/^わたす$/)).toBeUndefined());
});

describe("without a network", () => {
  const network = (on: boolean) =>
    act(async () => {
      vi.spyOn(navigator, "onLine", "get").mockReturnValue(on);
      window.dispatchEvent(new Event(on ? "online" : "offline"));
    });
  const reload = async () => {
    await press(button(/メニュー/) ?? document.querySelector<HTMLElement>("[aria-haspopup]"));
    await until(() => expect(menuItem()).toBeDefined());
    await press(menuItem());
  };
  const menuItem = () =>
    [...document.querySelectorAll<HTMLElement>('[role="menuitem"], button')].find((one) =>
      /読みこみなおす/.test(one.textContent ?? ""),
    );

  it("leaves a mini app that is there alone, and says so of one asked for then", async () => {
    serve();
    await open();
    await network(false);
    expect(find("mini-app-failed")).toBeNull();
    await reload();
    expect(text("mini-app-failed")).toContain("オフラインだよ");
    expect(text("mini-app-failed")).toContain("もう一度");
    expect(frame().className).toContain("invisible");
    // Asked again it is still offline; the network back, another frame is begun by itself.
    const failed = frame();
    await press(button(/もう一度/));
    expect(frame()).not.toBe(failed);
    expect(find("mini-app-failed")).not.toBeNull();
    const again = frame();
    await network(true);
    expect(find("mini-app-failed")).toBeNull();
    expect(frame()).not.toBe(again);
    expect(frame().className).not.toContain("invisible");
  });

  it("shows a page that speaks all the same, and does not take it away as the network is back", async () => {
    serve();
    await open();
    await network(false);
    await reload();
    const kept = frame();
    await act(async () => say("1", { method: "hello" }));
    expect(find("mini-app-failed")).toBeNull();
    await network(true);
    expect(frame()).toBe(kept);
  });
});
