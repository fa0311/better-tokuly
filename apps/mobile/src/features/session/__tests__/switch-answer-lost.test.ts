import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, identity } from "@tokuly/api";
import * as SecureStore from "expo-secure-store";
import { api, resetApi } from "#/lib/api";
import type { Account } from "../account";
import { readKeptDrafts, writeKeptDrafts } from "../kept";
import { startSession, switchAccount } from "../session";
import { useSessionStore } from "../store";
import { activeTokenStore, parkedTokens, VAULT } from "../vault";

const mockBeforeLeave = jest.fn();
jest.mock("#/generated/seams/lifecycle", () => ({
  __esModule: true,
  default: [{ beforeLeave: (account: Account) => mockBeforeLeave(account.sessionId) }],
}));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);

const answer = (user: string, refreshToken: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

/**
 * The server, at the edge: one of the two accounts is in use, the other parked. A switch may go
 * through with its answer lost.
 */
let inUse: "main" | "alt";
let loseAnswer = false;
let asksForCode = false;
const switches: { to: string; beside: string[] }[] = [];

const ok = (body: identity.AuthResponse) =>
  new Response(toBinary(identity.AuthResponseSchema, body) as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });

async function mockServer(input: string, init: { body: Uint8Array }): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  if (method === "RefreshToken") {
    const { refreshToken } = fromBinary(identity.RefreshTokenRequestSchema, init.body);
    const user = refreshToken.split("-")[1] ?? "";
    if (user === inUse) return ok(answer(user, `rt-${user}-r`));
    return new Response(JSON.stringify({ code: "failed_precondition", message: "parked" }), {
      status: 400,
      headers: { "content-type": "application/json", "x-tokuly-error": "SWITCH_REQUIRED" },
    });
  }
  if (method === "SwitchAccount") {
    const request = fromBinary(identity.SwitchAccountRequestSchema, init.body);
    const user = request.refreshToken.split("-")[1] as "main" | "alt";
    switches.push({ to: request.refreshToken, beside: request.parkedRefreshTokens });
    if (asksForCode && !request.totpCode)
      return ok(create(identity.AuthResponseSchema, { mfaRequired: true, sessionId: `s-${user}` }));
    inUse = user;
    if (loseAnswer) {
      loseAnswer = false;
      throw new Error("the connection was lost");
    }
    return ok(answer(user, `rt-${user}-s`));
  }
  return new Response(new Uint8Array() as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array }) => mockServer(input, init),
}));

const settled = () => new Promise((resolve) => setTimeout(resolve, 50));

/** `main` is in use, `alt` parked; the switch to `alt` goes through and its answer is lost. */
beforeEach(async () => {
  inUse = "main";
  asksForCode = false;
  mockBeforeLeave.mockClear();
  switches.length = 0;
  resetApi();
  await activeTokenStore.set("rt-main");
  const { writeJson } = jest.requireActual("#/platform/secure-storage");
  await writeJson(VAULT.parked, { "s-alt": "rt-alt" });
  await startSession();
  loseAnswer = true;
  await expect(switchAccount("s-alt")).rejects.toThrow();
  expect(inUse).toBe("alt");
  switches.length = 0;
});

describe("a switch whose answer was lost", () => {
  it("leaves the account in use as it was: its next refresh switches back to it", async () => {
    expect(await api().session.refresh()).toBe(true);

    expect(switches).toEqual([{ to: "rt-main-r", beside: ["rt-alt"] }]);
    expect(inUse).toBe("main");
    const { state } = useSessionStore.getState();
    expect(state.status === "signedIn" && state.sessionId).toBe("s-main");
    expect(await activeTokenStore.get()).toBe("rt-main-s");
    expect(await parkedTokens()).toEqual({ "s-alt": "rt-alt" });
  });

  it("keeps the account among the ones to continue as when it asks for its second factor", async () => {
    asksForCode = true;
    expect(await api().session.refresh()).toBe(false);
    await settled();

    expect(useSessionStore.getState().state.status).toBe("signedOut");
    expect(await activeTokenStore.get()).toBeNull();
    expect(await parkedTokens()).toEqual({ "s-alt": "rt-alt", "s-main": "rt-main-r" });
    expect(mockBeforeLeave.mock.calls).toEqual([["s-main"]]);
    await expect(switchAccount("s-main", "123456")).resolves.toBe("switched");
    const { state } = useSessionStore.getState();
    expect(state.status === "signedIn" && state.sessionId).toBe("s-main");
  });

  it("keeps the account's drafts when it asks for its second factor, also at a start", async () => {
    writeKeptDrafts("s-main", "typed");
    asksForCode = true;
    // Each look into a phone's secure storage takes a moment.
    const read = jest.mocked(SecureStore.getItemAsync);
    const atOnce = read.getMockImplementation();
    if (!atOnce) throw new Error("the secure storage is not a mock");
    read.mockImplementation(async (...asked) => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      return atOnce(...asked);
    });
    // The app was closed meanwhile, and starts again.
    resetApi();
    await startSession();
    await settled();
    read.mockImplementation(atOnce);

    expect(await parkedTokens()).toEqual({ "s-alt": "rt-alt", "s-main": "rt-main-r" });
    expect(await readKeptDrafts("s-main")).toBe("typed");
    // Its pushes, from the launch before, are not for whoever comes next.
    expect(mockBeforeLeave.mock.calls).toEqual([["s-main"]]);
  });
});
