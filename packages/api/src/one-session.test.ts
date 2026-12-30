import { create } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError, createRouterTransport } from "@connectrpc/connect";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserSession, SessionAnswer } from "./browser-session.js";
import { AuthResponseSchema, AuthService } from "./gen/tokuly/identity/v1/identity_pb.js";
import { Session } from "./session.js";

// The tabs of a browser, one cookie, and a server with its rule about refresh tokens
// (`backend/crates/identity/src/sessions.rs`, `TokenState::of`): the current one is replaced, the one before it is
// answered with the current one again, and any older ends the session. Requests and answers take the time a case gives them.

const MINUTE = 60_000;

/** How long the nth refresh takes to the server, and its answer back. */
type Link = [there: number, back: number][];

function world(link: Link) {
  let cookie = 1;
  const server = { current: 1, ended: false, asked: [] as number[] };
  let sent = 0;
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const transport = createRouterTransport(({ service }) =>
    service(AuthService, {
      refreshToken: async (_request, { signal }) => {
        const [there, back] = link[sent++] ?? [10, 10];
        // A browser puts the cookie on a request as it is sent, not as it arrives.
        const token = cookie;
        await wait(there);
        server.asked.push(token);
        if (server.ended || token < server.current - 1) {
          server.ended = true;
          throw new ConnectError("sign in again", Code.Unauthenticated);
        }
        if (token === server.current) server.current++;
        const given = server.current;
        await wait(back);
        // Given up by its page: the browser drops the answer, and its cookie with it.
        if (signal.aborted) throw signal.reason;
        cookie = given;
        return create(AuthResponseSchema, {
          accessToken: `at-${given}`,
          accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * MINUTE),
          sessionId: "s1",
          me: { user: { id: "alice" } },
        });
      },
    }),
  );
  /** Tabs that share turns and news as those of one browser do; without them where it has none. */
  const tabs = (count: number, shared: boolean) => {
    const listeners = new Map<number, (answer: SessionAnswer) => void>();
    let last: Promise<unknown> = Promise.resolve();
    return Array.from({ length: count }, (_, at) => {
      const browser: BrowserSession = {
        alone: (work) => {
          const mine = last.then(work, work);
          last = mine;
          return mine;
        },
        tell: (answer) => {
          for (const [to, listener] of listeners) if (to !== at) listener(answer);
        },
        hear: (listener) => {
          listeners.set(at, listener);
          return () => listeners.delete(at);
        },
      };
      return new Session(transport, undefined, undefined, shared ? browser : undefined);
    });
  };
  return { server, tabs, cookie: () => cookie };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

/** Which tab asks when. */
type Asks = [tab: number, at: number][];

const ORDERS: Record<string, { asks: Asks; link: Link; tokens: number }> = {
  "two tabs come to the front together": {
    asks: [
      [0, 0],
      [1, 0],
    ],
    link: [],
    tokens: 1,
  },
  "a request arrives after those of two later tabs were answered": {
    asks: [
      [0, 0],
      [1, 1],
      [2, 100],
    ],
    link: [
      [10, 10],
      [500, 10],
    ],
    tokens: 2,
  },
  "an answer comes back after that to a later one, with the cookie from before": {
    asks: [
      [0, 0],
      [1, 1],
      [2, 100],
      [0, 20 * MINUTE],
      [1, 40 * MINUTE],
    ],
    link: [
      [10, 10],
      [10, 500],
    ],
    tokens: 4,
  },
  "six tabs open with the browser, each when it is ready": {
    asks: [
      [0, 0],
      [1, 5],
      [2, 30],
      [3, 35],
      [4, 60],
      [5, 90],
    ],
    link: [
      [10, 10],
      [300, 10],
      [10, 10],
      [10, 10],
    ],
    tokens: 4,
  },
};

describe.each(Object.entries(ORDERS))("%s", (_, { asks, link, tokens }) => {
  it("signs nobody out, and leaves the newest token in the cookie", async () => {
    const { server, tabs, cookie } = world(link);
    const pages = tabs(6, true);
    for (const [tab, at] of asks) setTimeout(() => void pages[tab]!.refresh(), at);
    await vi.advanceTimersByTimeAsync(41 * MINUTE);
    expect(server.ended).toBe(false);
    expect(cookie()).toBe(server.current);
    for (const [tab] of asks)
      expect(pages[tab]!.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
    // None of them ever sent a token that was replaced.
    expect(server.asked).toEqual([...server.asked.keys()].map((n) => n + 1));
    expect(server.asked.length).toBeLessThanOrEqual(tokens);
  });
});

it("is what ended the session of a browser whose tabs did not wait for each other", async () => {
  const late = "a request arrives after those of two later tabs were answered";
  const { server, tabs } = world(ORDERS[late]!.link);
  const pages = tabs(3, false);
  for (const [tab, at] of ORDERS[late]!.asks) setTimeout(() => void pages[tab]!.refresh(), at);
  await vi.advanceTimersByTimeAsync(MINUTE);
  expect(server.asked).toEqual([1, 2, 1]);
  expect(server.ended).toBe(true);
});

it("goes on with what another tab was given, without asking", async () => {
  const { server, tabs } = world([[10, 200]]);
  const [first, second] = tabs(2, true);
  const both = [first!.restore(), second!.restore()];
  await vi.advanceTimersByTimeAsync(300);
  expect(await Promise.all(both)).toEqual([true, true]);
  expect(server.asked).toEqual([1]);
  expect(second!.peekAccessToken()).toBe("at-2");
});

it("does not take the tokens of another session, nor sign a signed-out tab in", async () => {
  const { tabs } = world([]);
  const [told, other, out] = tabs(3, true);
  const bob = create(AuthResponseSchema, {
    accessToken: "at-bob",
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * MINUTE),
    sessionId: "s2",
    me: { user: { id: "bob" } },
  });
  await other!.adopt(bob);
  out!.assumeSignedOut();
  await Promise.all([told!.refresh(), vi.advanceTimersByTimeAsync(100)]);
  expect(told!.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
  expect(other!.peekAccessToken()).toBe("at-bob");
  expect(other!.isStale).toBe(false);
  expect(out!.state.status).toBe("signedOut");
});
