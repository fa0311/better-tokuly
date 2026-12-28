import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { StreamAnalyticsScreen } from "../analytics-screen";
import { LiveStudioScreen } from "../home-screen";
import { StreamReports } from "../reports";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), replace: jest.fn() },
}));

const { StreamStatus } = live;
const summary = (id: string, status: live.StreamStatus) =>
  create(live.StreamSummarySchema, {
    id,
    shortId: `short-${id}`,
    title: `配信 ${id}`,
    status,
    visibility: common.Visibility.UNLISTED,
  });
const REPORT = create(live.StreamReportSchema, {
  stream: summary("past", StreamStatus.ENDED),
  durationSeconds: 3725n,
  peakViewers: 12n,
  chatMessageCount: 34n,
  giftCoins: 1500n,
  giftNetCoins: 1050n,
});

function answer(methods: Record<string, unknown>) {
  const service = {
    listMyChannels: async () => ({
      channels: [
        { summary: { id: "c1", name: "ミナ", handle: "mina" } },
        { summary: { id: "c2", name: "ゲーム部", handle: "gameclub" } },
      ],
    }),
    listChannelStreams: jest.fn(async () => ({
      streams: [summary("open", StreamStatus.UPCOMING), summary("past", StreamStatus.ENDED)],
    })),
    listStreamReports: async () => ({ reports: [REPORT] }),
    listClips: async () => ({ clips: [] }),
    ...methods,
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "u1" } } } as never,
  });
  return service;
}

const show = (element: React.ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {element}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => jest.clearAllMocks());

describe("the live studio", () => {
  it("lists the channel's streams, the ones to come apart from the ones that are over", async () => {
    answer({});
    await show(<LiveStudioScreen />);
    expect(await screen.findByTestId("studio-open-streams")).toHaveTextContent(/配信 open/);
    expect(screen.getByTestId("studio-past-streams")).toHaveTextContent(/配信 past/);
    await fireEvent.press(screen.getByTestId("studio-stream-short-open"));
    expect(router.push).toHaveBeenCalledWith("/studio/live/short-open");
  });

  it("leads to the numbers with the streams chosen", async () => {
    answer({});
    await show(<LiveStudioScreen />);
    await fireEvent.press(await screen.findByTestId("live-tool-analytics"));
    expect(router.push).toHaveBeenCalledWith("/studio/analytics?kind=streams");
  });

  it("opens the report of a stream from its numbers", async () => {
    answer({});
    await show(<StreamReports channelId="c1" />);
    const row = await screen.findByTestId("report-short-past");
    expect(row).toHaveTextContent(/1:02:05/);
    await fireEvent.press(row);
    expect(router.push).toHaveBeenCalledWith("/studio/live/short-past/analytics");
  });

  it("reads another channel's streams when it is picked", async () => {
    const service = answer({});
    await show(<LiveStudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-channel-gameclub"));
    await waitFor(() =>
      expect(service.listChannelStreams).toHaveBeenLastCalledWith(
        expect.objectContaining({ channelId: "c2" }),
        expect.anything(),
      ),
    );
  });

  it("sends someone without a channel to make one", async () => {
    answer({ listMyChannels: async () => ({ channels: [] }) });
    await show(<LiveStudioScreen />);
    await fireEvent.press(await screen.findByTestId("live-create-channel"));
    expect(router.push).toHaveBeenCalledWith("/studio/channels/new");
  });

  it("says when the streams could not be read, and does not call the channel empty", async () => {
    answer({ listChannelStreams: () => Promise.reject(new Error("offline")) });
    await show(<LiveStudioScreen />);
    expect(await screen.findByTestId("studio-streams-error")).toBeOnTheScreen();
  });
});

describe("the report of a stream", () => {
  it("shows its numbers and who supported it", async () => {
    answer({
      getStreamAnalytics: async () => ({
        analytics: create(live.StreamAnalyticsSchema, {
          report: REPORT,
          uniqueViewers: 40n,
          viewerSamples: [{ viewers: 3n }, { viewers: 12n }],
          topSupporters: [
            { user: { id: "u2", handle: "aoi", displayName: "あおい" }, coins: 900n },
          ],
        }),
      }),
    });
    await show(<StreamAnalyticsScreen streamId="past" />);
    expect(await screen.findByTestId("analytics-peak")).toHaveTextContent("12");
    expect(screen.getByTestId("analytics-coins")).toHaveTextContent("🪙 1,500");
    expect(screen.getByTestId("viewer-chart")).toBeOnTheScreen();
    expect(screen.getByTestId("supporter-1")).toHaveTextContent(/あおい.*900/);
  });

  it("says there is none yet, and offers to try again when it could not be read", async () => {
    answer({ getStreamAnalytics: async () => ({}) });
    const first = await show(<StreamAnalyticsScreen streamId="past" />);
    expect(await screen.findByText("まだデータがないよ")).toBeOnTheScreen();
    await first.unmount();
    answer({ getStreamAnalytics: () => Promise.reject(new Error("offline")) });
    await show(<StreamAnalyticsScreen streamId="past" />);
    expect(await screen.findByTestId("stream-analytics-error")).toBeOnTheScreen();
  });
});
