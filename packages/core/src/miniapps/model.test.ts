import { create } from "@bufbuild/protobuf";
import { Code, ConnectError } from "@connectrpc/connect";
import { community } from "@tokuly/api";
import { AuthorizeMiniAppResponseSchema } from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { describe, expect, it } from "vitest";
import { firstMiniAppLink } from "./first-link";
import { firstMiniAppOf, readMiniAppLink } from "./link";
import {
  admit,
  authorizeMiniApp,
  cardOffer,
  grantOf,
  miniAppHref,
  miniAppLinkAlone,
  miniAppMessage,
  nextStep,
  opening,
  personOf,
  placeOf,
  postedCard,
  QUIET_AFTER_NO_MS,
  threadPlace,
} from "./model";

const ID = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
const WEB = "https://tokuly.app";

describe("mini app addresses", () => {
  it("builds the page address with what it opens with", () => {
    expect(miniAppHref(ID)).toBe(`/miniapps/${ID}`);
    expect(
      miniAppHref(ID, {
        path: "/?total=3600",
        place: { kind: "conversation", id: "c1" },
        origin: "https://warikan.example",
      }),
    ).toBe(`/miniapps/${ID}?p=%2F%3Ftotal%3D3600&c=c1&o=https%3A%2F%2Fwarikan.example`);
  });

  it("carries the place it was opened from, and the page to come back to where that is no conversation", () => {
    const from = "/g/neko/t/abc";
    for (const [kind, search] of [
      ["conversation", "?c=u1"],
      ["thread", `?t=u1&b=${encodeURIComponent(from)}`],
    ] as const) {
      const place = { kind, id: "u1" };
      const href = miniAppHref(ID, { place, from });
      expect(href).toBe(`/miniapps/${ID}${search}`);
      expect(placeOf(Object.fromEntries(new URL(href, WEB).searchParams))).toEqual(place);
    }
    expect(placeOf({})).toBeUndefined();
    expect(
      threadPlace({ id: "u1", viewer: create(community.ThreadViewerSchema, { canReply: true }) }),
    ).toEqual({
      kind: "thread",
      id: "u1",
    });
    expect(threadPlace({ id: "u1", viewer: create(community.ThreadViewerSchema) })).toBeUndefined();
  });

  it("names a draft before its origin", () => {
    expect(miniAppHref(ID, { draft: true, origin: "http://localhost:5173" })).toBe(
      `/miniapps/${ID}?draft=1&o=http%3A%2F%2Flocalhost%3A5173`,
    );
  });

  it("finds the first link to a mini app in a text, past other links", () => {
    const text = `みて https://example.com/a ${WEB}/notes/1 「${WEB}/miniapps/${ID}?p=%2Fa」 ${WEB}/miniapps/${ID}`;
    expect(firstMiniAppLink(text, WEB)).toEqual({ appId: ID, path: "/a" });
    expect(firstMiniAppLink(`${WEB}/notes/1 /miniapps/${ID}`, WEB)).toBeUndefined();
  });

  it("finds the first mini app in a list of links", () => {
    const urls = [`${WEB}/notes/1`, "https://example.com", "", `${WEB}/miniapps/${ID}?p=%2Fa`];
    expect(firstMiniAppOf([...urls, `${WEB}/miniapps/${ID}`], WEB)).toEqual({
      appId: ID,
      path: "/a",
    });
    expect(firstMiniAppOf(urls.slice(0, 3), WEB)).toBeUndefined();
  });

  it("names the page a mini app was opened from", () => {
    expect(miniAppHref(ID, { from: "/c/neko/t/1?x=2" })).toBe(
      `/miniapps/${ID}?b=%2Fc%2Fneko%2Ft%2F1%3Fx%3D2`,
    );
  });

  it("reads links to mini apps on this site only", () => {
    expect(readMiniAppLink(`${WEB}/miniapps/${ID}?p=%2F%3Ftotal%3D3600`, WEB)).toEqual({
      appId: ID,
      path: "/?total=3600",
    });
    expect(readMiniAppLink(`/miniapps/${ID.toUpperCase()}`, WEB)).toEqual({ appId: ID, path: "" });
    expect(
      readMiniAppLink(
        `https://とくりー.ゆき.com/miniapps/${ID}`,
        "https://xn--y8j6b9ett.xn--w8j2f.com",
      ),
    ).toEqual({ appId: ID, path: "" });
    for (const href of [
      `https://evil.example/miniapps/${ID}`,
      `${WEB}/miniapps/not-an-id`,
      `${WEB}/miniapps/${ID}/more`,
      `${WEB}/developers/apps/${ID}`,
      "javascript:alert(1)",
    ])
      expect(readMiniAppLink(href, WEB), href).toBeUndefined();
  });

  it("offers a posted card's buttons to whoever may open the mini app, and knows their number from the start", () => {
    const buttons = [
      { label: "行ける", path: "/?a=2" },
      { label: "はじめから", path: "/" },
    ];
    const card = postedCard({ title: "日程", text: "", path: "/", buttons }, ID);
    expect(card).toMatchObject({ appId: ID, title: "日程", buttons });
    const offered = {
      path: "",
      buttons: [
        { label: "行ける", path: "/?a=2" },
        { label: "はじめから", path: "" },
      ],
    };
    expect(cardOffer(card, { isPending: true })).toEqual({ state: "reading", ...offered });
    expect(cardOffer(card, { isPending: false, data: { miniApp: {} } })).toEqual({
      state: "open",
      ...offered,
    });
    expect(cardOffer(card, { isPending: false })).toEqual({ state: "closed", ...offered });
  });

  it("sends a mini app itself as its link alone, which every client draws as its card", () => {
    const message = miniAppMessage(ID, `${WEB}/chat/x`);
    expect(message).toBe(`${WEB}/miniapps/${ID}`);
    expect(readMiniAppLink(message, WEB)).toEqual({ appId: ID, path: "" });
  });

  it("knows a message that is nothing but a mini app's link", () => {
    expect(miniAppLinkAlone(` ${WEB}/miniapps/${ID}\n`, WEB)).toEqual({ appId: ID, path: "" });
    expect(miniAppLinkAlone(`割り勘\n${WEB}/miniapps/${ID}`, WEB)).toBeUndefined();
    expect(miniAppLinkAlone(`${WEB}/miniapps/${ID} みて`, WEB)).toBeUndefined();
    expect(miniAppLinkAlone("https://elsewhere.example/miniapps/x", WEB)).toBeUndefined();
    expect(miniAppLinkAlone("", WEB)).toBeUndefined();
  });
});

describe("nextStep", () => {
  const state = { requested: ["profile"], granted: [] as string[], inConversation: true };

  it("asks once for a requested scope, then runs", () => {
    expect(nextStep({ method: "getProfile" }, state)).toEqual({ kind: "ask", scope: "profile" });
    expect(nextStep({ method: "getProfile" }, { ...state, granted: ["profile"] })).toEqual({
      kind: "run",
    });
  });

  it("refuses scopes the manifest never asked for, whatever was granted", () => {
    expect(
      nextStep({ method: "pickFriends", max: 3 }, { ...state, granted: ["friends"] }),
    ).toMatchObject({
      kind: "refuse",
      code: "SCOPE_NOT_REQUESTED",
    });
  });

  it("shares only into a conversation", () => {
    const share = {
      method: "shareCard" as const,
      card: { title: "t", text: "", path: "/", buttons: [] },
    };
    expect(nextStep(share, state)).toEqual({ kind: "run" });
    expect(nextStep(share, { ...state, inConversation: false })).toMatchObject({
      code: "NOT_IN_CONVERSATION",
    });
  });
});

describe("personOf", () => {
  it("hands over the mini app's own ID, a name and a picture, nothing else", () => {
    const person = personOf({
      $typeName: "tokuly.dev.v1.MiniAppPerson",
      userId: "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b",
      appUserId: "k3x9AbQ2fT1mZ8pLw0sYvA",
      name: "ゆい",
      avatarUrl: "",
    });
    expect(person).toEqual({ id: "k3x9AbQ2fT1mZ8pLw0sYvA", name: "ゆい", avatarUrl: "" });
  });
});

describe("admit", () => {
  const state = {
    requested: ["profile", "friends"],
    granted: ["profile"],
    inConversation: true,
    waiting: false,
    quietUntil: 0,
    now: 10_000,
  };
  const share = {
    method: "shareCard" as const,
    card: { title: "t", text: "", path: "/", buttons: [] },
  };

  it("asks one question at a time; hello is always answered", () => {
    expect(admit({ method: "getProfile" }, { ...state, waiting: true })).toMatchObject({
      code: "BUSY",
    });
    expect(admit({ method: "hello" }, { ...state, waiting: true })).toEqual({ kind: "run" });
    const authorize = { method: "authorize" as const, scopes: ["chat:read"], codeChallenge: "c" };
    expect(admit(authorize, { ...state, waiting: true })).toMatchObject({ code: "BUSY" });
    // The server says whether it needs a sheet; one that needs none is answered at any time.
    expect(admit(authorize, { ...state, quietUntil: state.now + 1 })).toEqual({ kind: "run" });
  });

  it("opens no sheet for a moment after a no, but answers what needs none", () => {
    const quiet = { ...state, quietUntil: state.now + QUIET_AFTER_NO_MS };
    for (const call of [{ method: "pickFriends" as const, max: 3 }, share])
      expect(admit(call, quiet), call.method).toMatchObject({ code: "BUSY" });
    expect(admit({ method: "getProfile" }, { ...quiet, granted: [] })).toMatchObject({
      code: "BUSY",
    });
    expect(admit({ method: "getProfile" }, quiet)).toEqual({ kind: "run" });
    expect(admit(share, { ...state, quietUntil: state.now })).toEqual({ kind: "run" });
  });

  it("takes a payment for what the person answers each time, with a scope of its own", () => {
    const pay = {
      method: "pay" as const,
      amount: 100,
      title: "ヒント5回",
      reference: "",
      idempotencyKey: "order-0001",
    };
    expect(admit(pay, state)).toMatchObject({ code: "SCOPE_NOT_REQUESTED" });
    const asking = { ...state, requested: ["wallet:write"], granted: [] };
    expect(admit(pay, asking)).toEqual({ kind: "ask", scope: "wallet:write" });
    const allowed = { ...asking, granted: ["wallet:write"] };
    expect(admit(pay, allowed)).toEqual({ kind: "run" });
    expect(admit(pay, { ...allowed, waiting: true })).toMatchObject({ code: "BUSY" });
    expect(admit(pay, { ...allowed, quietUntil: state.now + 1 })).toMatchObject({ code: "BUSY" });
  });

  it("asks for the position each time, whatever the manifest says", () => {
    const here = { method: "getCurrentPosition" as const };
    const bare = { ...state, requested: [], granted: [], inConversation: false };
    expect(admit(here, bare)).toEqual({ kind: "run" });
    expect(admit(here, { ...bare, waiting: true })).toMatchObject({ code: "BUSY" });
    expect(admit(here, { ...bare, quietUntil: state.now + 1 })).toMatchObject({ code: "BUSY" });
  });

  it("keeps the refusals of nextStep", () => {
    expect(admit(share, { ...state, inConversation: false })).toMatchObject({
      code: "NOT_IN_CONVERSATION",
    });
  });
});

describe("opening", () => {
  const base = {
    appId: ID,
    apiUrl: `${WEB}/api`,
    launchUrl: "https://warikan.example/app/",
    cardPath: undefined,
    language: "ja-JP",
    inConversation: true,
    granted: ["profile", "chat:read"],
  };

  it("loads the launch URL and says what is granted and where the API is", () => {
    expect(opening(base)).toEqual({
      src: "https://warikan.example/app/",
      launch: {
        path: "/app/",
        language: "ja",
        inConversation: true,
        grantedScopes: ["profile", "chat:read"],
        clientId: ID,
        api: { baseUrl: `${WEB}/api`, version: expect.stringMatching(/^\d+\.\d+$/) },
      },
    });
  });

  it("loads a card's page on the approved origin only", () => {
    expect(opening({ ...base, cardPath: "/?total=3600", language: "en" })).toMatchObject({
      src: "https://warikan.example/?total=3600",
      launch: { path: "/?total=3600", language: "en" },
    });
    expect(opening({ ...base, cardPath: "//evil.example/" }).src).toBe(base.launchUrl);
  });
});

describe("authorizeMiniApp", () => {
  const response = (code: string, toAllow: string[]) => async () =>
    create(AuthorizeMiniAppResponseSchema, { code, toAllow: toAllow.map((scope) => ({ scope })) });
  const refused = (reason: string) => async () => {
    throw new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });
  };

  it("hands on the code, or what the person has to be asked first", async () => {
    expect(await authorizeMiniApp(response("one-time", []), false)).toEqual({
      kind: "code",
      code: "one-time",
    });
    const next = await authorizeMiniApp(response("", ["chat:read", "geo:read"]), false);
    expect(next.kind === "ask" && next.scopes.map(({ scope }) => scope)).toEqual([
      "chat:read",
      "geo:read",
    ]);
  });

  it("does not ask twice in a row: what is missing after a yes was withdrawn", async () => {
    expect(await authorizeMiniApp(response("", ["chat:read"]), true)).toMatchObject({
      kind: "refuse",
      code: "CONSENT_DENIED",
    });
  });

  it("says why not in the bridge's words", async () => {
    for (const [reason, code] of [
      ["SCOPE_NOT_REQUESTED", "SCOPE_NOT_REQUESTED"],
      ["SCOPES_REQUIRED", "INVALID_REQUEST"],
      ["CODE_CHALLENGE_INVALID", "INVALID_REQUEST"],
      ["RATE_LIMITED", "RATE_LIMITED"],
      ["MINI_APP_NOT_FOUND", "UNAVAILABLE"],
    ] as const)
      expect(await authorizeMiniApp(refused(reason), false), reason).toMatchObject({
        kind: "refuse",
        code,
      });
    expect(await authorizeMiniApp(async () => undefined, false)).toMatchObject({
      code: "UNAVAILABLE",
    });
  });
});

describe("grantOf", () => {
  it("knows reading as the first half of writing", () => {
    expect(grantOf("chat:write", ["chat:write"])).toBe("all");
    expect(grantOf("chat:write", ["chat:read"])).toBe("read");
    expect(grantOf("chat:read", ["geo:read"])).toBeUndefined();
    expect(grantOf("profile", [])).toBeUndefined();
    // A power with a name of its own is not half given by the levels of its domain.
    expect(grantOf("live:broadcast", ["live:read", "live:write"])).toBeUndefined();
  });
});
