import { expect, it } from "vitest";
import { createApi } from "./client.js";
import { MediaService } from "./gen/tokuly/media/v1/media_pb.js";
import { outliving } from "./outlive.js";

/** What went out, and whether it outlives its page; each is answered by `answer`. */
function browser() {
  const sent: [method: string, keepalive: boolean][] = [];
  const answers: (() => void)[] = [];
  const fetch = ((input: string, init: RequestInit) => {
    sent.push([input.split("/").pop() ?? "", init.keepalive ?? false]);
    return new Promise((done) => {
      answers.push(() => done(new Response()));
    });
  }) as typeof globalThis.fetch;
  return { sent, fetch, answer: () => answers.shift()?.() };
}

const unary = (bytes = 10): RequestInit => ({
  body: new Uint8Array(bytes),
  headers: { "content-type": "application/proto" },
});

it("lets a write outlive its page, and leaves reads and streams as they are", () => {
  const { sent, fetch } = browser();
  const send = outliving(fetch);
  for (const method of ["SetDeck", "CheckIn", "ResolveCase", "GetDeck", "ListNotes", "CheckHandle"])
    void send(`https://tokuly.test/api/tokuly.a.v1.B/${method}`, unary());
  void send("https://tokuly.test/api/tokuly.a.v1.B/SummarizeUnread", {
    ...unary(),
    headers: { "content-type": "application/connect+proto" },
  });
  expect(sent).toEqual([
    ["SetDeck", true],
    ["CheckIn", true],
    ["ResolveCase", true],
    ["GetDeck", false],
    ["ListNotes", false],
    ["CheckHandle", false],
    ["SummarizeUnread", false],
  ]);
});

it("ends what gets a session's tokens with its page: the browser's next one asks then", () => {
  const { sent, fetch } = browser();
  const send = outliving(fetch);
  for (const method of ["RefreshToken", "SignIn", "SwitchAccount", "SignOut"])
    void send(`https://tokuly.test/api/tokuly.identity.v1.AuthService/${method}`, unary());
  expect(sent).toEqual([
    ["RefreshToken", false],
    ["SignIn", false],
    ["SwitchAccount", false],
    ["SignOut", true],
  ]);
});

it("sends what the browser would refuse for its size as any other request", async () => {
  const { sent, fetch, answer } = browser();
  const send = outliving(fetch);
  const first = send("/SetA", unary(40 * 1024));
  void send("/SetB", unary(10 * 1024));
  void send("/SetC", unary(8 * 1024));
  answer();
  await first;
  void send("/SetD", unary(40 * 1024));
  void send("/SetE", unary(65 * 1024));
  expect(sent.map(([, keepalive]) => keepalive)).toEqual([true, false, true, true, false]);
});

it("is how the web sends its calls, and only the web", async () => {
  for (const client of ["web", "android"] as const) {
    const kept: Record<string, boolean> = {};
    const api = createApi({
      baseUrl: "https://tokuly.test",
      client,
      clock: { note: () => {}, now: Date.now },
      fetch: (async (input: string, init: RequestInit) => {
        kept[input.split("/").pop() ?? ""] = init.keepalive ?? false;
        return Response.json({ code: "unauthenticated" }, { status: 401 });
      }) as typeof globalThis.fetch,
    });
    await api
      .service(MediaService)
      .abortUpload({})
      .catch(() => {});
    await api
      .service(MediaService)
      .getAsset({})
      .catch(() => {});
    expect(kept).toMatchObject({ AbortUpload: client === "web", GetAsset: false });
  }
});
