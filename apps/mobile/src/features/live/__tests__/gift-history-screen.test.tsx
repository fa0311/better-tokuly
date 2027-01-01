import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live, video } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { GiftHistoryScreen } from "../gift-history-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const SENT = create(live.GiftSchema, {
  id: "g1",
  channel: { id: "c9", handle: "hana_ch", name: "はなチャンネル" },
  streamId: "s1",
  streamTitle: "歌枠",
  message: "最高!",
  coins: 1500n,
  tier: 3,
});
const RECEIVED = create(live.GiftSchema, {
  id: "g2",
  sender: { id: "u2", handle: "hana", displayName: "はな" },
  streamId: "gone",
  coins: 300n,
  netCoins: 210n,
  tier: 1,
});
const channel = (id: string, name: string) =>
  create(video.ChannelSchema, { summary: { id, handle: id, name } });

/** Answers with these channels; the channels whose gifts were asked for. `down` refuses the first read. */
function serve({ channels = [channel("c1", "メイン")], down = false } = {}) {
  const asked: string[] = [];
  let failing = down;
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listSentGifts: async () => {
        if (failing) {
          failing = false;
          throw new ConnectError("", Code.Internal);
        }
        return { gifts: [SENT], page: {} };
      },
      listReceivedGifts: async ({ channelId }: { channelId: string }) => {
        asked.push(channelId);
        return { gifts: [RECEIVED], totalCoins: 300n, totalNetCoins: 210n, page: {} };
      },
      listMyChannels: async () => ({ channels }),
      listGiftTiers: async () => ({ tiers: [] }),
      getBalance: async () => ({ balance: { coins: 1200n } }),
      listEmojis: async () => ({ emojis: [], page: {} }),
    }),
  } as never);
  return asked;
}

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <GiftHistoryScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => jest.clearAllMocks());

describe("the gift history", () => {
  it("shows a sent gift with its words and leads to the stream", async () => {
    serve();
    await show();
    expect(await screen.findByText("はなチャンネル")).toBeOnTheScreen();
    expect(screen.getByText("最高!")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText(/歌枠/));
    expect(router.push).toHaveBeenCalledWith("/live/s1");
  });

  it("shows what a channel received, what reaches it, and a stream that is gone", async () => {
    const asked = serve({ channels: [channel("c1", "メイン"), channel("c2", "サブ")] });
    await show();
    await fireEvent.press(screen.getByTestId("gift-history-tab-received"));
    expect(await screen.findByTestId("gifts-total")).toBeOnTheScreen();
    expect(screen.getByText("はな")).toBeOnTheScreen();
    expect(screen.getByText("受け取り 210")).toBeOnTheScreen();
    expect(screen.getByText("削除された配信")).toBeOnTheScreen();
    expect(asked).toEqual(["c1"]);
    await fireEvent.press(screen.getByTestId("gifts-channel"));
    await fireEvent.press(await screen.findByText("サブ"));
    await waitFor(() => expect(asked).toEqual(["c1", "c2"]));
  });

  it("says so to someone without a channel", async () => {
    const asked = serve({ channels: [] });
    await show();
    await fireEvent.press(screen.getByTestId("gift-history-tab-received"));
    expect(await screen.findByText("📺")).toBeOnTheScreen();
    expect(asked).toEqual([]);
  });

  it("offers a failed read again", async () => {
    serve({ down: true });
    await show();
    await fireEvent.press(await screen.findByText("もう一度"));
    expect(await screen.findByText("はなチャンネル")).toBeOnTheScreen();
  });
});
