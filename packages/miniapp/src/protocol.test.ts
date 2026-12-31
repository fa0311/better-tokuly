import { describe, expect, it } from "vitest";
import {
  answer,
  cardTarget,
  isCardPath,
  readRequest,
  readResponse,
  refuse,
  requestOf,
  scopeOf,
} from "./protocol.ts";

/** A call as the old tests wrote it (`{ method, …fields }`), sent as JSON-RPC 2.0. */
const request = (call: unknown, id: unknown = "1") => {
  const { method, ...params } = (call ?? {}) as { method?: unknown };
  return {
    jsonrpc: "2.0",
    id,
    method: typeof method === "string" ? `tokuly/${method}` : method,
    params: method === "hello" ? { protocol: 2 } : params,
  };
};

describe("readRequest", () => {
  it("ignores what is not a request of the protocol", () => {
    for (const data of [
      null,
      "hello",
      { method: "tokuly/getProfile" },
      { jsonrpc: "1.0", id: "1", method: "tokuly/hello" },
      // Another JSON-RPC talker on the page: its methods are not under `tokuly/`.
      { jsonrpc: "2.0", id: "1", method: "ui/initialize" },
      { jsonrpc: "2.0", id: "1", method: "hello" },
      // A notification (no id) and a batch: neither is read.
      { jsonrpc: "2.0", method: "tokuly/hello", params: { protocol: 2 } },
      [request({ method: "hello" })],
      request({ method: "hello" }, ""),
      request({ method: "hello" }, null),
      request({ method: "hello" }, 1.5),
      request({ method: "hello" }, "x".repeat(65)),
    ])
      expect(readRequest(data)).toBeUndefined();
  });

  it("takes the id as JSON-RPC has it, a string or a whole number, and gives it back unchanged", () => {
    expect(readRequest(request({ method: "hello" }, 7))).toEqual({
      id: 7,
      call: { method: "hello" },
    });
    expect(answer(7, { closed: true })).toEqual({
      jsonrpc: "2.0",
      id: 7,
      result: { closed: true },
    });
    expect(answer("a", undefined)).toEqual({ jsonrpc: "2.0", id: "a", result: null });
    expect(refuse(7, "CANCELLED", "closed")).toEqual({
      jsonrpc: "2.0",
      id: 7,
      error: { code: 1003, message: "closed", data: { reason: "CANCELLED" } },
    });
    // The two reasons JSON-RPC has numbers for travel under them.
    expect(refuse("a", "UNKNOWN_METHOD", "").error.code).toBe(-32601);
    expect(refuse("a", "INVALID_REQUEST", "").error.code).toBe(-32602);
  });

  it("writes a call as a request and reads it back the same", () => {
    const buttons = [{ label: "払った", path: "/?paid=1" }];
    const call = {
      method: "shareCard" as const,
      card: { title: "割り勘", text: "", path: "/", buttons },
    };
    expect(requestOf("1", call)).toEqual({
      jsonrpc: "2.0",
      id: "1",
      method: "tokuly/shareCard",
      params: { card: call.card },
    });
    expect(readRequest(requestOf("1", call))).toEqual({ id: "1", call });
    // Params may be left out where a method takes none.
    expect(readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/close" })).toEqual({
      id: "1",
      call: { method: "close" },
    });
  });

  it("refuses a hello for another version of the protocol", () => {
    for (const params of [undefined, {}, { protocol: 1 }, { protocol: 3 }, { protocol: "2" }])
      expect(
        readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/hello", params }),
        JSON.stringify(params),
      ).toMatchObject({
        id: "1",
        error: {
          code: "PROTOCOL_MISMATCH",
          message: expect.stringContaining("version 2 of the mini app protocol"),
        },
      });
    const said = (protocol: number) =>
      readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/hello", params: { protocol } });
    // Which side has to be updated.
    expect(said(1)).toMatchObject({
      error: { message: expect.stringContaining("current @tokuly/miniapp") },
    });
    expect(said(3)).toMatchObject({ error: { message: expect.stringContaining("older") } });
  });

  it("reads the calls", () => {
    expect(readRequest(request({ method: "getProfile", extra: true }))).toEqual({
      id: "1",
      call: { method: "getProfile" },
    });
    expect(readRequest(request({ method: "pickFriends" }))).toEqual({
      id: "1",
      call: { method: "pickFriends", max: 20 },
    });
    expect(
      readRequest(
        request({ method: "shareCard", card: { title: " 割り勘 ", text: "1人 ¥1,200" } }),
      ),
    ).toEqual({
      id: "1",
      call: {
        method: "shareCard",
        card: { title: "割り勘", text: "1人 ¥1,200", path: "/", buttons: [] },
      },
    });
  });

  it("reads up to three buttons, each with a label and a path of its own", () => {
    const card = (buttons: unknown) =>
      readRequest(request({ method: "shareCard", card: { title: "日程", buttons } }));
    const three = ["行ける", "行けない", "まだ"].map((label) => ({ label, path: `/?a=${label}` }));
    expect(card(three)).toMatchObject({ call: { card: { buttons: three } } });
    expect(card([{ label: " 行ける ", path: "/", onclick: "x" }])).toMatchObject({
      call: { card: { buttons: [{ label: "行ける", path: "/" }] } },
    });
    for (const buttons of [
      [...three, { label: "4", path: "/" }],
      "行ける",
      ["行ける"],
      [{ label: "", path: "/" }],
      [{ label: "あ".repeat(31), path: "/" }],
      [{ label: "two\nlines", path: "/" }],
      [{ label: "ok" }],
      [{ label: "ok", path: "" }],
      [{ label: "ok", path: "https://evil.example/" }],
      [{ label: "ok", path: "//evil.example/" }],
      [{ label: "ok", path: "/\\evil.example/" }],
      [{ label: "ok", path: "/\n/evil.example/" }],
    ])
      expect(card(buttons), JSON.stringify(buttons)).toMatchObject({
        error: { code: "INVALID_REQUEST" },
      });
  });

  it("refuses requests that break a rule", () => {
    const code = (call: unknown) => {
      const read = readRequest(request(call));
      return read && "error" in read ? read.error.code : undefined;
    };
    expect(code({ method: "location" })).toBe("UNKNOWN_METHOD");
    // Params by position name nothing here.
    expect(
      readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/pickFriends", params: [3] }),
    ).toMatchObject({ error: { code: "INVALID_REQUEST" } });
    for (const max of [0, 21, 1.5, "3"])
      expect(code({ method: "pickFriends", max })).toBe("INVALID_REQUEST");
    for (const card of [
      undefined,
      { title: "" },
      { title: "x".repeat(61) },
      { title: "two\nlines" },
      { title: "ok", text: "y".repeat(201) },
      { title: "ok", path: "https://evil.example/" },
      { title: "ok", path: "//evil.example/" },
      { title: "ok", path: "javascript:alert(1)" },
    ])
      expect(code({ method: "shareCard", card }), JSON.stringify(card)).toBe("INVALID_REQUEST");
  });
});

describe("hostile requests", () => {
  it("keeps only the fields the protocol names", () => {
    const read = readRequest(
      JSON.parse(
        `{"jsonrpc":"2.0","id":"1","method":"tokuly/shareCard","params":{"__proto__":{"admin":true},"card":{"title":"t","constructor":{"prototype":{"x":1}},"html":"<b>"}}}`,
      ),
    );
    expect(read).toEqual({
      id: "1",
      call: { method: "shareCard", card: { title: "t", text: "", path: "/", buttons: [] } },
    });
    expect(({} as Record<string, unknown>).admin).toBeUndefined();
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });

  it("refuses fields of the wrong type instead of reading them as something else", () => {
    const code = (call: unknown) => {
      const read = readRequest(request(call));
      return read && "error" in read ? read.error.code : undefined;
    };
    for (const call of [
      { method: "shareCard", card: [] },
      { method: "shareCard", card: "title" },
      { method: "shareCard", card: { title: ["割り勘"] } },
      { method: "shareCard", card: { title: { toString: "x" } } },
      { method: "shareCard", card: { title: "ok", text: 5 } },
      { method: "shareCard", card: { title: "ok", path: ["/"] } },
      { method: "shareCard", card: { title: "ok", path: "/\u0000x", buttons: [] } },
      { method: "shareCard", card: { title: "ok\u0007" } },
      { method: "pickFriends", max: Number.NaN },
      { method: "pickFriends", max: Number.POSITIVE_INFINITY },
      { method: "pickFriends", max: -1 },
    ])
      expect(code(call), JSON.stringify(call)).toBe("INVALID_REQUEST");
    for (const method of ["__proto__", "constructor", "toString", "hasOwnProperty"])
      expect(code({ method }), method).toBe("UNKNOWN_METHOD");
  });

  it("counts limits in characters, so emoji cannot stretch them", () => {
    const card = (title: string) => readRequest(request({ method: "shareCard", card: { title } }));
    expect(card("🍣".repeat(60))).toMatchObject({ call: { card: { title: "🍣".repeat(60) } } });
    expect(card("🍣".repeat(61))).toMatchObject({ error: { code: "INVALID_REQUEST" } });
  });

  it("ignores envelopes that are not the protocol's, however they are dressed", () => {
    for (const data of [
      ["2.0", "1", "tokuly/hello"],
      { jsonrpc: ["2.0"], id: "1", method: "tokuly/hello" },
      { jsonrpc: "2.0", id: ["1"], method: "tokuly/hello" },
      { jsonrpc: "2.0", id: "1", method: ["tokuly/hello"] },
    ])
      expect(readRequest(data)).toBeUndefined();
  });
});

/** RFC 7636 appendix B. */
const CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

describe("authorize", () => {
  const ask = (params: unknown) =>
    readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/authorize", params });

  it("takes scopes and an S256 challenge", () => {
    const params = { scopes: ["chat:write", "account"], codeChallenge: CHALLENGE };
    expect(ask(params)).toEqual({ id: "1", call: { method: "authorize", ...params } });
  });

  it("refuses anything but an S256 challenge", () => {
    for (const codeChallenge of [
      undefined,
      "",
      "plain",
      `${CHALLENGE}=`,
      CHALLENGE.replace("-", "+"),
      CHALLENGE.slice(1),
    ])
      expect(ask({ scopes: ["chat:read"], codeChallenge }), String(codeChallenge)).toMatchObject({
        error: { code: "INVALID_REQUEST" },
      });
  });

  it("refuses a list of scopes that is none", () => {
    for (const scopes of [undefined, [], "chat:read", [""], [7], Array(101).fill("chat:read")])
      expect(ask({ scopes, codeChallenge: CHALLENGE }), String(scopes)).toMatchObject({
        error: { code: "INVALID_REQUEST" },
      });
  });

  it("is gone under its name of version 1", () => {
    expect(
      readRequest({ jsonrpc: "2.0", id: "1", method: "tokuly/requestSignIn", params: {} }),
    ).toMatchObject({ error: { code: "UNKNOWN_METHOD" } });
  });
});

describe("scopes and cards", () => {
  it("names the scope a call needs", () => {
    expect(scopeOf({ method: "getProfile" })).toBe("profile");
    expect(scopeOf({ method: "pickFriends", max: 3 })).toBe("friends");
    // What `authorize` needs is for the server to say.
    expect(
      scopeOf({ method: "authorize", scopes: ["chat:read"], codeChallenge: CHALLENGE }),
    ).toBeUndefined();
    expect(
      scopeOf({ method: "shareCard", card: { title: "t", text: "", path: "/", buttons: [] } }),
    ).toBeUndefined();
  });

  it("keeps a card on the mini app's origin", () => {
    const launch = "https://warikan.example/app/?from=tokuly";
    expect(cardTarget(launch, "/?total=3600")).toBe("https://warikan.example/?total=3600");
    expect(cardTarget(launch, "/app/result#top")).toBe("https://warikan.example/app/result#top");
    for (const path of [
      "//evil.example/",
      "/\\evil.example",
      "/\n/evil.example/",
      "https://evil.example/",
      "app",
    ])
      expect(cardTarget(launch, path), path).toBeUndefined();
    expect(isCardPath(`/${"a".repeat(500)}`)).toBe(false);
    // What was typed after a command makes a longer one.
    expect(cardTarget(launch, `/?text=${"a".repeat(500)}`)).toContain("/?text=aaa");
  });
});

describe("readResponse", () => {
  it("reads answers and refusals of the protocol only", () => {
    expect(readResponse({ jsonrpc: "2.0", id: "1", result: 3 })).toEqual({
      id: "1",
      ok: true,
      result: 3,
    });
    expect(readResponse(answer("1", undefined))).toEqual({ id: "1", ok: true, result: null });
    expect(readResponse(refuse("1", "CANCELLED", "no"))).toEqual({
      id: "1",
      ok: false,
      error: { code: "CANCELLED", message: "no" },
    });
    expect(readResponse({ jsonrpc: "2.0", id: "1" })).toBeUndefined();
    expect(readResponse({ id: "1", result: 3 })).toBeUndefined();
    expect(readResponse({ jsonrpc: "2.0", id: "1", error: "CANCELLED" })).toBeUndefined();
    expect(readResponse({ jsonrpc: "2.0", id: "1", error: { code: "1003" } })).toBeUndefined();
  });

  it("reads the reason by its name, and by its number where the name is missing", () => {
    const error = (more: object) => readResponse({ jsonrpc: "2.0", id: "1", error: more });
    // A reason this SDK does not know yet still answers the call.
    expect(error({ code: 1999, message: 7, data: { reason: "NEW_CODE" } })).toMatchObject({
      ok: false,
      error: { code: "NEW_CODE", message: "" },
    });
    expect(error({ code: 1002, message: "no" })).toMatchObject({
      error: { code: "CONSENT_DENIED" },
    });
    expect(error({ code: -32601, message: "?" })).toMatchObject({
      error: { code: "UNKNOWN_METHOD" },
    });
    expect(error({ code: -32603, message: "?" })).toMatchObject({ error: { code: "UNAVAILABLE" } });
  });
});

describe("pay", () => {
  const juice = {
    method: "pay",
    amount: 50,
    title: " ジュース\n",
    idempotencyKey: "order-7-first",
  };

  it("needs the scope that spends, and reads the title as one line", () => {
    const read = readRequest(request(juice));
    expect(read).toEqual({
      id: "1",
      call: { ...juice, title: "ジュース", reference: "" },
    });
    expect(read && "call" in read && scopeOf(read.call)).toBe("wallet:write");
  });

  it.each([
    ["no coins", { amount: 0 }],
    ["coins taken from the developer", { amount: -5 }],
    ["part of a coin", { amount: 1.5 }],
    ["more than a number holds", { amount: 2 ** 53 }],
    ["an amount in words", { amount: "50" }],
    ["no title", { title: "  " }],
    ["a long title", { title: "x".repeat(81) }],
    ["a long reference", { reference: "x".repeat(201) }],
    ["no key", { idempotencyKey: undefined }],
    ["a short key", { idempotencyKey: "short" }],
    ["a key with a space", { idempotencyKey: "order 7 first" }],
  ])("refuses %s", (_, wrong) => {
    expect(readRequest(request({ ...juice, ...wrong }))).toMatchObject({
      id: "1",
      error: { code: "INVALID_REQUEST" },
    });
  });
});

describe("getCurrentPosition", () => {
  it("needs no scope and takes nothing", () => {
    const read = readRequest(request({ method: "getCurrentPosition", scopes: ["geo:read"] }));
    expect(read).toEqual({ id: "1", call: { method: "getCurrentPosition" } });
    expect(read && "call" in read && scopeOf(read.call)).toBeUndefined();
  });

  it("has a refusal of its own where the device gives none", () => {
    expect(readResponse(refuse("1", "POSITION_UNAVAILABLE", "off"))).toEqual({
      id: "1",
      ok: false,
      error: { code: "POSITION_UNAVAILABLE", message: "off" },
    });
  });
});
