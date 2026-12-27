import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { waitFor } from "@testing-library/react-native";
import { chat, create, identity } from "@tokuly/api";
import type { Account } from "#/features/session/account";
import {
  enterAccount,
  removeParkedAccount,
  signOut,
  startSession,
  switchAccount,
} from "#/features/session/session";
import { useSessionStore } from "#/features/session/store";
import { sweepAccounts } from "#/features/session/sweep";
import { parkedTokens, VAULT } from "#/features/session/vault";
import { api, resetApi } from "#/lib/api";
import { writeJson } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { secretTalks, useSecret } from "../secret/talk";

/** Two accounts on one phone, and what becomes of the secret talks of each. */

jest.mock("#/generated/seams/lifecycle", () => ({
  __esModule: true,
  default: [jest.requireActual("#/features/chat/lifecycle").default],
}));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
let mockBytes = 0;
jest.mock("expo-crypto", () => ({
  ...jest.requireActual("expo-crypto"),
  getRandomBytesAsync: async (length: number) => new Uint8Array(length).fill(++mockBytes),
}));

/** The databases: which are open, and with which key each was opened. */
const mockOpen = new Set<string>();
const mockKeys: Array<[path: string, key: string]> = [];
jest.mock("expo-sqlite", () => ({
  openDatabaseAsync: async (name: string, _options: unknown, directory: string) => {
    const { files: disk } = require("#/testing/files");
    const path = `${directory.replace("file:///", "")}/${name}`;
    if (!disk.has(path)) disk.set(path, "");
    mockOpen.add(path);
    return {
      closeAsync: async () => void mockOpen.delete(path),
      getFirstAsync: async () => ({ cipher_version: "4" }),
      execAsync: async (sql: string) => void mockKeys.push([path, sql]),
    };
  },
}));
/** The engine, as far as its store goes: a sync opens it and puts what a message says on the screen. */
jest.mock("../secret/runtime", () => ({
  openTalks: (account: Account) => {
    const { storageOf } = require("../secret/storage");
    const { useSecret: state } = require("../secret/talk");
    const store = storageOf(account).open();
    store.catch(() => {});
    const read = async (id: string) => {
      await store;
      state.setState({ plain: { [id]: { m: { t: "text", text: `of ${account.userId}` } } } });
    };
    return { sync: read, syncAgain: read, close: async () => (await store).db.close() };
  },
}));

const answer = (user: string, refreshToken: string) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

/** The server, at the edge: which sessions it ended, and whether a switch asks for a code. */
const ended = new Set<string>();
let asksCode = false;
let reachable = true;
/** The session of this account asks for its second factor before it goes on. */
let asksOnRefresh = false;
const userOf = (token: string) => token.replace(/^rt-/, "").replace(/(-\d+)+$/, "");
async function mockServer(input: string, init: { body: Uint8Array }) {
  if (!reachable) throw new TypeError("Network request failed");
  const method = new URL(input).pathname.split("/").pop() ?? "";
  let body = new Uint8Array();
  if (method === "RefreshToken" || method === "SwitchAccount") {
    const { refreshToken, ...rest } = fromBinary(
      method === "RefreshToken"
        ? identity.RefreshTokenRequestSchema
        : identity.SwitchAccountRequestSchema,
      init.body,
    );
    const user = userOf(refreshToken);
    if (ended.has(user))
      return new Response(JSON.stringify({ code: "unauthenticated", message: "ended" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    const code = "totpCode" in rest && rest.totpCode;
    body = toBinary(
      identity.AuthResponseSchema,
      method === "SwitchAccount" && asksCode && !code
        ? create(identity.AuthResponseSchema, { mfaRequired: true })
        : method === "RefreshToken" && asksOnRefresh
          ? create(identity.AuthResponseSchema, { mfaRequired: true, sessionId: `s-${user}` })
          : answer(user, `${refreshToken}-1`),
    );
  }
  return new Response(body as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array }) => mockServer(input, init),
}));

const stores = () => [...files.keys()].filter((path) => path.endsWith("talks.db"));
const storeOf = (user: string) => stores().find((path) => path.includes(`.s-${user}/`));
const keyOf = (user: string) =>
  mockKeys.filter(([path]) => path.includes(`.s-${user}/`)).map(([, key]) => key);

async function reads(user: string) {
  secretTalks.sync("talk", [user, "friend"], user);
  await waitFor(() =>
    expect(useSecret.getState().plain.talk).toEqual({ m: { t: "text", text: `of ${user}` } }),
  );
}

/** `main` read a secret talk and is set aside; `alt` is in use and read one too. */
beforeEach(async () => {
  ended.clear();
  asksCode = false;
  reachable = true;
  asksOnRefresh = false;
  await writeJson(VAULT.parked, {});
  await writeJson(VAULT.departed, {});
  resetApi();
  await api().session.adopt(answer("main", "rt-main"));
  await startSession();
  await reads("main");
  await enterAccount(answer("alt", "rt-alt"));
  expect(useSecret.getState().plain).toEqual({});
  await reads("alt");
});
afterEach(async () => {
  await signOut();
  for (const user of ["main", "alt"]) await removeParkedAccount(`s-${user}`);
  expect(stores()).toEqual([]);
  mockKeys.length = 0;
});

it("a set-aside account's talks stay on the phone, closed, and are read again after the switch back", async () => {
  expect(storeOf("main")).toBeDefined();
  expect([...mockOpen]).toEqual([storeOf("alt")]);
  expect(keyOf("main")[0]).not.toEqual(keyOf("alt")[0]);

  await switchAccount("s-main");
  expect([...mockOpen]).toEqual([]);
  await reads("main");
  expect([...mockOpen]).toEqual([storeOf("main")]);
  expect(keyOf("main")).toEqual([keyOf("main")[0], keyOf("main")[0]]);
  expect(storeOf("alt")).toBeDefined();
});

it("nothing opens the store of a set-aside account, also not an event that comes late for it", async () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  secretTalks.sync("talk", ["main", "friend"], "main");
  secretTalks.messageChanged(create(chat.MessageSchema, { conversationId: "talk" }), "main");
  await waitFor(() => expect(useSecret.getState().status.talk).toBe("failed"));
  expect(keyOf("main")).toHaveLength(1);
  expect(mockOpen.has(storeOf("main") ?? "")).toBe(false);
  error.mockRestore();
});

it("a switch that asks for the second factor opens nothing until the code is given", async () => {
  asksCode = true;
  expect(await switchAccount("s-main")).toBe("needsCode");
  expect([...mockOpen]).toEqual([storeOf("alt")]);
  expect(useSecret.getState().plain.talk).toEqual({ m: { t: "text", text: "of alt" } });
  expect(await switchAccount("s-main", "123456")).toBe("switched");
  await reads("main");
  expect([...mockOpen]).toEqual([storeOf("main")]);
});

it("signing out removes the account's talks and leaves the other's readable", async () => {
  await signOut();
  expect(storeOf("alt")).toBeUndefined();
  expect([...mockOpen]).toEqual([]);
  expect(useSecret.getState().plain).toEqual({});
  await switchAccount("s-main");
  await reads("main");
  expect(keyOf("main")[1]).toEqual(keyOf("main")[0]);
});

it("a session the server ended takes its talks along, and no other's", async () => {
  ended.add("alt");
  await api().session.refresh();
  await waitFor(() => expect(storeOf("alt")).toBeUndefined());
  expect(useSecret.getState().plain).toEqual({});
  expect(storeOf("main")).toBeDefined();
});

it("an account taken off the phone's list takes its talks along; the one in use reads on", async () => {
  await removeParkedAccount("s-main");
  expect(storeOf("main")).toBeUndefined();
  expect([...mockOpen]).toEqual([storeOf("alt")]);
  expect(useSecret.getState().plain.talk).toEqual({ m: { t: "text", text: "of alt" } });
});

it("a start removes the talks of a session the phone no longer holds", async () => {
  // It left while the app could not finish: its token is gone, its talks are not.
  await writeJson(VAULT.parked, {});
  await startSession();
  await waitFor(() => expect(storeOf("main")).toBeUndefined());
  expect(storeOf("alt")).toBeDefined();
  expect(useSessionStore.getState().state.status).toBe("signedIn");
});

it("a start removes the decrypted files an earlier run left, the one handed to another app too", async () => {
  const left = ["cache/secret-files/1/plan.txt", "cache/fetched/Tokuly-1.jpg"];
  for (const path of left) files.set(path, "in the clear");
  await startSession();
  await waitFor(() => expect(left.filter((path) => files.has(path))).toEqual([]));
});

it("a start the server does not answer removes nothing until it does", async () => {
  await writeJson(VAULT.parked, {});
  reachable = false;
  resetApi();
  useSessionStore.setState({ state: { status: "unknown" } });
  await startSession();
  // The account the app remembers: the server has not said that the session is this one.
  expect(useSessionStore.getState().state).toMatchObject({ sessionId: "s-alt" });
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(storeOf("main")).toBeDefined();
  expect(storeOf("alt")).toBeDefined();
  reachable = true;
  await api().session.refresh();
  await waitFor(() => expect(storeOf("main")).toBeUndefined());
  expect(storeOf("alt")).toBeDefined();
});

it("an account in use that is asked for its second factor keeps its talks, closed", async () => {
  asksOnRefresh = true;
  await api().session.refresh();
  await waitFor(async () => expect(await parkedTokens()).toHaveProperty("s-alt"));
  await waitFor(() => expect([...mockOpen]).toEqual([]));
  await sweepAccounts();
  expect(useSecret.getState().plain).toEqual({});
  expect(storeOf("alt")).toBeDefined();
  expect(storeOf("main")).toBeDefined();
  await switchAccount("s-alt", "123456");
  await reads("alt");
});

it("two sweeps at once, one behind a switch, remove no account the phone holds", async () => {
  await Promise.all([sweepAccounts(), switchAccount("s-main"), sweepAccounts()]);
  await sweepAccounts();
  expect(storeOf("alt")).toBeDefined();
  await reads("main");
  expect(keyOf("main")[1]).toEqual(keyOf("main")[0]);
});

it("a talk that is still loading when the account leaves is not left open, nor shown to the next", async () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  await switchAccount("s-main");
  secretTalks.sync("talk", ["main", "friend"], "main");
  await switchAccount("s-alt");
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(mockOpen.has(storeOf("main") ?? "")).toBe(false);
  expect(useSecret.getState().plain).toEqual({});
  await reads("alt");
  error.mockRestore();
});
