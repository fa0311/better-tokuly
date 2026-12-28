import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, shorts, video } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { VideoAnalytics } from "#/features/video/studio/analytics";
import { NumbersScreen } from "#/features/video/studio/numbers-screen";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MyShortsScreen } from "../mine-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    sessionId: "s1",
    userId: "u1",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
}));

const { ShortStatus } = shorts;
const short = (id: string, status: shorts.ShortStatus) =>
  create(shorts.ShortSchema, {
    id,
    shortId: id,
    caption: `caption ${id}`,
    status,
    visibility: common.Visibility.FRIENDS,
    viewCount: 12n,
    studio: status === ShortStatus.FAILED ? { processingError: "CORRUPT_MEDIA" } : {},
  });

function server({ plays = 0n, fails = false } = {}) {
  const calls: string[] = [];
  let mine = [short("live", ShortStatus.PUBLISHED), short("broken", ShortStatus.FAILED)];
  const report = {
    totals: { views: 1234n, plays, averageWatchRatio: 0.82 },
    daily: [
      { date: "2026-12-01", views: 3n, likes: 1n },
      { date: "2026-12-02", views: 9n, likes: 0n },
    ],
    trafficSources: [
      { source: shorts.PlaybackSource.FRIENDS, views: 3n },
      { source: shorts.PlaybackSource.FOR_YOU, views: 9n },
    ],
  };
  const service = {
    listMyChannels: async () =>
      create(video.ListMyChannelsResponseSchema, {
        channels: [{ summary: { id: "c1", handle: "chan", name: "Chan" } }],
      }),
    listMyShorts: async ({ status }: { status: shorts.ShortStatus }) => {
      calls.push(`list:${status}`);
      return { shorts: status ? mine.filter((item) => item.status === status) : mine };
    },
    pinShort: async ({ shortId }: { shortId: string }) => {
      calls.push(`pin:${shortId}`);
      mine = mine.map((item) => (item.id === shortId ? { ...item, pinned: true } : item));
      return { short: mine.find((item) => item.id === shortId) };
    },
    deleteShort: async ({ shortId }: { shortId: string }) => {
      calls.push(`delete:${shortId}`);
      mine = mine.filter((item) => item.id !== shortId);
      return {};
    },
    listStreamReports: async () => ({
      reports: [{ stream: { id: "l1", shortId: "live1", title: "Fishing" }, durationSeconds: 60n }],
    }),
    getShort: async () => ({ short: mine[0] }),
    getChannelShortsAnalytics: async () => {
      if (fails) throw new Error("the connection dropped");
      return create(shorts.GetChannelShortsAnalyticsResponseSchema, {
        ...report,
        shortCount: 1n,
        topShorts: [{ short: mine[0], views: 9n }],
      });
    },
    getShortAnalytics: async ({ shortId }: { shortId: string }) => {
      calls.push(`numbers:${shortId}`);
      return create(shorts.GetShortAnalyticsResponseSchema, report);
    },
    getVideoAnalytics: async ({ range }: { range: { startDate: string; endDate: string } }) => {
      calls.push(`video:${range.startDate}..${range.endDate}`);
      return create(video.GetVideoAnalyticsResponseSchema, {
        totals: { views: 77n, watchTimeSeconds: 7200 },
        daily: [{ date: "2026-12-01", views: 77n }],
        retention: [1, 0.5],
      });
    },
    getRealtimeAnalytics: async () =>
      create(video.GetRealtimeAnalyticsResponseSchema, {
        viewsLast48Hours: 5n,
        viewsPerHour: [0n, 5n],
        viewsPerMinute: [0n, 0n],
      }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return calls;
}

const show = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
const press = async (id: string) => {
  const target = await screen.findByTestId(id);
  await act(() => fireEvent.press(target));
};

afterEach(() => jest.clearAllMocks());

describe("my shorts", () => {
  it("shows each short with its state, and filters by it", async () => {
    const calls = server();
    await show(<MyShortsScreen />);
    expect(await screen.findByTestId("my-short-live")).toBeTruthy();
    expect(screen.getByRole("alert")).toBeTruthy();
    await press(`shorts-filter-${ShortStatus.FAILED}`);
    await waitFor(() => expect(screen.queryByTestId("my-short-live")).toBeNull());
    expect(calls).toContain(`list:${ShortStatus.FAILED}`);
  });

  it("pins, opens the numbers and deletes after asking", async () => {
    const calls = server();
    await show(<MyShortsScreen />);
    await press("my-short-menu-live");
    await press("sheet-pin");
    await waitFor(() => expect(calls).toContain("pin:live"));
    await press("my-short-menu-live");
    await press("sheet-numbers");
    expect(router.push).toHaveBeenCalledWith("/studio/analytics?kind=shorts&short=live");
    await press("my-short-menu-broken");
    await press("sheet-delete");
    expect(calls).not.toContain("delete:broken");
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("my-short-broken")).toBeNull());
  });
});

const at = (params: Record<string, string>) =>
  jest.mocked(useLocalSearchParams).mockReturnValue(params);

describe("the numbers of a channel", () => {
  afterEach(() => void at({}));

  it("shows a channel's, and says when too few watched", async () => {
    at({ kind: "shorts" });
    server();
    await show(<NumbersScreen />);
    expect(await screen.findByTestId("short-analytics-views")).toBeTruthy();
    expect(screen.getByTestId("short-analytics-not-enough")).toBeTruthy();
    expect(screen.getByText(/9.*75%/)).toBeTruthy();
    await press("short-analytics-top-live");
    expect(router.push).toHaveBeenCalledWith("/studio/analytics?kind=shorts&short=live&span=30d");
  });

  it("reads one short's by its ID, whatever the link named", async () => {
    at({ kind: "shorts", short: "abc" });
    const calls = server({ plays: 8n });
    await show(<NumbersScreen />);
    expect(await screen.findByText("82%")).toBeTruthy();
    expect(calls).toContain("numbers:live");
    // The chart reads out the day a screen reader moves to.
    const chart = screen.getByTestId("short-analytics-daily");
    expect(chart.props.accessibilityValue.text).toMatch(/: 9$/);
    await act(() =>
      fireEvent(chart, "accessibilityAction", { nativeEvent: { actionName: "decrement" } }),
    );
    expect(screen.getByTestId("short-analytics-daily").props.accessibilityValue.text).toMatch(
      /: 3$/,
    );
  });

  it("chooses the span and the kind in the address, and keeps the span from kind to kind", async () => {
    at({ kind: "shorts", span: "90d" });
    server();
    await show(<NumbersScreen />);
    await press("analytics-span-12m");
    expect(router.setParams).toHaveBeenLastCalledWith({ kind: "shorts", span: "12m" });
    at({ kind: "streams", span: "90d" });
    await screen.rerender(<View />);
    await show(<NumbersScreen />);
    expect(await screen.findByTestId("report-live1")).toBeTruthy();
    // The server counts streams one by one: there is no span to choose.
    expect(screen.queryByTestId("analytics-span")).toBeNull();
  });

  it("offers another try when they cannot be read", async () => {
    at({ kind: "shorts" });
    server({ fails: true });
    await show(<NumbersScreen />);
    expect(await screen.findByTestId("analytics-failed")).toBeTruthy();
  });
});

it("shows a video's numbers over the period chosen", async () => {
  const calls = server();
  await show(<VideoAnalytics videoId="v1" durationSeconds={100} />);
  expect(await screen.findByTestId("analytics-retention")).toBeTruthy();
  expect(await screen.findByTestId("analytics-realtime")).toBeTruthy();
  await press("analytics-span-7d");
  const days = (call: string) => {
    const [start, end] = call.slice("video:".length).split("..");
    return (Date.parse(end ?? "") - Date.parse(start ?? "")) / 86_400_000 + 1;
  };
  await waitFor(() =>
    expect(calls.filter((call) => call.startsWith("video:")).map(days)).toEqual([30, 7]),
  );
});
