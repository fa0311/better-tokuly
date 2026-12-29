import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { create, identity, shorts } from "@tokuly/api";
import { listKey } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ShortSlide } from "../slide";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({}), router: { push: jest.fn() } }));
// The player is the edge: the test says when it plays.
const mockListeners = new Map<string, (payload: unknown) => void>();
const mockPlayer = {
  addListener: (event: string, listener: (payload: unknown) => void) => {
    mockListeners.set(event, listener);
    return { remove: () => {} };
  },
  play: jest.fn(),
  pause: jest.fn(),
  playing: false,
  currentTime: 0,
};
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View),
    useVideoPlayer: () => mockPlayer,
  };
});

/** The API object of one account, with the playback reports it was given. */
function account(autoplay = true) {
  const reports: unknown[] = [];
  const object = {
    service: () => ({
      reportPlayback: async (request: { reports: unknown[] }) => {
        reports.push(...request.reports);
        return {};
      },
      batchGetEngagement: async () => ({ engagements: [] }),
      getSettings: async () => ({
        settings: create(identity.SettingsSchema, { appearance: { autoplay } }),
      }),
    }),
  };
  return { object, reports };
}

const entry = {
  short: create(shorts.ShortSchema, {
    id: "u1",
    shortId: "abc",
    channel: { name: "ch", handle: "creator" },
  }),
};

describe("ShortSlide", () => {
  it("reports a stay as the account that watched it, even when it ends after a switch", async () => {
    let now = 1_000;
    jest.spyOn(Date, "now").mockImplementation(() => now);
    const a = account();
    const b = account();
    jest.mocked(api).mockReturnValue(a.object as never);
    const view = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={testQueryClient()}>
          <ShortSlide
            entry={entry}
            index={0}
            height={640}
            load="playing"
            source={shorts.PlaybackSource.FOR_YOU}
          />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    // Behind the bar at the top and the words at the bottom.
    expect(view.getAllByTestId("scrim")).toHaveLength(2);
    await fireEvent.press(view.getByTestId("short-channel"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/c/[handle]",
      params: { handle: "creator" },
    });
    await act(async () => mockListeners.get("playingChange")?.({ isPlaying: true }));
    now = 4_000;
    // Another account takes over; then the slide leaves the screen.
    jest.mocked(api).mockReturnValue(b.object as never);
    await view.unmount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(b.reports).toEqual([]);
    expect(a.reports).toEqual([
      expect.objectContaining({
        shortId: "u1",
        watchedMs: 3_000n,
        source: shorts.PlaybackSource.FOR_YOU,
      }),
    ]);
  });

  it("puts the 'again' label below the top bar's buttons, whatever the status bar takes", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    const view = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          // An Android status bar.
          insets: { top: 24, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={testQueryClient()}>
          <ShortSlide
            entry={{ ...entry, repeat: true }}
            index={0}
            height={640}
            load="cover"
            source={shorts.PlaybackSource.FOR_YOU}
          />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    const label = view.getByTestId("short-repeat");
    expect(label).toHaveTextContent("もう一度");
    // The bar's 40 px buttons end 24 + 4 + 40 = 68 px from the top.
    expect(label).toHaveStyle({ top: 24 + 52 });
    await view.unmount();
  });

  it.each([true, false])(
    "starts by itself only as the account set it (autoplay %s)",
    async (on) => {
      mockPlayer.play.mockClear();
      jest.mocked(api).mockReturnValue(account(on).object as never);
      const view = await render(
        <SafeAreaProvider
          initialMetrics={{
            frame: { x: 0, y: 0, width: 320, height: 640 },
            insets: { top: 0, left: 0, right: 0, bottom: 0 },
          }}
        >
          <QueryClientProvider client={testQueryClient()}>
            <ShortSlide
              entry={entry}
              index={0}
              height={640}
              load="playing"
              source={shorts.PlaybackSource.FOR_YOU}
            />
          </QueryClientProvider>
        </SafeAreaProvider>,
      );
      if (on) {
        await waitFor(() => expect(mockPlayer.play).toHaveBeenCalledTimes(1));
        expect(view.queryByTestId("short-waits")).toBeNull();
      } else {
        expect(await view.findByTestId("short-waits")).toBeOnTheScreen();
        expect(mockPlayer.play).not.toHaveBeenCalled();
        await fireEvent.press(view.getByTestId("short-player"));
        await waitFor(() => expect(mockPlayer.play).toHaveBeenCalledTimes(1));
        await act(async () => mockListeners.get("playingChange")?.({ isPlaying: true }));
        expect(view.queryByTestId("short-waits")).toBeNull();
      }
      await view.unmount();
    },
  );
});

describe("a short's menu", () => {
  const show = async (
    short: Parameters<typeof create<typeof shorts.ShortSchema>>[1],
    feed = {},
  ) => {
    const queryClient = testQueryClient();
    const made = create(shorts.ShortSchema, short);
    queryClient.setQueryData(listKey({ kind: "forYou" }), {
      pages: [{ entries: [{ short: made }], nextCursor: "" }],
      pageParams: [""],
    });
    const account = {
      service: () => ({ batchGetEngagement: async () => ({ engagements: [] }), ...feed }),
    };
    jest.mocked(api).mockReturnValue(account as never);
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "s1", me: {} },
    } as never);
    const view = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <ShortSlide
            entry={{ short: made }}
            index={0}
            height={640}
            load="cover"
            source={shorts.PlaybackSource.FOR_YOU}
          />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    const listed = () =>
      queryClient
        .getQueryData<{ pages: { entries: unknown[] }[] }>(listKey({ kind: "forYou" }))
        ?.pages.flatMap((page) => page.entries).length;
    await fireEvent.press(view.getByTestId("short-more"));
    return { view, listed };
  };

  it("takes a short nobody wants out of the feed, and puts it back when the server refuses", async () => {
    let refuse = false;
    const markNotInterested = jest.fn(async () => {
      if (refuse) throw new Error("no");
      return {};
    });
    const first = await show({ id: "u1", shortId: "abc" }, { markNotInterested });
    expect(first.view.queryByTestId("sheet-remix")).toBeNull();
    await fireEvent.press(first.view.getByTestId("sheet-not-interested"));
    await waitFor(() => expect(markNotInterested).toHaveBeenCalledWith({ shortId: "u1" }));
    expect(first.listed()).toBe(0);
    await first.view.unmount();

    refuse = true;
    const second = await show({ id: "u1", shortId: "abc" }, { markNotInterested });
    await fireEvent.press(second.view.getByTestId("sheet-not-interested"));
    await waitFor(() => expect(second.listed()).toBe(1));
    expect(said).toHaveBeenCalled();
  });

  it("starts a remix or a duet where the creator allows it", async () => {
    const { view } = await show({ id: "u1", shortId: "abc", allowDuet: true, allowRemix: true });
    expect(view.getByTestId("sheet-remix")).toBeTruthy();
    await fireEvent.press(view.getByTestId("sheet-duet"));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/shorts/new",
        params: { remix: "abc", kind: "duet" },
      }),
    );
  });
});
