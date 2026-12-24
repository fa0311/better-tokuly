import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, identity, notify } from "@tokuly/api";
import { parkedTokens, VAULT } from "#/features/session/vault";
import { api, resetApi } from "#/lib/api";
import { giveUpForParked } from "../parked";
import { removeParkedAccount, switchAccount } from "../session";
import { useSessionStore } from "../store";

/** Every refresh token the server was sent, by whom: none may be sent twice (that revokes the session). */
const sent: string[] = [];

const answer = (user: string, refreshToken: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

const ok = (body: Uint8Array = new Uint8Array()) =>
  new Response(body as BodyInit, { status: 200, headers: { "content-type": "application/proto" } });

/** How the server refuses to give something up, when it does. */
let refusal: { status: number; code: string; reason: string } | null = null;

const SCHEMAS = {
  SwitchAccount: identity.SwitchAccountRequestSchema,
  RemoveDeviceAccount: identity.RemoveDeviceAccountRequestSchema,
  UnregisterDevice: notify.UnregisterDeviceRequestSchema,
};

async function mockServer(input: string, init: { body: Uint8Array }): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  // Nothing else: a parked account's token is not good for a refresh (`SWITCH_REQUIRED`).
  if (!(method in SCHEMAS)) throw new Error(`the server was asked ${method}`);
  const { refreshToken } = fromBinary(SCHEMAS[method as keyof typeof SCHEMAS], init.body) as {
    refreshToken: string;
  };
  sent.push(`${method} ${refreshToken}`);
  // Something to do for each session takes a moment: the work of several overlaps.
  await new Promise((resolve) => setTimeout(resolve, 20));
  if (method === "SwitchAccount")
    return ok(toBinary(identity.AuthResponseSchema, answer("alt", `${refreshToken}-1`)));
  if (method !== "SwitchAccount" && refusal)
    return new Response(JSON.stringify({ code: refusal.code, message: refusal.reason }), {
      status: refusal.status,
      headers: { "content-type": "application/json", "x-tokuly-error": refusal.reason },
    });
  return ok();
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array }) => mockServer(input, init),
}));

beforeEach(async () => {
  sent.length = 0;
  refusal = null;
  resetApi();
  await api().session.adopt(answer("main", "rt-main"));
  useSessionStore.setState({ state: api().session.state, generation: 0 });
  const { writeJson } = jest.requireActual("#/platform/secure-storage");
  await writeJson(VAULT.parked, { "s-x": "rt-x", "s-alt": "rt-alt" });
});

/** A feature gives something up for a parked account (`notifications/push.ts`). */
const giveUp = (sessionId: string) =>
  giveUpForParked(sessionId, (refreshToken) =>
    api().service(notify.PushService).unregisterDevice({ refreshToken }),
  );

const twice = () =>
  sent.map((line) => line.split(" ")[1]).filter((t, i, all) => all.indexOf(t) !== i);

describe("giving something up for parked accounts", () => {
  it("hands the account's token in, which stays the one it was", async () => {
    await giveUp("s-x");
    expect(sent).toEqual(["UnregisterDevice rt-x"]);
    expect(await parkedTokens()).toEqual({ "s-x": "rt-x", "s-alt": "rt-alt" });
  });

  it("is done when the device or the server no longer has the account", async () => {
    await giveUp("s-gone");
    expect(sent).toEqual([]);
    refusal = { status: 404, code: "not_found", reason: "ACCOUNT_NOT_ON_DEVICE" };
    await expect(giveUp("s-x")).resolves.toBeUndefined();
  });

  it("takes an account the server has signed out already off the device", async () => {
    refusal = { status: 404, code: "not_found", reason: "ACCOUNT_NOT_ON_DEVICE" };
    await removeParkedAccount("s-x");
    expect(await parkedTokens()).toEqual({ "s-alt": "rt-alt" });
  });

  it("is not done when the server is busy, and holds up nothing behind it", async () => {
    refusal = { status: 429, code: "resource_exhausted", reason: "RATE_LIMITED" };
    const owed = giveUp("s-x");
    const switching = switchAccount("s-alt");
    await expect(owed).rejects.toThrow("RATE_LIMITED");
    await expect(switching).resolves.toBe("switched");
  });

  it("never sends a parked token twice when a switch comes while other work is under way", async () => {
    const x = giveUp("s-x");
    const switching = switchAccount("s-alt");
    const alt = giveUp("s-alt");
    await Promise.all([x, switching, alt]);
    expect(twice()).toEqual([]);
  });

  it("nor when an account is removed meanwhile", async () => {
    const x = giveUp("s-x");
    const removing = removeParkedAccount("s-alt");
    const alt = giveUp("s-alt");
    await Promise.all([x, removing, alt]);
    expect(twice()).toEqual([]);
  });
});
