import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCatalogStore } from "#/features/emoji/catalog";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { AboutScreen } from "../about-screen";
import { StoreScreen } from "../store-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const app = (n: number, name: string, description = "") =>
  create(dev.MiniAppSchema, {
    appId: `0193b7a2-1c2d-7e3f-8a9b-${String(n).padStart(12, "0")}`,
    name,
    description,
    origin: "https://apps.example",
    scopes: [
      { scope: "profile", description: { ja: "あなたの表示名とアイコン", en: "Your name" } },
    ],
    developer: { id: "dev", handle: "dev", displayName: "つくるひと" },
  });
const WARIKAN = app(1, "割り勘", "みんなで割るよ");
const NITTEI = app(2, "日程調整");

/** The API at the edge: one mini app is the person's own until they remove it. */
function server() {
  const state = { mine: [WARIKAN], granted: ["profile"], removed: [] as string[] };
  const service = {
    listMiniApps: async ({ query }: { query: string }) => ({
      miniApps: [WARIKAN, NITTEI].filter((miniApp) => miniApp.name.includes(query)),
      page: {},
    }),
    listMyMiniApps: async () => ({ miniApps: state.mine, page: {} }),
    getMiniApp: async () => ({
      miniApp: WARIKAN,
      grantedScopes: state.granted,
      mine: state.mine.length > 0,
    }),
    removeMiniApp: async ({ appId }: { appId: string }) => {
      state.removed.push(appId);
      state.mine = [];
      state.granted = [];
      return {};
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return state;
}

const show = (element: ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{element}</QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.mocked(router.push).mockClear();
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: "s1",
      me: { user: { id: "me", handle: "me" } },
    } as never,
  });
});

describe("the mini app store", () => {
  it("shows the person's own above all there are, and a tap opens the page about one", async () => {
    server();
    await show(<StoreScreen />);
    await waitFor(() => expect(screen.getByText("さいきん使った")).toBeTruthy());
    expect(screen.getAllByText("割り勘")).toHaveLength(2);
    expect(screen.getAllByText("みんなで割るよ")).toHaveLength(2);
    // Without a description it says who made it.
    expect(screen.getByText("@dev がつくったミニアプリ")).toBeTruthy();
    fireEvent.press(screen.getByLabelText("日程調整"));
    expect(router.push).toHaveBeenCalledWith(`/miniapps/${NITTEI.appId}/about`);
  });

  it("goes on with the person's own where the first page ends, and reads both again when pulled", async () => {
    const pages: string[] = [];
    let stores = 0;
    jest.mocked(api).mockReturnValue({
      service: () => ({
        listMiniApps: async () => {
          stores += 1;
          return { miniApps: [], page: {} };
        },
        listMyMiniApps: async ({ page }: { page?: { cursor?: string } }) => {
          const cursor = page?.cursor ?? "";
          pages.push(cursor);
          return cursor
            ? { miniApps: [NITTEI], page: {} }
            : { miniApps: [WARIKAN], page: { nextCursor: "2" } };
        },
      }),
    } as never);
    await show(<StoreScreen />);
    fireEvent.press(await screen.findByTestId("my-mini-apps-more"));
    expect(await screen.findByText("日程調整")).toBeOnTheScreen();
    expect(screen.queryByTestId("my-mini-apps-more")).toBeNull();
    expect(pages).toEqual(["", "2"]);
    const list = screen.getByTestId("mini-app-list");
    await act(() => list.props.refreshControl.props.refresh());
    expect(stores).toBe(2);
    expect(pages.length).toBeGreaterThan(2);
  });

  it("draws the emoji of a name and of what it is for", async () => {
    const before = useCatalogStore.getState();
    const neko = { name: "neko", sensitive: false, url: "/media/neko.webp", stills: [] };
    useCatalogStore.setState({
      catalog: { ...before.catalog, byName: new Map([["neko", neko as never]]) },
    });
    jest.mocked(api).mockReturnValue({
      service: () => ({
        listMiniApps: async () => ({
          miniApps: [app(3, "ねこ :neko:", "なでる :neko:")],
          page: {},
        }),
        listMyMiniApps: async () => ({ miniApps: [], page: {} }),
      }),
    } as never);
    await show(<StoreScreen />);
    expect(await screen.findAllByLabelText(":neko:")).toHaveLength(2);
    await act(() => useCatalogStore.setState(before));
  });
});

describe("the page about a mini app", () => {
  it("says what it may be given, and removing it takes that back", async () => {
    const state = server();
    await show(<AboutScreen appId={WARIKAN.appId} />);
    await waitFor(() => expect(screen.getByText("あなたの表示名とアイコン")).toBeTruthy());
    expect(screen.getByText("許可ずみ")).toBeTruthy();
    fireEvent.press(screen.getByTestId("mini-app-remove"));
    await waitFor(() => expect(screen.getByText("「割り勘」をはずす？")).toBeTruthy());
    fireEvent.press(screen.getByTestId("mini-app-remove-confirm-ok"));
    await waitFor(() => expect(screen.queryByText("許可ずみ")).toBeNull());
    expect(state.removed).toEqual([WARIKAN.appId]);
    expect(screen.getByTestId("mini-app-remove")).toBeDisabled();
  });

  it("lists its commands, each with what it does", async () => {
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getMiniApp: async () => ({
          miniApp: {
            ...WARIKAN,
            commands: [{ name: "warikan", description: "みんなで割る", path: "/" }],
          },
          grantedScopes: [],
          mine: true,
        }),
      }),
    } as never);
    await show(<AboutScreen appId={WARIKAN.appId} />);
    expect(await screen.findByText("/warikan")).toBeTruthy();
    expect(screen.getByText("みんなで割る")).toBeTruthy();
  });

  it("says in one line that it is for adults only, and nothing else of it", async () => {
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getMiniApp: async () => {
          throw new ConnectError("adults only", Code.FailedPrecondition, {
            "x-tokuly-error": "ADULTS_ONLY",
          });
        },
      }),
    } as never);
    await show(<AboutScreen appId={WARIKAN.appId} />);
    await waitFor(() =>
      expect(screen.getByText("これは大人向けだから、見られないよ")).toBeTruthy(),
    );
    expect(screen.queryByTestId("mini-app-open")).toBeNull();
  });

  it("opens the mini app, and offers to send it to a chat", async () => {
    server();
    await show(<AboutScreen appId={WARIKAN.appId} />);
    await waitFor(() => expect(screen.getByTestId("mini-app-open")).toBeTruthy());
    fireEvent.press(screen.getByTestId("mini-app-open"));
    expect(router.push).toHaveBeenLastCalledWith(`/miniapps/${WARIKAN.appId}`);
    fireEvent.press(screen.getByTestId("mini-app-send"));
    expect(router.push).toHaveBeenLastCalledWith(
      expect.objectContaining({ pathname: "/share-chat" }),
    );
  });
});
