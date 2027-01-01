import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { create, video } from "@tokuly/api";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { Room } from "#/lib/layout";
import { testQueryClient } from "#/testing/query";
import { FeedsScreen } from "../feeds-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

/** The video services of a viewer whose home holds `home`, and who uploaded `uploads`. */
function signedIn(
  home: video.VideoSummary[],
  uploads: video.VideoSummary[],
  methods: Record<string, unknown> = {},
) {
  const services = {
    getHomeFeed: async () => ({ videos: home }),
    listStudioVideos: async () => ({ videos: uploads }),
    listMyChannels: async () => ({ channels: [] }),
    batchGetEngagement: async () => ({ engagements: [] }),
    markNotInterested: async () => ({}),
    undoNotInterested: async () => ({}),
    ...methods,
  };
  jest.mocked(api).mockReturnValue({ service: () => services } as never);
}

async function show(width: number | null = null) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <Room width={width}>
          <FeedsScreen />
        </Room>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const processing = create(video.VideoSummarySchema, {
  id: "v1",
  shortId: "v1",
  title: "はじめての動画",
  status: video.VideoStatus.SCHEDULED,
  processing: video.ProcessingState.PROCESSING,
  channel: { id: "c1", name: "わたしのチャンネル", handle: "mine" },
});

/** How wide the picture of the one card is on a page of `width`. */
async function pictureIn(width: number) {
  signedIn([processing], [processing]);
  await show(width);
  await screen.findByText("はじめての動画");
  const { style } = screen.getByTestId("video-picture").props;
  await screen.unmount();
  return StyleSheet.flatten(style).width;
}

it("has one card across on a phone, and two and three where there is room (#1203)", async () => {
  expect(await pictureIn(360)).toBe(328);
  expect(await pictureIn(673)).toBe(312.5);
  expect(await pictureIn(1152)).toBeCloseTo(362.7, 1);
});

describe("the video home (#1213)", () => {
  it("asks for a first upload only of someone who has none", async () => {
    signedIn([], []);
    await show();
    expect(await screen.findByText("まだ動画がないよ")).toBeTruthy();
    expect(screen.getByText("最初の1本をアップして、みんなを驚かせよう！")).toBeTruthy();
  });

  it("sends someone whose uploads are not out to the studio instead", async () => {
    signedIn([], [processing]);
    await show();
    expect(await screen.findByText("あなたの動画はスタジオにあるよ")).toBeTruthy();
    expect(screen.queryByText("最初の1本をアップして、みんなを驚かせよう！")).toBeNull();
    await fireEvent.press(screen.getByTestId("video-home-studio"));
    expect(router.push).toHaveBeenCalledWith("/studio");
  });

  it("keeps the room of a card that was turned away, with the way back in it", async () => {
    signedIn([processing], [processing]);
    await show();
    await fireEvent.press(await screen.findByTestId("video-card-v1-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-not-interested"));
    const place = await screen.findByTestId("video-dismissed");
    // The card is still there, for its height; nobody sees it or hears of it.
    expect(
      within(place).getByTestId("video-card-v1", { includeHiddenElements: true }),
    ).not.toBeVisible();
    await fireEvent.press(screen.getByText("元に戻す"));
    expect(screen.queryByTestId("video-dismissed")).toBeNull();
    expect(screen.getByTestId("video-card-v1")).toBeOnTheScreen();
  });

  it("has the channels subscribed to over their videos, as a row of faces", async () => {
    signedIn([], [processing], {
      listSubscriptions: async () => ({
        subscriptions: [{ channel: { id: "c2", name: "なかまの部屋", handle: "nakama" } }],
      }),
      getSubscriptionsFeed: async () => ({ videos: [processing] }),
    });
    await show();
    await fireEvent.press(screen.getByTestId("video-feed-subscriptions"));
    await fireEvent.press(await screen.findByTestId("video-subscribed-nakama"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/c/[handle]",
      params: { handle: "nakama" },
    });
    await fireEvent.press(screen.getByTestId("video-all-subscriptions"));
    expect(router.push).toHaveBeenCalledWith("/watch/channels");
    expect(screen.getByText("はじめての動画")).toBeTruthy();
  });

  it("shows one's own upload on its way, in its state", async () => {
    signedIn([processing], [processing]);
    await show();
    expect(await screen.findByText("はじめての動画")).toBeTruthy();
    expect(screen.getByText("処理中…")).toBeTruthy();
  });
});
