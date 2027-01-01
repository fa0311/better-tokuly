import { Code, ConnectError } from "@connectrpc/connect";
import { onlineManager, type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, common, community, create } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { chatKeys, type Timeline } from "@tokuly/core/chat";
import { HAND_OVER_TIMEOUT_MS, type MiniAppPlace, postedCard } from "@tokuly/core/miniapps";
import { type Call, type Id, readResponse, requestOf } from "@tokuly/miniapp/protocol";
import { router } from "expo-router";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { positionSoon } from "#/platform/location";
import { permissionState, requestPermission } from "#/platform/permissions";
import { answerNextConfirm, said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MiniAppScreen } from "../screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) },
}));
/** Each new ID one higher, from …0001 in every test. */
let mockUuids = 0;
jest.mock("expo-crypto", () => ({
  randomUUID: () => `0193b7a2-0000-7000-8000-${String(++mockUuids).padStart(12, "0")}`,
}));
jest.mock("#/platform/permissions", () => ({
  ...jest.requireActual("#/platform/permissions"),
  permissionState: jest.fn(),
  requestPermission: jest.fn(),
}));
jest.mock("#/platform/location", () => ({
  ...jest.requireActual("#/platform/location"),
  positionSoon: jest.fn(),
}));
jest.mock("#/platform/web-data", () => ({ clearWebData: jest.fn(async () => {}) }));

/** The web view, at the edge: the props it was given and the scripts run in its page. */
const mockWeb = {
  props: {} as Record<string, unknown>,
  scripts: [] as string[],
  opened: 0,
  fail: (..._why: unknown[]) => {},
};
jest.mock("react-native-webview", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    WebView: React.forwardRef((props: Record<string, unknown>, ref: unknown) => {
      mockWeb.props = props;
      const [failure, setFailure] = React.useState(null);
      React.useEffect(() => {
        mockWeb.opened++;
        mockWeb.fail = (...why: unknown[]) => setFailure(why);
      }, []);
      React.useImperativeHandle(ref, () => ({
        injectJavaScript: (script: string) => mockWeb.scripts.push(script),
        goBack: () => {},
        stopLoading: () => {},
      }));
      // As the library draws it: what it says of a failure lies over the page, in one box.
      return React.createElement(
        View,
        null,
        React.createElement(View, { testID: props.testID }),
        failure && (props.renderError as (...why: unknown[]) => unknown)(...failure),
      );
    }),
  };
});

const ORIGIN = "https://warikan.example";
/** RFC 7636 appendix B. */
const CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const REN = { id: "ren", handle: "ren", displayName: "れん" };

const MINI_APP = create(dev.MiniAppSchema, {
  appId: "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b",
  name: "割り勘",
  launchUrl: `${ORIGIN}/`,
  origin: ORIGIN,
  scopes: [
    { scope: "profile", description: { ja: "あなたの表示名とアイコン", en: "Your name" } },
    { scope: "friends", description: { ja: "えらんだともだちの表示名とアイコン", en: "Friends" } },
  ],
  developer: { handle: "dev" },
});

/** The API of the account in use, and every request it was sent. */
type Sent = { method: string; request: unknown }[];

/** `overrides` replaces methods of the API, given the requests sent so far. */
function signIn({
  granted = [] as string[],
  overrides = (_sent: Sent): Record<string, (request: never) => Promise<unknown>> => ({}),
} = {}) {
  const sent: Sent = [];
  const record =
    <T,>(method: string, result: (request: never) => T) =>
    async (request: never) => {
      sent.push({ method, request });
      return result(request);
    };
  const service = {
    getMiniApp: async () => ({ miniApp: MINI_APP, grantedScopes: granted }),
    grantMiniApp: record("grantMiniApp", () => ({ grantedScopes: ["profile", "friends"] })),
    getMiniAppPeople: record("getMiniAppPeople", (request: { userIds: string[] }) => ({
      people: request.userIds.map((id) => ({
        userId: id,
        appUserId: `app-${id}`,
        name: id,
        avatarUrl: "",
      })),
    })),
    listFriends: async () => ({ friends: [{ user: YUI }, { user: REN }] }),
    getConversation: async () => ({
      conversation: create(chat.ConversationSchema, {
        id: "c1",
        kind: chat.ConversationKind.DIRECT,
        members: [ME, YUI].map(person),
      }),
    }),
    sendMessage: record("sendMessage", () => ({})),
    ...overrides(sent),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: ME } } as never,
  });
  return sent;
}

/** The mini app says something from its main frame (or from `url`, another frame). */
async function ask(id: string, call: Call, { url = `${ORIGIN}/`, isTopFrame = true } = {}) {
  const onMessage = mockWeb.props.onMessage as (event: unknown) => void;
  await act(async () =>
    onMessage({
      nativeEvent: { url, isTopFrame, data: JSON.stringify(requestOf(id, call)) },
    }),
  );
}

/** What the page heard: the answers the scripts hand it, read as the SDK reads them. */
function answers(): { id: Id; ok: boolean; result?: unknown; error?: { code: string } }[] {
  const heard: unknown[] = [];
  for (const script of mockWeb.scripts)
    new Function("window", "MessageEvent", script)(
      {
        location: { origin: ORIGIN },
        dispatchEvent: (event: { data: unknown }) => heard.push(event.data),
      },
      class {
        data: unknown;
        constructor(_type: string, init: { data: unknown }) {
          this.data = init.data;
        }
      },
    );
  return heard.flatMap((data) => readResponse(data) ?? []);
}
const answerTo = (id: string) => answers().find((response) => response.id === id);

async function open({
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } }),
  ...opened
}: {
  client?: QueryClient;
  place?: MiniAppPlace;
} = {}) {
  const place = "place" in opened ? opened.place : ({ kind: "conversation", id: "c1" } as const);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <MiniAppScreen appId={MINI_APP.appId} path="/?total=3600" place={place} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  // The view shows once the mini app is read and the web data is emptied: a few awaited steps,
  // which on a busy CI runner (the file's first test also warms the modules) can outlast the
  // default 1 s (#778).
  await screen.findByTestId("mini-app-view", {}, { timeout: 10_000 });
}

async function withPlatform<T>(os: string, version: string, action: () => Promise<T>) {
  const originalOS = Object.getOwnPropertyDescriptor(Platform, "OS");
  const originalVersion = Object.getOwnPropertyDescriptor(Platform, "Version");
  Object.defineProperty(Platform, "OS", { configurable: true, value: os });
  Object.defineProperty(Platform, "Version", { configurable: true, value: version });
  try {
    return await action();
  } finally {
    if (originalOS) Object.defineProperty(Platform, "OS", originalOS);
    if (originalVersion) Object.defineProperty(Platform, "Version", originalVersion);
  }
}

/** A button that hands something over works once its sheet has been in front for a moment. */
async function pressArmed(testID: string) {
  const button = screen.getByTestId(testID);
  expect(button).toBeDisabled();
  await waitFor(() => expect(screen.getByTestId(testID)).toBeEnabled(), { timeout: 2000 });
  await act(() => fireEvent.press(screen.getByTestId(testID)));
}

beforeEach(() => {
  mockUuids = 0;
  jest.mocked(router.push).mockClear();
  mockWeb.props = {};
  mockWeb.scripts = [];
});

describe("MiniAppScreen", () => {
  it("loads only the approved origin, with nothing of the app in the web view", async () => {
    signIn();
    await open();
    const props = mockWeb.props;
    expect(props.source).toEqual({ uri: `${ORIGIN}/?total=3600` });
    expect(props).toMatchObject({
      incognito: true,
      sharedCookiesEnabled: false,
      thirdPartyCookiesEnabled: false,
      setSupportMultipleWindows: false,
      allowFileAccess: false,
      allowFileAccessFromFileURLs: false,
      allowUniversalAccessFromFileURLs: false,
      geolocationEnabled: false,
      mediaCapturePermissionGrantType: "deny",
      pinnedOrigin: ORIGIN,
      refuseUnansweredLoads: true,
    });
    // Downloads are the app's to handle, and it handles none.
    expect(props.onFileDownload).toEqual(expect.any(Function));
    expect(props.injectedJavaScript).toBeUndefined();
    expect(props.injectedJavaScriptBeforeContentLoaded).toContain("User denied Geolocation");
    expect(props.injectedJavaScriptBeforeContentLoadedForMainFrameOnly).toBe(false);
    expect(props.injectedJavaScriptObject).toBeUndefined();
    const mayStart = props.onShouldStartLoadWithRequest as (request: object) => boolean;
    expect(mayStart({ url: `${ORIGIN}/next`, isTopFrame: true })).toBe(true);
    expect(mayStart({ url: "https://evil.example/", isTopFrame: true })).toBe(false);
    expect(mayStart({ url: "tokuly://wallet", isTopFrame: true })).toBe(false);
  });

  it("says once that a mini app of another version cannot connect, and leaves its page as it is", async () => {
    signIn();
    await open();
    const onMessage = mockWeb.props.onMessage as (event: unknown) => void;
    const hello = (id: string) => ({
      jsonrpc: "2.0",
      id,
      method: "tokuly/hello",
      params: { protocol: 1 },
    });
    await act(async () => {
      for (const id of ["1", "2"])
        onMessage({
          nativeEvent: { url: `${ORIGIN}/`, isTopFrame: true, data: JSON.stringify(hello(id)) },
        });
    });
    expect(answers().map(({ error }) => error?.code)).toEqual([
      "PROTOCOL_MISMATCH",
      "PROTOCOL_MISMATCH",
    ]);
    expect(jest.mocked(said).mock.calls.map(([words]) => words)).toEqual([
      "このミニアプリは、ちがうバージョンのTokuly向けだから、つながらないよ",
    ]);
    expect(screen.getByTestId("mini-app-view")).toBeOnTheScreen();
  });

  it("uses the JS shim in the iOS 26 development E2E build", async () => {
    const previous = process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
    process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = "1";
    try {
      await withPlatform("ios", "26.2", async () => {
        signIn();
        await open();
        expect(mockWeb.props.injectedJavaScriptBeforeContentLoaded).toContain(
          "User denied Geolocation",
        );
        expect(screen.getByTestId("mini-app-geolocation-e2e-mode")).toHaveTextContent(
          "JS shim geolocation denial E2E",
        );
      });
    } finally {
      if (previous === undefined) delete process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
      else process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = previous;
    }
  });

  it("omits the shim only on iOS 27+ in the development native-delegate E2E build", async () => {
    const previous = process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
    process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = "1";
    try {
      await withPlatform("ios", "27.2", async () => {
        signIn();
        await open();
        expect(mockWeb.props.geolocationEnabled).toBe(false);
        expect(mockWeb.props.injectedJavaScriptBeforeContentLoaded).toBeUndefined();
        expect(screen.getByTestId("mini-app-geolocation-e2e-mode")).toHaveTextContent(
          "Native geolocation denial E2E",
        );
      });
    } finally {
      if (previous === undefined) delete process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
      else process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = previous;
    }
  });

  it("keeps the JS shim on Android when the native-delegate flag is set", async () => {
    const previous = process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
    process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = "1";
    try {
      await withPlatform("android", "35", async () => {
        signIn();
        await open();
        expect(mockWeb.props.injectedJavaScriptBeforeContentLoaded).toContain(
          "User denied Geolocation",
        );
        expect(screen.queryByTestId("mini-app-geolocation-e2e-mode")).toBeNull();
      });
    } finally {
      if (previous === undefined) delete process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY;
      else process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY = previous;
    }
  });

  it("leads from its menu to the page about it, and takes back only what was allowed", async () => {
    signIn();
    await open();
    fireEvent.press(screen.getByTestId("mini-app-menu"));
    // In its place also while nothing is allowed.
    expect(await screen.findByTestId("sheet-mini-app-revoke")).toBeDisabled();
    await act(() => fireEvent.press(screen.getByTestId("sheet-mini-app-about")));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(`/miniapps/${MINI_APP.appId}/about`),
    );
  });

  it("closes to the app's first screen where nothing is under it", async () => {
    signIn();
    await open();
    jest.mocked(router.canGoBack).mockReturnValueOnce(false);
    await ask("1", { method: "close" });
    expect(answerTo("1")?.ok).toBe(true);
    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("takes the page down as soon as it is seen elsewhere, while it is still loading", async () => {
    signIn();
    await open();
    const progress = mockWeb.props.onLoadProgress as (event: unknown) => void;
    await act(async () =>
      progress({ nativeEvent: { url: `${ORIGIN}/next`, canGoBack: true, progress: 0.3 } }),
    );
    expect(screen.queryByTestId("mini-app-left")).toBeNull();
    await act(async () =>
      progress({ nativeEvent: { url: "https://evil.example/", canGoBack: true, progress: 0.1 } }),
    );
    expect(screen.getByTestId("mini-app-left")).toBeTruthy();
    expect(screen.queryByTestId("mini-app-view")).toBeNull();
  });

  describe("whose page does not load", () => {
    const REASON = "net::ERR_CONNECTION_REFUSED";
    const failing = async () => {
      await open();
      const before = mockWeb.opened;
      await act(async () => mockWeb.fail(undefined, -6, REASON));
      return () => mockWeb.opened - before;
    };
    afterEach(() => onlineManager.setOnline(true));

    it("says so in the person's words over the page, and tries again when asked", async () => {
      signIn();
      const loads = await failing();
      const failed = screen.getByTestId("mini-app-failed");
      expect(failed).toHaveTextContent(/ミニアプリを読み込めなかったよ/);
      expect(screen.queryByText(REASON)).toBeNull();
      // It takes no room of its own: the page's box stays as it was.
      expect(failed).toHaveStyle({ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 });
      expect(screen.getByTestId("mini-app-view")).toBeTruthy();
      expect(screen.getByTestId("mini-app-back")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("mini-app-retry"));
      expect(screen.queryByTestId("mini-app-failed")).toBeNull();
      expect(loads()).toBe(1);
    });

    it("tells its developer the reason too", async () => {
      signIn({
        overrides: () => ({
          getMiniApp: async () => ({
            miniApp: create(dev.MiniAppSchema, {
              ...MINI_APP,
              developer: create(common.UserSummarySchema, ME),
            }),
            grantedScopes: [],
          }),
        }),
      });
      await failing();
      expect(screen.getByText(REASON)).toBeTruthy();
    });

    it("says that the phone is offline, and loads by itself once it is back", async () => {
      signIn();
      const loads = await failing();
      await act(async () => onlineManager.setOnline(false));
      expect(screen.getByText("オフラインだよ")).toBeTruthy();
      expect(loads()).toBe(0);
      await act(async () => onlineManager.setOnline(true));
      expect(loads()).toBe(1);
      expect(screen.queryByTestId("mini-app-failed")).toBeNull();
    });
  });

  it("answers hello with where it opened; nothing from other frames is answered", async () => {
    signIn({ granted: ["profile"] });
    await open();
    await ask("1", { method: "hello" });
    expect(answerTo("1")).toMatchObject({
      ok: true,
      result: {
        path: "/?total=3600",
        language: "ja",
        inConversation: true,
        grantedScopes: ["profile"],
      },
    });
    await ask("2", { method: "getProfile" }, { isTopFrame: false });
    await ask("3", { method: "getProfile" }, { url: "https://ads.example/" });
    expect(answerTo("2")).toBeUndefined();
    expect(answerTo("3")).toBeUndefined();
  });

  it("asks once for the scope a call needs, then hands over the mini app's own ID", async () => {
    const sent = signIn();
    await open();
    await ask("1", { method: "getProfile" });
    expect(await screen.findByText("「割り勘」に許可する？")).toBeOnTheScreen();
    expect(screen.getByText("あなたの表示名とアイコン")).toBeOnTheScreen();
    await pressArmed("mini-app-allow");
    await waitFor(() => expect(answerTo("1")).toBeDefined());
    expect(sent).toEqual([
      {
        method: "grantMiniApp",
        request: { appId: MINI_APP.appId, scopes: ["profile"], draft: false },
      },
      {
        method: "getMiniAppPeople",
        request: { appId: MINI_APP.appId, userIds: ["me"], draft: false },
      },
    ]);
    expect(answerTo("1")?.result).toEqual({ id: "app-me", name: "me", avatarUrl: "" });
  });

  /** `AuthorizeMiniApp` as the server has it: a code once all of `scopes` is allowed. */
  const authorizing = (allowed: string[]) => (sent: Sent) => ({
    authorizeMiniApp: async (request: { scopes: string[] }) => {
      sent.push({ method: "authorizeMiniApp", request });
      const missing = request.scopes.filter((scope) => !allowed.includes(scope));
      return missing.length > 0
        ? {
            code: "",
            toAllow: missing.map((scope) =>
              create(dev.ScopeInfoSchema, {
                scope,
                domain: scope.split(":")[0],
                sensitive: scope === "wallet:write" || scope === "live:broadcast",
                description: { ja: `できること ${scope}`, en: scope },
              }),
            ),
          }
        : { code: "one-time", toAllow: [] };
    },
    grantMiniApp: async (request: { scopes: string[] }) => {
      sent.push({ method: "grantMiniApp", request });
      allowed.push(...request.scopes);
      return { grantedScopes: [...allowed] };
    },
  });
  const authorize = (scopes: string[]) =>
    ({ method: "authorize", scopes, codeChallenge: CHALLENGE }) as const;

  it("hands the page a code without a sheet for what is allowed already", async () => {
    const sent = signIn({ overrides: authorizing(["account"]) });
    await open();
    await ask("1", authorize(["account"]));
    await waitFor(() => expect(answerTo("1")?.result).toEqual({ code: "one-time" }));
    expect(sent).toEqual([
      {
        method: "authorizeMiniApp",
        request: {
          appId: MINI_APP.appId,
          scopes: ["account"],
          codeChallenge: CHALLENGE,
          draft: false,
        },
      },
    ]);
  });

  it("asks only for what a call adds, marks what is sensitive, and allows nothing else", async () => {
    const sent = signIn({ overrides: authorizing(["stamp:write"]) });
    await open();
    await ask("1", authorize(["stamp:write", "wallet:write"]));
    expect(await screen.findByText("できること wallet:write")).toBeOnTheScreen();
    expect(screen.queryByText("できること stamp:write")).toBeNull();
    expect(screen.getByText("要注意")).toBeOnTheScreen();
    expect(screen.getByText(/TokulyのIDやユーザー名/)).toBeOnTheScreen();
    await pressArmed("mini-app-allow");
    await waitFor(() => expect(answerTo("1")?.result).toEqual({ code: "one-time" }));
    expect(sent.map(({ method }) => method)).toEqual([
      "authorizeMiniApp",
      "grantMiniApp",
      "authorizeMiniApp",
    ]);
    expect(sent[1]?.request).toEqual({
      appId: MINI_APP.appId,
      scopes: ["wallet:write"],
      draft: false,
    });
  });

  it("asks for a power with a name of its own beside the writing of its domain", async () => {
    const sent = signIn({ overrides: authorizing(["live:write"]) });
    await open();
    await ask("1", authorize(["live:write", "live:broadcast"]));
    expect(await screen.findByText("できること live:broadcast")).toBeOnTheScreen();
    expect(screen.queryByText("できること live:write")).toBeNull();
    expect(screen.getByText("要注意")).toBeOnTheScreen();
    await pressArmed("mini-app-allow");
    await waitFor(() => expect(answerTo("1")?.result).toEqual({ code: "one-time" }));
    expect(sent[1]?.request).toMatchObject({ scopes: ["live:broadcast"] });
  });

  it("opens no second sheet when two calls ask at once, nor one after a no", async () => {
    // The server has both before it answers either.
    let answerAll = () => {};
    const both = new Promise<void>((resolve) => {
      answerAll = resolve;
    });
    signIn({
      overrides: (sent) => {
        const service = authorizing([])(sent);
        return {
          ...service,
          authorizeMiniApp: async (request: { scopes: string[] }) => {
            const response = await service.authorizeMiniApp(request);
            await both;
            return response;
          },
        };
      },
    });
    await open();
    await ask("1", authorize(["chat:read"]));
    await ask("2", authorize(["geo:read"]));
    expect(answers()).toEqual([]);
    await act(async () => answerAll());
    await screen.findByTestId("mini-app-consent");
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(answers()[0]?.error?.code).toBe("BUSY");
    await act(() => fireEvent.press(screen.getByTestId("mini-app-deny")));
    expect(answers().map((response) => response.error?.code)).toEqual(["BUSY", "CONSENT_DENIED"]);
    await ask("3", authorize(["chat:read"]));
    await waitFor(() => expect(answerTo("3")?.error?.code).toBe("BUSY"));
  });

  it("says the server's no", async () => {
    signIn({
      overrides: () => ({
        authorizeMiniApp: async () => {
          throw new ConnectError("the manifest does not ask for it", Code.InvalidArgument, {
            "x-tokuly-error": "SCOPE_NOT_REQUESTED",
          });
        },
      }),
    });
    await open();
    await ask("1", authorize(["chat:read"]));
    await waitFor(() => expect(answerTo("1")?.error?.code).toBe("SCOPE_NOT_REQUESTED"));
    expect(screen.queryByTestId("mini-app-consent")).toBeNull();
  });

  it("after a no, keeps sheets away for a moment", async () => {
    signIn();
    await open();
    await ask("1", { method: "getProfile" });
    await act(() => fireEvent.press(screen.getByTestId("mini-app-sheet-close")));
    expect(answerTo("1")?.error?.code).toBe("CONSENT_DENIED");
    await ask("2", { method: "pickFriends", max: 3 });
    expect(answerTo("2")?.error?.code).toBe("BUSY");
  });

  it("hands over only the friends picked", async () => {
    const sent = signIn({ granted: ["profile", "friends"] });
    await open();
    await ask("1", { method: "pickFriends", max: 3 });
    expect(await screen.findByTestId("mini-app-friend-ren")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("mini-app-friend-yui")));
    await pressArmed("mini-app-give");
    await waitFor(() => expect(answerTo("1")).toBeDefined());
    expect(sent).toEqual([
      {
        method: "getMiniAppPeople",
        request: { appId: MINI_APP.appId, userIds: ["yui"], draft: false },
      },
    ]);
    expect(answerTo("1")?.result).toEqual([{ id: "app-yui", name: "yui", avatarUrl: "" }]);
  });

  it("reads the position only after the yes, once, and hands it to the page alone", async () => {
    jest.mocked(permissionState).mockResolvedValue("granted");
    const read = jest
      .mocked(positionSoon)
      .mockReset()
      .mockResolvedValue({
        lat: 35.6595,
        lng: 139.7005,
        accuracyMeters: 12,
        recordedAt: 1_767_000_000_000,
      } as never);
    const sent = signIn();
    await open();
    await ask("1", { method: "getCurrentPosition" });
    expect(await screen.findByText("「割り勘」にいまの場所をわたす？")).toBeOnTheScreen();
    await pressArmed("mini-app-allow");
    await waitFor(() =>
      expect(answerTo("1")?.result).toEqual({
        latitude: 35.6595,
        longitude: 139.7005,
        accuracy: 12,
        timestamp: 1_767_000_000_000,
      }),
    );
    expect(read).toHaveBeenCalledTimes(1);
    expect(sent).toEqual([]);
    await waitFor(() => expect(screen.queryByTestId("mini-app-position")).toBeNull());
    // Asked again the next time; a no reads nothing.
    await ask("2", { method: "getCurrentPosition" });
    await act(async () => fireEvent.press(await screen.findByTestId("mini-app-deny")));
    expect(answerTo("2")?.error?.code).toBe("CONSENT_DENIED");
    await ask("3", { method: "getCurrentPosition" });
    expect(answerTo("3")?.error?.code).toBe("BUSY");
    expect(read).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["the person refuses the system's prompt", "ask", []],
    ["the system refused before", "denied", []],
    ["the phone does not know", "granted", ["現在地がわからなかったよ"]],
  ] as const)("says that there is no position when %s", async (_, state, words) => {
    jest.mocked(permissionState).mockResolvedValue(state);
    jest.mocked(requestPermission).mockResolvedValue("denied");
    jest.mocked(positionSoon).mockReset().mockResolvedValue(null);
    // The way to the settings, where it was refused before.
    if (state === "denied") answerNextConfirm(false);
    signIn();
    await open();
    await ask("1", { method: "getCurrentPosition" });
    await screen.findByTestId("mini-app-position");
    await pressArmed("mini-app-allow");
    await waitFor(() => expect(answerTo("1")?.error?.code).toBe("POSITION_UNAVAILABLE"));
    expect(jest.mocked(said).mock.calls.map(([line]) => line)).toEqual(words);
    expect(positionSoon).toHaveBeenCalledTimes(state === "granted" ? 1 : 0);
  });

  it("shares a card into the named conversation as the person's message", async () => {
    const sent = signIn({ granted: ["profile", "friends"] });
    await open();
    const card = {
      title: "割り勘: ¥3,600 を2人で",
      text: "1人 ¥1,800",
      path: "/?total=3600&n=2",
      buttons: [
        { label: "はらった", path: "/?paid=1" },
        { label: "まだ", path: "/?paid=0" },
      ],
    };
    await ask("1", { method: "shareCard", card });
    expect(
      await screen.findByText("「割り勘」がこのカードを「ゆい」に送ろうとしているよ。"),
    ).toBeOnTheScreen();
    // The sheet shows the card as it will be, its buttons in sight, and pressing them opens nothing.
    expect(
      screen.getByLabelText(`${card.title}\n${card.text}\n${MINI_APP.name}\nはらった\nまだ`),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("まだ", { includeHiddenElements: true }));
    expect(router.push).not.toHaveBeenCalled();
    await pressArmed("mini-app-send");
    await waitFor(() =>
      expect(answerTo("1")).toMatchObject({ ok: true, result: { shared: true } }),
    );
    expect(sent).toEqual([
      {
        method: "sendMessage",
        request: {
          conversationId: "c1",
          clientId: "0193b7a2-0000-7000-8000-000000000001",
          miniAppCard: postedCard(card, MINI_APP.appId),
        },
      },
    ]);
  });

  it("puts the card into the talk it came from by its own answer, not only by the live connection", async () => {
    const message = create(chat.MessageSchema, { id: "m1", conversationId: "c1", seq: 1n });
    signIn({ overrides: () => ({ sendMessage: async () => ({ message }) }) });
    const client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
    const talk: Timeline = {
      messages: [],
      olderCursor: "",
      hasOlder: false,
      newerCursor: "",
      hasNewer: false,
    };
    client.setQueryData(chatKeys.timeline("c1"), talk);
    await open({ client });
    await ask("1", {
      method: "shareCard",
      card: { title: "割り勘", text: "", path: "/", buttons: [] },
    });
    await screen.findByText("「割り勘」がこのカードを「ゆい」に送ろうとしているよ。");
    await pressArmed("mini-app-send");
    await waitFor(() => expect(answerTo("1")).toMatchObject({ ok: true }));
    expect(client.getQueryData<Timeline>(chatKeys.timeline("c1"))?.messages).toEqual([message]);
  });

  it("says that where the card goes could not be read, and reads it again when asked", async () => {
    let up = false;
    signIn({
      overrides: () => ({
        getConversation: async () => {
          if (!up) throw new ConnectError("the server is away", Code.Internal);
          return {
            conversation: create(chat.ConversationSchema, {
              id: "c1",
              kind: chat.ConversationKind.DIRECT,
              members: [ME, YUI].map(person),
            }),
          };
        },
      }),
    });
    await open();
    await ask("1", {
      method: "shareCard",
      card: { title: "割り勘", text: "", path: "/", buttons: [] },
    });
    const again = await screen.findByText("もう一度");
    up = true;
    await act(() => fireEvent.press(again));
    await screen.findByText("「割り勘」がこのカードを「ゆい」に送ろうとしているよ。");
    expect(screen.queryByText("もう一度")).toBeNull();
    await pressArmed("mini-app-send");
    await waitFor(() => expect(answerTo("1")).toMatchObject({ ok: true }));
  });

  it("keeps a sheet up while its yes is on its way, and answers that yes once", async () => {
    let grantArrives = () => {};
    signIn({
      overrides: () => ({
        grantMiniApp: async () => {
          await new Promise<void>((resolve) => {
            grantArrives = resolve;
          });
          return { grantedScopes: ["profile", "friends"] };
        },
      }),
    });
    await open();
    await ask("1", { method: "getProfile" });
    await screen.findByTestId("mini-app-consent");
    await pressArmed("mini-app-allow");
    // A tap outside, or "not now", while the grant is on its way: the sheet stays.
    await act(() => fireEvent.press(screen.getByTestId("sheet-outside")));
    expect(screen.getByTestId("mini-app-deny")).toBeDisabled();
    expect(screen.getByTestId("mini-app-sheet-close")).toBeDisabled();
    await act(() => fireEvent.press(screen.getByTestId("mini-app-deny")));
    expect(answerTo("1")).toBeUndefined();
    expect(screen.getByTestId("mini-app-consent")).toBeOnTheScreen();

    await act(async () => grantArrives());
    await waitFor(() => expect(answerTo("1")).toBeDefined());
    expect(answers()).toEqual([
      expect.objectContaining({
        id: "1",
        ok: true,
        result: expect.objectContaining({ id: "app-me" }),
      }),
    ]);
  });

  it("lets the sheet go when its yes never arrives: the grant has a time limit", async () => {
    const limits: (number | undefined)[] = [];
    signIn({
      overrides: () => ({
        grantMiniApp: async (_request: never, options?: { timeoutMs?: number }) => {
          limits.push(options?.timeoutMs);
          // What the transport does once the time limit has passed.
          throw new ConnectError("the grant took too long", Code.DeadlineExceeded);
        },
      }),
    });
    await open();
    await ask("1", { method: "getProfile" });
    await screen.findByTestId("mini-app-consent");
    await pressArmed("mini-app-allow");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(limits).toEqual([HAND_OVER_TIMEOUT_MS]);
    // Not stuck: "not now" works again, and the mini app hears it.
    await waitFor(() => expect(screen.getByTestId("mini-app-deny")).toBeEnabled());
    await act(() => fireEvent.press(screen.getByTestId("sheet-outside")));
    await waitFor(() => expect(answerTo("1")?.error?.code).toBe("CONSENT_DENIED"));
  });

  it("sends a card again under the same message ID after a lost answer: it posts once", async () => {
    let tries = 0;
    const sent = signIn({
      granted: ["profile", "friends"],
      overrides: (sent) => ({
        sendMessage: async (request: never, options?: { timeoutMs?: number }) => {
          sent.push({ method: "sendMessage", request });
          expect(options?.timeoutMs).toBe(HAND_OVER_TIMEOUT_MS);
          tries += 1;
          // The server took the first one; only its answer got lost.
          if (tries === 1) throw new Error("network lost");
          return {};
        },
      }),
    });
    await open();
    await ask("1", {
      method: "shareCard",
      card: { title: "割り勘", text: "", path: "/", buttons: [] },
    });
    await screen.findByText("「割り勘」がこのカードを「ゆい」に送ろうとしているよ。");
    await pressArmed("mini-app-send");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(answerTo("1")).toBeUndefined();
    await act(() => fireEvent.press(screen.getByTestId("mini-app-send")));
    await waitFor(() => expect(answerTo("1")).toMatchObject({ ok: true }));
    const ids = sent.map(({ request }) => (request as { clientId: string }).clientId);
    expect(ids).toEqual([ids[0], ids[0]]);
  });

  describe("opened from a community's thread", () => {
    const card = {
      title: "割り勘",
      text: "",
      path: "/",
      buttons: [{ label: "払った", path: "/?p=1" }],
    };
    const thread = (more: object) =>
      create(community.ThreadSchema, {
        id: "t1",
        shortId: "abc",
        communityId: "g1",
        channelId: "ch1",
        title: "あそぶ日",
        viewer: { canReply: true },
        ...more,
      });
    const board = (read: community.Thread | undefined, state = community.PostState.VISIBLE) =>
      signIn({
        overrides: (sent) => ({
          getThread: async () => ({ thread: read }),
          getCommunity: async () => ({}),
          listChannels: async () => ({ channels: [] }),
          createReply: async (request: never) => {
            sent.push({ method: "createReply", request });
            return { reply: create(community.ReplySchema, { id: "r1", threadId: "t1", state }) };
          },
        }),
      });
    const place = { kind: "thread", id: "t1" } as const;

    it("posts the card as a reply there, after the person's yes on the sheet that names the thread", async () => {
      const sent = board(thread({}));
      await open({ place });
      await ask("0", { method: "hello" });
      expect(answerTo("0")).toMatchObject({ result: { inConversation: true } });
      await ask("1", { method: "shareCard", card });
      expect(await screen.findByText("スレッドに返信する？")).toBeOnTheScreen();
      expect(
        screen.getByText("「割り勘」がこのカードを「あそぶ日」に送ろうとしているよ。"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/匿名/)).toBeNull();
      expect(sent).toEqual([]);
      await pressArmed("mini-app-send");
      await waitFor(() =>
        expect(answerTo("1")).toMatchObject({ ok: true, result: { shared: true } }),
      );
      expect(sent).toEqual([
        {
          method: "createReply",
          request: { threadId: "t1", miniAppCard: postedCard(card, MINI_APP.appId) },
        },
      ]);
    });

    it("says that one replies under a nickname where the thread is anonymous", async () => {
      board(thread({ pseudonym: { number: 1 } }));
      await open({ place });
      await ask("1", { method: "shareCard", card });
      expect(await screen.findByText(/匿名のニックネームで返信するよ/)).toBeOnTheScreen();
    });

    it("shares nothing where the person may not reply, or the thread is gone", async () => {
      for (const read of [thread({ viewer: { canReply: false } }), undefined]) {
        board(read);
        mockWeb.scripts.length = 0;
        await open({ place });
        await ask("0", { method: "hello" });
        expect(answerTo("0")).toMatchObject({ result: { inConversation: false } });
        await ask("1", { method: "shareCard", card });
        expect(answerTo("1")?.error?.code).toBe("NOT_IN_CONVERSATION");
        await screen.unmount();
      }
    });
  });

  it("shares nothing when it was not opened from a conversation", async () => {
    signIn();
    await open({ place: undefined });
    await ask("1", { method: "shareCard", card: { title: "t", text: "", path: "/", buttons: [] } });
    expect(answerTo("1")?.error?.code).toBe("NOT_IN_CONVERSATION");
  });

  describe("pay", () => {
    const PAY = {
      method: "pay",
      amount: 50,
      title: "ページのことば",
      reference: "order-7",
      idempotencyKey: "order-7-first",
    } as const;
    /** What the server made of it: the sheet shows this, never what the page sent. */
    const payment = (state = dev.AppPaymentState.REQUESTED, trial = false) =>
      create(dev.AppPaymentSchema, { id: "p1", amount: 60n, title: "ジュース", state, trial });
    const PAYABLE = {
      ...MINI_APP,
      scopes: [{ scope: "wallet:write", description: { ja: "コインを使う", en: "Coins" } }],
    };

    /** The API with a wallet of `coins`; `confirm` answers the person's yes. */
    const paying = ({
      coins = 100n,
      trial = false,
      confirm = async (): Promise<unknown> => ({ payment: payment(dev.AppPaymentState.PAID) }),
      granted = ["wallet:write"],
    } = {}) =>
      signIn({
        overrides: (sent) => {
          const record =
            (method: string, result: () => Promise<unknown>) => async (request: never) => {
              sent.push({ method, request });
              return result();
            };
          return {
            getMiniApp: async () => ({ miniApp: PAYABLE, grantedScopes: granted }),
            grantMiniApp: record("grant", async () => ({ grantedScopes: ["wallet:write"] })),
            getBalance: async () => ({ balance: { coins, earnings: 0n } }),
            requestAppPayment: record("request", async () => ({
              payment: payment(dev.AppPaymentState.REQUESTED, trial),
            })),
            confirmAppPayment: record("confirm", confirm),
            declineAppPayment: record("decline", async () => ({
              payment: payment(dev.AppPaymentState.DECLINED),
            })),
          };
        },
      });
    const made = (sent: Sent, method: string) => sent.filter((call) => call.method === method);

    it("shows the server's amount and title, and pays once however often the button is pressed", async () => {
      let arrives = () => {};
      const sent = paying({
        confirm: () =>
          new Promise((resolve) => {
            arrives = () => resolve({ payment: payment(dev.AppPaymentState.PAID) });
          }),
      });
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment");
      expect(made(sent, "request")[0]?.request).toMatchObject({
        appId: MINI_APP.appId,
        amount: 50n,
        title: "ページのことば",
        reference: "order-7",
        idempotencyKey: "order-7-first",
      });
      expect(screen.getByTestId("mini-app-payment-title")).toHaveTextContent("ジュース");
      expect(screen.getByTestId("mini-app-payment-amount")).toHaveTextContent("🪙 60");
      await waitFor(() =>
        expect(screen.getByTestId("mini-app-payment-after")).toHaveTextContent("🪙 40"),
      );
      await pressArmed("mini-app-pay");
      await act(() => fireEvent.press(screen.getByTestId("mini-app-pay")));
      // Nothing closes the sheet under a yes on its way.
      await act(() => fireEvent.press(screen.getByTestId("sheet-outside")));
      expect(answerTo("1")).toBeUndefined();
      await act(async () => arrives());
      await waitFor(() =>
        expect(answerTo("1")).toMatchObject({ ok: true, result: { id: "p1", state: "paid" } }),
      );
      expect(made(sent, "confirm")).toHaveLength(1);
      expect(made(sent, "decline")).toHaveLength(0);
    });

    it("says of a trial that no coins move, and asks for none", async () => {
      paying({ coins: 10n, trial: true });
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment");
      await waitFor(() =>
        expect(screen.getByTestId("mini-app-payment-after")).toHaveTextContent("🪙 10"),
      );
      expect(screen.getByText("コインは動かないよ！")).toBeTruthy();
      expect(screen.queryByTestId("mini-app-payment-buy")).toBeNull();
      expect(screen.getByTestId("mini-app-pay")).toHaveTextContent("おためしで60コイン支払う");
    });

    it("asks for the scope first, in the one consent sheet", async () => {
      const sent = paying({ granted: [] });
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-consent");
      expect(made(sent, "request")).toHaveLength(0);
      await pressArmed("mini-app-allow");
      await screen.findByTestId("mini-app-payment");
      expect(made(sent, "request")).toHaveLength(1);
    });

    it.each(["mini-app-payment-cancel", "sheet-outside"])(
      "declines when closed by %s",
      async (by) => {
        const sent = paying();
        await open();
        await ask("1", PAY);
        await screen.findByTestId("mini-app-payment");
        await waitFor(() =>
          expect(screen.getByTestId("mini-app-payment-after")).toHaveTextContent("🪙 40"),
        );
        await act(() => fireEvent.press(screen.getByTestId(by)));
        await waitFor(() => expect(answerTo("1")?.error?.code).toBe("PAYMENT_DECLINED"));
        expect(made(sent, "decline").map((call) => call.request)).toEqual([{ id: "p1" }]);
        expect(made(sent, "confirm")).toHaveLength(0);
      },
    );

    it("says how many coins are missing, with the button there but off", async () => {
      paying({ coins: 10n });
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment-buy");
      expect(screen.getByTestId("mini-app-payment-problem")).toHaveTextContent(/50/);
      expect(screen.getByTestId("mini-app-pay")).toBeDisabled();
      await act(() => fireEvent.press(screen.getByTestId("mini-app-payment-cancel")));
      await waitFor(() => expect(answerTo("1")?.error?.code).toBe("INSUFFICIENT_COINS"));
    });

    it("keeps the sheet for another try after a refusal, and tells the page no number of the person's", async () => {
      paying({
        confirm: async () => {
          throw new ConnectError("limit 3000 yen", Code.FailedPrecondition, {
            "x-tokuly-error": "SPENDING_LIMIT_REACHED",
          });
        },
      });
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment");
      await pressArmed("mini-app-pay");
      await screen.findByTestId("mini-app-payment-limit");
      expect(answerTo("1")).toBeUndefined();
      await act(() => fireEvent.press(screen.getByTestId("mini-app-payment-cancel")));
      await waitFor(() => expect(answerTo("1")?.error?.code).toBe("SPENDING_LIMIT"));
      expect(JSON.stringify(answerTo("1"))).not.toContain("3000");
    });

    it("answers a second payment at once with BUSY", async () => {
      const sent = paying();
      await open();
      const onMessage = mockWeb.props.onMessage as (event: unknown) => void;
      await act(async () => {
        for (const [id, call] of [
          ["1", PAY],
          ["2", { ...PAY, idempotencyKey: "order-8-first" }],
        ] as const)
          onMessage({
            nativeEvent: {
              url: `${ORIGIN}/`,
              isTopFrame: true,
              data: JSON.stringify(requestOf(id, call)),
            },
          });
      });
      await waitFor(() => expect(answerTo("2")?.error?.code).toBe("BUSY"));
      await screen.findByTestId("mini-app-payment");
      expect(made(sent, "request")).toHaveLength(1);
    });

    it("declines what the page before asked, and answers nothing to the one that came", async () => {
      const sent = paying();
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment");
      await act(async () => (mockWeb.props.onLoadStart as () => void)());
      await waitFor(() => expect(made(sent, "decline")).toHaveLength(1));
      await waitFor(() => expect(screen.queryByTestId("mini-app-payment")).toBeNull());
      expect(answerTo("1")).toBeUndefined();
    });

    it("declines when the mini app is closed", async () => {
      const sent = paying();
      await open();
      await ask("1", PAY);
      await screen.findByTestId("mini-app-payment");
      await screen.unmount();
      await waitFor(() => expect(made(sent, "decline")).toHaveLength(1));
    });

    it("is not asked of a mini app whose manifest leaves the scope out", async () => {
      signIn();
      await open();
      await ask("1", PAY);
      await waitFor(() => expect(answerTo("1")?.error?.code).toBe("SCOPE_NOT_REQUESTED"));
    });
  });
});
