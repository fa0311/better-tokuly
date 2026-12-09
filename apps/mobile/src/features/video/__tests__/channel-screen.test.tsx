import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, shorts } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ChannelScreen } from "../channel-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const short = (id: string) =>
  create(shorts.ShortSchema, { id, shortId: id, caption: `ショート${id}` });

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
      <QueryClientProvider client={testQueryClient()}>
        <ChannelScreen handle="hana-ch" tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("channel-screen");
}

describe("a channel's shorts", () => {
  afterEach(() => jest.clearAllMocks());

  it("reads them only when the tab opens, as tiles, newest or most viewed", async () => {
    const listChannelShorts = channel(false);
    await show();
    expect(listChannelShorts).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("ショート"));
    expect(await screen.findByTestId("short-tile-d")).toBeOnTheScreen();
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
