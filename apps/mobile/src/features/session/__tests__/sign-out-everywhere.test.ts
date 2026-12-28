import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, identity } from "@tokuly/api";
import { api, resetApi } from "#/lib/api";
import { settleDeparted, signOut } from "../session";
import { useSessionStore } from "../store";
import { departedTokens } from "../vault";

jest.mock("#/generated/seams/lifecycle", () => ({ __esModule: true, default: [] }));

/** The server, at the edge: what it was asked. `main` may be in use there or parked by a switch. */
const calls: string[] = [];
let offline = false;
let parkedThere = false;
let ended = false;

const answer = (user: string, refreshToken: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

const ok = (body = new Uint8Array()) =>
  new Response(body as BodyInit, { status: 200, headers: { "content-type": "application/proto" } });
const refuse = (status: number, code: string, reason: string) =>
  new Response(JSON.stringify({ code, message: reason }), {
    status,
    headers: { "content-type": "application/json", "x-tokuly-error": reason },
  });

async function mockServer(input: string, init: { body: Uint8Array; headers?: HeadersInit }) {
  if (offline) throw new TypeError("Network request failed");
  const method = new URL(input).pathname.split("/").pop() ?? "";
  const bearer = new Headers(init.headers).get("authorization")?.replace("Bearer access-", "");
  switch (method) {
    case "RefreshToken": {
      calls.push("RefreshToken");
      if (ended) return refuse(401, "unauthenticated", "SESSION_REVOKED");
      if (parkedThere) return refuse(400, "failed_precondition", "SWITCH_REQUIRED");
      return ok(toBinary(identity.AuthResponseSchema, answer("main", "rt-main-1")));
    }
    case "SignOut": {
      const { allSessions } = fromBinary(identity.SignOutRequestSchema, init.body);
      calls.push(`SignOut as ${bearer}${allSessions ? " everywhere" : ""}`);
      // Said yes to either way, and nothing ends when nobody is named.
      if (bearer) ended = true;
      return ok();
    }
    case "RemoveDeviceAccount": {
      const request = fromBinary(identity.RemoveDeviceAccountRequestSchema, init.body);
      if (ended) return refuse(404, "not_found", "ACCOUNT_NOT_ON_DEVICE");
      calls.push(`end ${request.refreshToken}${request.allSessions ? " everywhere" : ""}`);
      ended = true;
      return ok();
    }
    default:
      calls.push(`${method} as ${bearer}`);
      return ok();
  }
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array; headers?: HeadersInit }) =>
    mockServer(input, init),
}));

beforeEach(async () => {
  calls.length = 0;
  ended = false;
  parkedThere = false;
  offline = false;
  resetApi();
  await api().session.adopt(answer("main", "rt-main"));
  useSessionStore.setState({ state: api().session.state, generation: 0 });
});

describe("signing out of every session", () => {
  it("offline, is kept as everywhere, said so, and done once the phone is back online", async () => {
    offline = true;
    await expect(signOut(true)).resolves.toEqual({ everywherePending: true });
    expect(useSessionStore.getState().state.status).toBe("signedOut");

    // Next launches: still offline, then online.
    await settleDeparted();
    expect(calls).toEqual([]);
    offline = false;
    await settleDeparted();
    expect(calls).toEqual(["end rt-main everywhere"]);
    calls.length = 0;
    await settleDeparted();
    expect(calls).toEqual([]);
  });

  it("online, is done at once and nothing is left pending", async () => {
    await expect(signOut(true)).resolves.toEqual({ everywherePending: false });
    expect(calls).toEqual(["SignOut as main everywhere"]);
  });

  it("reaches the server for an account that is parked there, which gets no access token", async () => {
    offline = true;
    await signOut(true);
    parkedThere = true;
    offline = false;
    await settleDeparted();
    expect(calls).toEqual(["end rt-main everywhere"]);
    expect(await departedTokens()).toEqual({});
  });

  it("is done at once by the refresh token when the access token has run out", async () => {
    const now = jest.spyOn(Date, "now").mockReturnValue(Date.now() + 60 * 60_000);
    try {
      await expect(signOut(true)).resolves.toEqual({ everywherePending: false });
    } finally {
      now.mockRestore();
    }
    // Neither a sign-out that names nobody, which the server would say yes to, nor a refresh first.
    expect(calls).toEqual(["end rt-main everywhere"]);
    expect(await departedTokens()).toEqual({});
  });

  it("is forgotten when the server had ended the session already", async () => {
    offline = true;
    await signOut();
    offline = false;
    ended = true;
    await settleDeparted();
    expect(await departedTokens()).toEqual({});
  });
});
