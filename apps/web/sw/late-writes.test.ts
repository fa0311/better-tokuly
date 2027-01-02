import type { BrowserSession, SessionAnswer } from "@tokuly/api";
import { expect, it } from "vitest";
import { inPlaceOfPages } from "./late-writes";

/** A server that hands out `answer` for the cookie; what it was asked, with the token it came with. */
function server(answer: object, status = 200) {
  const asked: [path: string, token: string | null][] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    const headers = new Headers(init.headers);
    asked.push([new URL(url).pathname, headers.get("authorization")]);
    expect(headers.get("tokuly-api-version")).toBe("9.1");
    return Response.json(answer, { status });
  }) as typeof globalThis.fetch;
  return { asked, fetch };
}

/** The pages beside the worker: one of them may be told `renewed` while the worker waits for its turn. */
function pages(renewed?: SessionAnswer) {
  const told: SessionAnswer[] = [];
  let listener: ((answer: SessionAnswer) => void) | undefined;
  const session: BrowserSession = {
    alone: async (work) => {
      if (renewed) listener?.(renewed);
      return work();
    },
    tell: (answer) => told.push(answer),
    hear: (to) => {
      listener = to;
      return () => {
        listener = undefined;
      };
    },
  };
  return { told, session };
}

const write = (method: string) => ({
  url: `https://tokuly.test/api/tokuly.engagement.v1.EngagementService/${method}`,
  headers: [
    ["content-type", "application/proto"],
    ["tokuly-api-version", "9.1"],
  ] as [string, string][],
  body: new Uint8Array([1]),
});
const late = { sessionId: "s1", writes: [write("Like"), write("MarkRead")] };
const RENEWAL = "/api/tokuly.identity.v1.AuthService/RefreshToken";

it("asks for a token and sends each write with it", async () => {
  const { asked, fetch } = server({ accessToken: "at", sessionId: "s1" });
  const { told, session } = pages();
  expect(await inPlaceOfPages(fetch, session).sendLate(late)).toBe(true);
  // With when it came: the pages learn by it what time it is on the server.
  expect(told).toEqual([{ accessToken: "at", sessionId: "s1", cameAtMs: expect.any(Number) }]);
  expect(asked).toEqual([
    [RENEWAL, null],
    ["/api/tokuly.engagement.v1.EngagementService/Like", "Bearer at"],
    ["/api/tokuly.engagement.v1.EngagementService/MarkRead", "Bearer at"],
  ]);
});

it("sends nothing as another account, nor once the session is over", async () => {
  for (const [answer, status] of [
    [{ accessToken: "at", sessionId: "s2" }, 200],
    [{ mfaRequired: true }, 200],
    [{ code: "unauthenticated" }, 401],
  ] as const) {
    const { asked, fetch } = server(answer, status);
    expect(await inPlaceOfPages(fetch, pages().session).sendLate(late)).toBe(false);
    expect(asked).toEqual([[RENEWAL, null]]);
  }
});

it("asks for none when a page was given one meanwhile, unless it is of another session", async () => {
  const own = server({ accessToken: "at", sessionId: "s1" });
  const given = pages({ accessToken: "of the page", sessionId: "s1", cameAtMs: 0 });
  expect(await inPlaceOfPages(own.fetch, given.session).sendLate(late)).toBe(true);
  expect(own.asked.map(([path, token]) => [path.split("/").pop(), token])).toEqual([
    ["Like", "Bearer of the page"],
    ["MarkRead", "Bearer of the page"],
  ]);

  const other = server({ accessToken: "at", sessionId: "s1" });
  const elsewhere = pages({ accessToken: "somebody else's", sessionId: "s2", cameAtMs: 0 });
  expect(await inPlaceOfPages(other.fetch, elsewhere.session).sendLate(late)).toBe(true);
  expect(other.asked[0]).toEqual([RENEWAL, null]);
});

it("asks once for a page that went on waiting here and then left its writes", async () => {
  const { asked, fetch } = server({ accessToken: "at", sessionId: "s1" });
  const { told, session } = pages();
  const { renew, sendLate } = inPlaceOfPages(fetch, session);
  const [first] = late.writes;
  const url = `https://tokuly.test${RENEWAL}`;
  const answer = renew({ url, headers: first!.headers, sessionId: "s1" });
  expect(await sendLate(late)).toBe(true);
  expect(await answer).toMatchObject({ accessToken: "at", sessionId: "s1" });
  expect(told).toHaveLength(1);
  expect(asked.filter(([path]) => path === RENEWAL)).toHaveLength(1);
});
