import { expect, it } from "vitest";
import { sendLate } from "./late-writes";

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
  expect(await sendLate(late, fetch)).toBe(true);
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
    expect(await sendLate(late, fetch)).toBe(false);
    expect(asked).toEqual([[RENEWAL, null]]);
  }
});
