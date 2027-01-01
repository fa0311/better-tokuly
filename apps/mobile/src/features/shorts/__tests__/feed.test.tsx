import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, shorts } from "@tokuly/api";
import { Dimensions, FlatList, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { openTab } from "#/features/navigation/tabs-under";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { ShortsFeed } from "../feed";
import { SharedShortScreen } from "../shared-short-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn() },
  Stack: { Screen: () => null },
  useFocusEffect: () => {},
}));
jest.mock("#/features/navigation/tabs-under", () => ({ openTab: jest.fn() }));
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View),
    useVideoPlayer: () => ({
      addListener: () => ({ remove: () => {} }),
      play: jest.fn(),
      pause: jest.fn(),
      currentTime: 0,
    }),
  };
});

const short = create(shorts.ShortSchema, {
  id: "u1",
  shortId: "abc",
  caption: "maestro",
  channel: { name: "ch" },
});
const getForYouFeed = jest
  .fn()
  .mockResolvedValueOnce({ items: [{ short }], page: { nextCursor: "e30", hasMore: true } })
  .mockResolvedValue({
    items: [{ short, repeat: true }],
    page: { nextCursor: "e30", hasMore: true },
  });

describe("ShortsFeed", () => {
  it("reads the next page while the first short is on screen, so there is one to swipe to", async () => {
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getForYouFeed,
        batchGetEngagement: async () => ({ engagements: [] }),
        reportPlayback: async () => ({}),
      }),
    } as never);
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={testQueryClient()}>
          <ShortsFeed context={{ kind: "forYou" }} />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    const feed = await screen.findByTestId("shorts-feed");
    await fireEvent(feed, "layout", { nativeEvent: { layout: { width: 320, height: 640 } } });
    await waitFor(() => expect(getForYouFeed).toHaveBeenCalledTimes(2));
    expect(await screen.findByTestId("short-slide-1")).toBeOnTheScreen();
    expect(screen.getByTestId("short-repeat")).toBeOnTheScreen();
  });
});

test("a shared short plays first even when it is missing from recommendations", async () => {
  const shared = create(shorts.ShortSchema, {
    id: "shared",
    shortId: "shared-link",
    caption: "共有されたショート",
    channel: { name: "ch" },
  });
  const getShort = jest.fn().mockResolvedValue({ short: shared });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getShort,
      getForYouFeed: async () => ({ items: [{ short }] }),
      batchGetEngagement: async () => ({ engagements: [] }),
      reportPlayback: async () => ({}),
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SharedShortScreen id="shared-link" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const feed = await screen.findByTestId("shorts-feed");
  await fireEvent(feed, "layout", { nativeEvent: { layout: { width: 320, height: 640 } } });
  expect(getShort).toHaveBeenCalledWith({ shortId: "shared-link" });
  expect(await screen.findByText("共有されたショート")).toBeOnTheScreen();
});

test("the friends' feed ends with that all was seen, and shows it again when asked", async () => {
  const getFriendsFeed = jest.fn(async ({ skipSeen }: { skipSeen: boolean }) => ({
    items: skipSeen ? [] : [{ short }],
  }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getFriendsFeed,
      batchGetEngagement: async () => ({ engagements: [] }),
      reportPlayback: async () => ({}),
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ShortsFeed context={{ kind: "friends" }} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const laidOut = async () =>
    fireEvent(await screen.findByTestId("shorts-feed"), "layout", {
      nativeEvent: { layout: { width: 320, height: 640 } },
    });
  await laidOut();
  expect(await screen.findByTestId("shorts-caught-up")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("shorts-show-seen"));
  await waitFor(() =>
    expect(getFriendsFeed).toHaveBeenLastCalledWith(expect.objectContaining({ skipSeen: false })),
  );
  await laidOut();
  expect(await screen.findByTestId("short-slide-0")).toBeOnTheScreen();
  expect(screen.getByTestId("shorts-end")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("shorts-to-for-you"));
  expect(openTab).toHaveBeenCalledWith("shorts?section=shorts");
});

test("unfolding keeps the short on screen, whole in the middle of the wider window", async () => {
  const scrolled = jest.spyOn(FlatList.prototype, "scrollToOffset").mockImplementation(() => {});
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getForYouFeed: async () => ({
        items: ["a", "b", "c", "d"].map((id) => ({
          short: create(shorts.ShortSchema, { id, shortId: id, channel: { name: "ch" } }),
        })),
      }),
      batchGetEngagement: async () => ({ engagements: [] }),
      reportPlayback: async () => ({}),
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 411, height: 914 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ShortsFeed context={{ kind: "forYou" }} startId="c" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const feed = await screen.findByTestId("shorts-feed");
  const resize = (width: number, height: number) =>
    fireEvent(feed, "layout", { nativeEvent: { layout: { width, height } } });
  const slide = () => StyleSheet.flatten(screen.getByTestId("short-slide-2").props.style);
  await resize(411, 800);
  expect(slide()).toMatchObject({ height: 800, maxWidth: undefined });

  const phone = Dimensions.get("window");
  await act(async () => Dimensions.set({ window: { ...phone, width: 673, height: 841 } }));
  await resize(673, 640);
  expect(slide()).toMatchObject({ height: 640, maxWidth: 360 });
  expect(scrolled).toHaveBeenLastCalledWith({ offset: 2 * 640, animated: false });
  await act(async () => Dimensions.set({ window: phone }));
  scrolled.mockRestore();
});

test.each([
  ["gone", new ConnectError("no", Code.NotFound), i18n.t("common:state.gone")],
  [
    "for adults only",
    new ConnectError("no", Code.PermissionDenied, new Headers({ "x-tokuly-error": "ADULTS_ONLY" })),
    "これは大人向けだから、見られないよ",
  ],
])("a short that is %s leads to the recommendations", async (_, refusal, said) => {
  jest.mocked(openTab).mockClear();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getShort: async () => {
        throw refusal;
      },
    }),
  } as never);
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <SharedShortScreen id="gone" />
    </QueryClientProvider>,
  );
  await fireEvent.press(await screen.findByText("おすすめを見る"));
  expect(screen.getByText(said)).toBeOnTheScreen();
  expect(openTab).toHaveBeenCalledWith("shorts?section=shorts");
});
