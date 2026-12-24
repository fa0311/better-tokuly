import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { VAULT } from "#/features/session/vault";
import { api, resetApi } from "#/lib/api";
import { LEAVE_TIMEOUT_MS } from "#/seams/lifecycle";
import type { Account } from "../account";
import {
  enterAccount,
  removeParkedAccount,
  settleDeparted,
  signOut,
  signOutDevice,
  startSession,
} from "../session";
import { useSessionStore } from "../store";
import { sweepAccounts } from "../sweep";
import { departedTokens, parkedTokens } from "../vault";

/** Two features' hooks (`lifecycle.ts`), as the registry lists them. */
const mockBeforeLeave = jest.fn<Promise<void> | void, [Account]>();
const mockBeforeEnd = jest.fn<Promise<unknown>, []>();
const mockKeepOnly = jest.fn<void, [string[]]>();
const mockOtherBeforeLeave = jest.fn<Promise<void> | void, [Account]>();
jest.mock("#/generated/seams/lifecycle", () => ({
  __esModule: true,
  default: [
    {
      beforeLeave: (account: Account) => mockBeforeLeave(account),
      beforeEnd: () => mockBeforeEnd(),
      keepOnly: (held: ReadonlySet<string>) => mockKeepOnly([...held].sort()),
    },
    { beforeLeave: (account: Account) => mockOtherBeforeLeave(account) },
  ],
}));

/** The server, at the edge: what it was asked, as whom. */
const calls: string[] = [];
const ended = new Set<string>();

const answer = (user: string, refreshToken: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

async function mockServer(input: string, init: { body: Uint8Array; headers?: HeadersInit }) {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  const bearer = new Headers(init.headers).get("authorization")?.replace("Bearer access-", "");
  calls.push(`${method} as ${bearer}`);
  let body = new Uint8Array();
  if (method === "SignOut" && bearer) ended.add(bearer);
  if (method === "RefreshToken") {
    const { refreshToken } = fromBinary(identity.RefreshTokenRequestSchema, init.body);
    const user = refreshToken.replace(/^rt-/, "").replace(/-\d+$/, "");
    if (ended.has(user))
      return new Response(JSON.stringify({ code: "unauthenticated", message: "ended" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    body = toBinary(identity.AuthResponseSchema, answer(user, `${refreshToken}-1`));
  }
  return new Response(body as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array; headers?: HeadersInit }) =>
    mockServer(input, init),
}));

beforeEach(async () => {
  calls.length = 0;
  ended.clear();
  mockBeforeLeave.mockReset();
  mockOtherBeforeLeave.mockReset();
  mockKeepOnly.mockReset();
  mockBeforeEnd.mockReset().mockResolvedValue(undefined);
  const { writeJson } = jest.requireActual("#/platform/secure-storage");
  await writeJson(VAULT.parked, {});
  await writeJson(VAULT.departed, {});
  resetApi();
  await api().session.adopt(answer("main", "rt-main"));
  useSessionStore.setState({ state: api().session.state, generation: 0 });
});

describe("a feature's beforeLeave", () => {
  it("runs on a sign-out, as the account that leaves, before the server ends its session", async () => {
    const main = api();
    mockBeforeLeave.mockImplementation((account) => {
      expect(account).toEqual({ sessionId: "s-main", userId: "main", api: main });
      expect(api()).toBe(main);
      calls.push("the feature's goodbye");
    });

    await signOut();

    // Told once more as what left the device: the first answer may be lost.
    expect(calls).toEqual([
      "the feature's goodbye",
      "SignOut as main",
      "RemoveDeviceAccount as undefined",
    ]);
    expect(mockOtherBeforeLeave).toHaveBeenCalledTimes(1);
    expect(useSessionStore.getState().state.status).toBe("signedOut");
  });

  it("runs when another account is added beside the one in use, before that one is parked", async () => {
    const parkedThen: unknown[] = [];
    mockBeforeLeave.mockImplementation(async () => void parkedThen.push(await parkedTokens()));

    await enterAccount(answer("alt", "rt-alt"));

    expect(parkedThen).toEqual([{}]);
    expect(await parkedTokens()).toEqual({ "s-main": "rt-main" });
    const { state } = useSessionStore.getState();
    expect(state.status === "signedIn" && state.me.user?.id).toBe("alt");
  });

  it("does not run when nobody is signed in", async () => {
    await signOut();
    mockBeforeLeave.mockClear();

    await enterAccount(answer("alt", "rt-alt"));

    expect(mockBeforeLeave).not.toHaveBeenCalled();
  });

  it("is left behind when it fails or hangs: the account still leaves", async () => {
    jest.useFakeTimers();
    try {
      mockBeforeLeave.mockImplementation(() => new Promise(() => {}));
      mockOtherBeforeLeave.mockImplementation(() => {
        throw new Error("the feature broke");
      });

      const leaving = signOut();
      await jest.advanceTimersByTimeAsync(LEAVE_TIMEOUT_MS - 1);
      expect(useSessionStore.getState().state.status).toBe("signedIn");
      await jest.advanceTimersByTimeAsync(1);
      await leaving;

      expect(useSessionStore.getState().state.status).toBe("signedOut");
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("a feature's beforeEnd", () => {
  beforeEach(async () => {
    // `main` signed out while the server could not be told: its session waits aside.
    const { writeJson } = jest.requireActual("#/platform/secure-storage");
    await writeJson(VAULT.departed, {
      "s-main": { token: "rt-main", allSessions: false },
    });
  });

  it("runs before the server ends the session", async () => {
    mockBeforeEnd.mockImplementation(async () => calls.push("the feature lets go"));

    await settleDeparted();

    expect(calls).toEqual(["the feature lets go", "RemoveDeviceAccount as main"]);
    expect(await departedTokens()).toEqual({});
  });

  it("keeps the session aside when it fails, for the next start", async () => {
    mockBeforeEnd.mockRejectedValueOnce(new Error("offline again"));

    await settleDeparted();

    expect(calls).toEqual([]);
    expect(Object.keys(await departedTokens())).toEqual(["s-main"]);

    await settleDeparted();
    expect(calls).toEqual(["RemoveDeviceAccount as main"]);
    expect(await departedTokens()).toEqual({});
  });
});

describe("a feature's keepOnly", () => {
  /** `alt` in use, `main` set aside. */
  async function two() {
    await startSession();
    await enterAccount(answer("alt", "rt-alt"));
    await waitFor(() => expect(mockKeepOnly).toHaveBeenCalled());
    mockKeepOnly.mockClear();
  }

  it("names every session the device holds at a start, the set-aside ones too", async () => {
    const { writeJson } = jest.requireActual("#/platform/secure-storage");
    await writeJson(VAULT.parked, { "s-alt": "rt-alt" });
    await startSession();
    await waitFor(() => expect(mockKeepOnly.mock.calls).toEqual([[["s-alt", "s-main"]]]));
  });

  it("is not asked when another account is added: the one in use before is only set aside", async () => {
    await two();
    expect(await parkedTokens()).toEqual({ "s-main": "rt-main-1" });
    expect(mockKeepOnly).not.toHaveBeenCalled();
  });

  it("names the others when the account in use signed out", async () => {
    await two();
    await signOut();
    expect(mockKeepOnly).toHaveBeenLastCalledWith(["s-main"]);
  });

  it("names nobody when every account signed out", async () => {
    await two();
    await signOutDevice();
    expect(mockKeepOnly).toHaveBeenLastCalledWith([]);
  });

  it("names the others when a set-aside account is taken off the device", async () => {
    await two();
    await removeParkedAccount("s-main");
    expect(mockKeepOnly.mock.calls).toEqual([[["s-alt"]]]);
  });

  it("names the others when the server ended the session in use", async () => {
    await two();
    ended.add("alt");
    await api().session.refresh();
    expect(useSessionStore.getState().state.status).toBe("signedOut");
    await waitFor(() => expect(mockKeepOnly.mock.calls).toEqual([[["s-main"]]]));
  });

  it("is not asked while a token waits for the next start: it does not say whose it is", async () => {
    await startSession();
    await waitFor(() => expect(mockKeepOnly).toHaveBeenCalled());
    mockKeepOnly.mockClear();
    useSessionStore.setState({ state: { status: "signedOut", resumable: true } });
    await sweepAccounts();
    expect(mockKeepOnly).not.toHaveBeenCalled();
  });
});
