import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, geo, identity, social } from "@tokuly/api";
import { AppState } from "react-native";
import { choiceKey, useSharing } from "#/features/map/sharing";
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
import { writeJson, writeSecure } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { messageOf } from "../drawing";
import { onWidgetTask } from "../refresh";
import { readSnapshot, usePlaced } from "../widget";

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("#/generated/seams/lifecycle", () => ({
  __esModule: true,
  default: [require("../lifecycle").default],
}));

/** The launcher: whether a widget is on it, and what each drawing was of. */
let mockPlaced = true;
const mockDrawn: (string | null)[] = [];
jest.mock("../drawing", () => ({
  ...jest.requireActual("../drawing"),
  drawWidget: (drawn: { snapshot: { friends: { name: string }[] } | null; signedOut: boolean }) => {
    const { messageOf } = jest.requireActual("../drawing");
    const names = drawn.snapshot?.friends.map(({ name }) => name).join(" ");
    mockDrawn.push(messageOf(drawn.snapshot, drawn.signedOut) ?? names ?? null);
  },
}));
jest.mock("#/platform/home-widget", () => ({
  homeWidgets: {
    registerWidgetTaskHandler: () => {},
    getWidgetInfo: async () => (mockPlaced ? [{ widgetId: 1 }] : []),
    requestWidgetUpdate: async ({ renderWidget }: { renderWidget(box: unknown): unknown }) => {
      if (mockPlaced) renderWidget({ widgetId: 1 });
    },
  },
}));
let mockAccess = "granted";
jest.mock("#/platform/location", () => ({
  ...jest.requireActual("#/platform/location"),
  readLocationAccess: async () => ({ servicesEnabled: true, foreground: mockAccess }),
  lastPosition: async () => null,
}));

const auth = (user: string, refreshToken = `rt-${user}`) =>
  create(identity.AuthResponseSchema, {
    accessToken: `access-${user}`,
    refreshToken,
    accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
    sessionId: `s-${user}`,
    me: { user: { id: user, handle: user } },
  });

/** The server: whose session it ended, whether it answers, and the friend each account has on the map. */
const ended = new Set<string>();
let online = true;
let friendsOf: Record<string, string[]> = {};
let beforeAnswer: (() => Promise<unknown>) | undefined;
const asked: string[] = [];

async function mockServer(input: string, init: { body: Uint8Array; headers?: HeadersInit }) {
  if (!online) throw new Error("no network");
  const method = new URL(input).pathname.split("/").pop() ?? "";
  const bearer =
    new Headers(init.headers).get("authorization")?.replace("Bearer access-", "") ?? "";
  asked.push(method);
  const answered = (body: Uint8Array) =>
    new Response(body as BodyInit, { headers: { "content-type": "application/proto" } });
  const refused = () =>
    new Response(JSON.stringify({ code: "unauthenticated", message: "ended" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  if (method === "RefreshToken" || method === "SwitchAccount") {
    const { refreshToken } =
      method === "RefreshToken"
        ? fromBinary(identity.RefreshTokenRequestSchema, init.body)
        : fromBinary(identity.SwitchAccountRequestSchema, init.body);
    const user = refreshToken.replace(/^rt-/, "");
    return ended.has(user)
      ? refused()
      : answered(toBinary(identity.AuthResponseSchema, auth(user, refreshToken)));
  }
  if (bearer && ended.has(bearer)) return refused();
  const names = friendsOf[bearer] ?? [];
  if (method === "ListFriendLocations") {
    await beforeAnswer?.();
    const locations = names.map((userId) => ({
      userId,
      position: { lat: 35.66, lng: 139.7 },
      precision: geo.GhostMode.PRECISE,
      recordedAt: timestampFromMs(Date.now()),
    }));
    return answered(
      toBinary(
        geo.ListFriendLocationsResponseSchema,
        create(geo.ListFriendLocationsResponseSchema, { locations }),
      ),
    );
  }
  if (method === "ListFriends") {
    const friends = names.map((id) => ({ user: { id, handle: id, displayName: id } }));
    return answered(
      toBinary(
        social.ListFriendsResponseSchema,
        create(social.ListFriendsResponseSchema, { friends }),
      ),
    );
  }
  return answered(new Uint8Array());
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array; headers?: HeadersInit }) =>
    mockServer(input, init),
}));

const SIGNED_OUT = messageOf(null, true);
const WAITING = messageOf(null, false);
/** Everything of the widget on the disk, its drawn pictures included. */
const onDisk = () =>
  [...files.keys()].filter((path) => /^documents\/widget(_images)?\//.test(path));
const settled = () => new Promise((resolve) => setTimeout(resolve, 20));
const update = () => onWidgetTask({ widgetAction: "WIDGET_UPDATE" });

// The first start of an install forgets what an earlier one left: that is not what is looked at here.
beforeAll(() => startSession());

beforeEach(async () => {
  await settled();
  for (const path of onDisk()) files.delete(path);
  asked.length = 0;
  ended.clear();
  online = true;
  beforeAnswer = undefined;
  friendsOf = { main: ["aoi"], alt: ["ren"] };
  mockPlaced = true;
  mockAccess = "granted";
  AppState.currentState = "background";
  useSharing.setState({ userId: null, loaded: false });
  await writeJson(VAULT.parked, {});
  await writeJson(VAULT.departed, {});
  await writeSecure(choiceKey("main"), "on");
  await writeSecure(choiceKey("alt"), "on");
  resetApi();
  await api().session.adopt(auth("main"));
  useSessionStore.setState({ state: api().session.state, generation: 0 });
  await update();
  // What the library leaves beside it: a picture of the drawing.
  files.set("documents/widget_images/widget_1_mode_light_0.png", "aoi");
  expect(readSnapshot()?.friends.map(({ name }) => name)).toEqual(["aoi"]);
  mockDrawn.length = 0;
});

describe("nothing of the account is left, on the widget or on the device,", () => {
  it("when it signs out", async () => {
    await signOut();
    await settled();
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(SIGNED_OUT);
    expect(mockDrawn.join()).not.toContain("aoi");
  });

  it("when another account is added beside it, whose friends come instead", async () => {
    await enterAccount(auth("alt"));
    await settled();
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(WAITING);
    await update();
    expect(readSnapshot()?.sessionId).toBe("s-alt");
    expect(mockDrawn.at(-1)).toBe("ren");
  });

  it("when it is switched away from", async () => {
    await writeJson(VAULT.parked, { "s-alt": "rt-alt" });
    await switchAccount("s-alt");
    await settled();
    expect(onDisk()).toEqual([]);
    await update();
    expect(mockDrawn.at(-1)).toBe("ren");
    expect(mockDrawn.join()).not.toContain("aoi");
  });

  it("when the server has ended its session, heard of with no screen open", async () => {
    ended.add("main");
    resetApi();
    await update();
    await settled();
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(SIGNED_OUT);
  });

  it("when the sweep no longer finds its session on the device", async () => {
    resetApi();
    await api().session.adopt(auth("alt"));
    useSessionStore.setState({ state: api().session.state });
    await sweepAccounts();
    expect(onDisk()).toEqual([]);
  });

  it("when it is set aside for its second factor", async () => {
    await start();
    // The state a refresh answered with `mfaRequired` leaves behind.
    (api().session as unknown as { forget(setAside: string): void }).forget("s-main");
    await settled();
    expect(await parkedTokens()).toEqual({ "s-main": "rt-main" });
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(SIGNED_OUT);
  });

  it("at a start that finds nobody signed in", async () => {
    await writeSecure(VAULT.active, null);
    resetApi();
    await startSession();
    await settled();
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(SIGNED_OUT);
  });

  it("when the last widget is taken off the home screen", async () => {
    mockPlaced = false;
    await onWidgetTask({ widgetAction: "WIDGET_DELETED" });
    expect(onDisk()).toEqual([]);
    expect(usePlaced.getState().placed).toBe(false);
  });
});

/** The app starts as `main`, whose token is in the store. */
async function start() {
  resetApi();
  await startSession();
  await settled();
  expect(useSessionStore.getState().state.status).toBe("signedIn");
}

it("stays when the app starts as its account, and when another one leaves the device", async () => {
  await start();
  expect(readSnapshot()?.friends).toHaveLength(1);
  await writeJson(VAULT.parked, { "s-alt": "rt-alt" });
  await removeParkedAccount("s-alt");
  expect(readSnapshot()?.friends).toHaveLength(1);
});

describe("a refresh with no screen open", () => {
  it("shows who the server still tells of: an ended friendship is gone", async () => {
    friendsOf = { main: ["haruka"] };
    await update();
    expect(readSnapshot()?.friends.map(({ name }) => name)).toEqual(["haruka"]);
    expect(mockDrawn.at(-1)).toBe("haruka");
  });

  it("asks for nobody and shows nobody while the account does not share from here", async () => {
    for (const stop of [
      () => writeSecure(choiceKey("main"), "off"),
      () => {
        mockAccess = "denied";
        return writeSecure(choiceKey("main"), "on");
      },
    ]) {
      await stop();
      asked.length = 0;
      await update();
      expect(asked).not.toContain("ListFriendLocations");
      expect(readSnapshot()).toMatchObject({ sharing: false, friends: [] });
      expect(mockDrawn.at(-1)).toBe(messageOf(readSnapshot(), false));
      expect(JSON.stringify([...files.entries()])).not.toContain('"name":"aoi"');
    }
  });

  it("leaves what was shown when the server does not answer", async () => {
    online = false;
    resetApi();
    await update();
    expect(mockDrawn).toEqual(["aoi"]);
    expect(readSnapshot()?.friends).toHaveLength(1);
  });

  it("drops an answer that comes after its account left", async () => {
    beforeAnswer = () => signOut();
    await update();
    await settled();
    expect(onDisk()).toEqual([]);
    expect(mockDrawn.at(-1)).toBe(SIGNED_OUT);
  });

  it("leaves the reading to the app while that is on screen, and to nobody on a resize", async () => {
    asked.length = 0;
    AppState.currentState = "active";
    await update();
    AppState.currentState = "background";
    await onWidgetTask({ widgetAction: "WIDGET_RESIZED" });
    expect(asked).toEqual([]);
    expect(mockDrawn).toEqual(["aoi", "aoi"]);
  });
});
