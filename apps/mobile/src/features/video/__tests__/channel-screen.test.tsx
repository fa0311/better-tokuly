import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { create, live, shorts, video } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ChannelScreen } from "../channel-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const short = (id: string) =>
  create(shorts.ShortSchema, { id, shortId: id, caption: `ショート${id}`, pinned: id === "a" });

/** A channel, the viewer's own or not, with four shorts; what the shorts were asked with. */
function channel(isOwner: boolean) {
  const listChannelShorts = jest.fn(async (_request: { channelId: string; sort: number }) => ({
    shorts: ["a", "b", "c", "d"].map(short),
    page: { nextCursor: "" },
  }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getChannelPage: async () => ({
        channel: {
          summary: { id: "ch1", handle: "hana-ch", name: "はなチャンネル" },
          viewer: { isOwner },
        },
        sections: [],
      }),
      listChannelVideos: async () => ({ videos: [], page: {} }),
      listChannelShorts,
    }),
  } as never);
  return listChannelShorts;
}

async function show(tab?: string) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <ChannelScreen handle="hana-ch" tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("channel-screen");
}

describe("a channel's home", () => {
  const { ChannelSectionKind, VideoOrigin } = video;
  const clip = (id: string) => ({ id, shortId: id, title: `動画${id}` });

  it("shows the featured video and shelves, each leading to all of them", async () => {
    const listChannelVideos = jest.fn(async (_request: { origin: number }) => ({
      videos: [create(video.VideoSummarySchema, clip("old"))],
      page: {},
    }));
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getChannelPage: async () =>
          create(video.GetChannelPageResponseSchema, {
            channel: {
              summary: { id: "ch1", handle: "hana-ch", name: "はなチャンネル" },
              description: "はなの毎日\n二行目",
              viewer: { isOwner: true },
            },
            sections: [
              { kind: ChannelSectionKind.TRAILER, videos: [clip("best")] },
              { kind: ChannelSectionKind.LATEST, videos: [clip("new")] },
              {
                kind: ChannelSectionKind.PLAYLISTS,
                playlists: [{ id: "p1", shortId: "p1", title: "まとめ", itemCount: 3 }],
              },
            ],
          }),
        listMyChannels: async () => ({ channels: [] }),
        listChannelVideos,
      }),
    } as never);
    await show();
    expect(
      within(screen.getByTestId("channel-trailer")).getByTestId("video-card-best"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("channel-bio")).toHaveTextContent("はなの毎日");
    expect(screen.getByTestId("profile-more")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("playlist-card-p1"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/playlist/[id]",
      params: { id: "p1" },
    });
    await fireEvent.press(screen.getByTestId("channel-studio"));
    expect(router.push).toHaveBeenLastCalledWith("/studio");

    expect(listChannelVideos).not.toHaveBeenCalled();
    const latest = within(screen.getByTestId("channel-shelf-latest"));
    await fireEvent.press(latest.getByText("ぜんぶ見る"));
    expect(await screen.findByTestId("video-card-old")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId(`channel-origin-${VideoOrigin.LIVE_ARCHIVE}`));
    await screen.findByTestId("video-card-old");
    expect(listChannelVideos.mock.lastCall?.[0]).toMatchObject({
      origin: VideoOrigin.LIVE_ARCHIVE,
    });
  });
});

describe("a channel's shorts", () => {
  afterEach(() => jest.clearAllMocks());

  it("reads them only when the tab opens, as tiles, newest or most viewed", async () => {
    const listChannelShorts = channel(false);
    await show();
    expect(listChannelShorts).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("ショート"));
    expect(await screen.findByTestId("short-tile-d")).toBeOnTheScreen();
    // The one the creator pinned says so, and no other.
    const mark = screen.getByTestId("short-tile-pinned");
    expect(within(screen.getByTestId("short-tile-a")).getByText("固定")).toBeOnTheScreen();
    expect(mark).toHaveTextContent("固定");
    expect(screen.queryByTestId("channel-post-short")).toBeNull();
    expect(listChannelShorts.mock.calls[0]?.[0]).toMatchObject({
      channelId: "hana-ch",
      sort: shorts.ChannelShortSort.LATEST,
    });
    await fireEvent.press(screen.getByText("人気"));
    await screen.findByTestId("short-tile-a");
    expect(listChannelShorts.mock.lastCall?.[0]).toMatchObject({
      sort: shorts.ChannelShortSort.POPULAR,
    });
    await fireEvent.press(screen.getByTestId("short-tile-a"));
    expect(router.push).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: "/shorts/watch" }),
    );
  });

  it("opens on the shorts when asked to, and offers the owner 投稿する", async () => {
    channel(true);
    await show("shorts");
    await fireEvent.press(await screen.findByTestId("channel-post-short"));
    expect(router.push).toHaveBeenCalledWith("/shorts/new");
  });
});

describe("a channel's live tab", () => {
  const stream = (id: string, status: live.StreamStatus) =>
    create(live.StreamSummarySchema, { id, shortId: id, title: `配信${id}`, status });

  /** A channel with these pages of streams and this many clips. */
  function channelWith(pages: live.StreamSummary[][], clips: string[]) {
    const listChannelStreams = jest.fn(async ({ page }: { page: { cursor: string } }) => {
      const at = Number(page.cursor || 0);
      const nextCursor = at + 1 < pages.length ? `${at + 1}` : "";
      return { streams: pages[at] ?? [], page: { nextCursor } };
    });
    const listClips = jest.fn(async (_request: { filter: unknown }) => ({
      clips: clips.map((id) => create(live.ClipSchema, { id, shortId: id, title: id })),
      page: {},
    }));
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getChannelPage: async () => ({
          channel: {
            summary: { id: "ch1", handle: "hana-ch", name: "はなチャンネル" },
            viewer: {},
          },
          sections: [],
        }),
        listChannelStreams,
        listClips,
      }),
    } as never);
    return { listChannelStreams, listClips };
  }

  it("lists what is on air first, then what is over, and the channel's clips", async () => {
    const { listChannelStreams, listClips } = channelWith(
      [[stream("over", live.StreamStatus.ENDED), stream("on", live.StreamStatus.LIVE)]],
      ["best"],
    );
    await show("live");
    const cards = await screen.findAllByTestId(/^stream-card-/);
    expect(cards.map((card) => card.props.testID)).toEqual(["stream-card-on", "stream-card-over"]);
    expect(await screen.findByTestId("clip-card-best")).toBeOnTheScreen();
    expect(listChannelStreams.mock.calls[0]?.[0]).toMatchObject({ channelId: "ch1" });
    expect(listClips.mock.calls[0]?.[0]).toMatchObject({
      filter: { case: "channelId", value: "ch1" },
    });
  });

  it("says so when the channel never streamed", async () => {
    channelWith([[]], []);
    await show("live");
    expect(await screen.findByText("まだ配信はないよ")).toBeOnTheScreen();
    expect(screen.queryByTestId("clip-strip")).toBeNull();
  });

  it("offers a retry when the streams could not be read", async () => {
    const { listChannelStreams } = channelWith([[stream("on", live.StreamStatus.LIVE)]], []);
    listChannelStreams.mockRejectedValueOnce(new Error("offline"));
    await show("live");
    expect(await screen.findByTestId("channel-tab-failed")).toBeOnTheScreen();
  });
});
