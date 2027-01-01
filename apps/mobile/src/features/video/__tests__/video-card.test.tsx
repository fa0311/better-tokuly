import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { VideoCard, videoMeta } from "../video-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Link: () => null }));

const summaryOf = (more: Partial<video.VideoSummary> = {}) =>
  create(video.VideoSummarySchema, {
    id: "v1",
    shortId: "v1",
    title: "文化祭ダイジェスト",
    channel: { id: "c1", handle: "sakura", name: "さくらの放課後ちゃんねる" },
    durationSeconds: 65,
    viewCount: 12n,
    ...more,
  } as never);

async function show(summary: video.VideoSummary, own: string[] = []) {
  const services = {
    listMyChannels: async () => ({ channels: own.map((id) => ({ summary: { id } })) }),
    batchGetEngagement: async () => ({ engagements: [] }),
  };
  jest.mocked(api).mockReturnValue({ service: () => services } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <VideoCard
          summary={summary}
          source={video.TrafficSource.HISTORY}
          menu={[{ key: "forget", label: "履歴から消す", onPress: jest.fn() }]}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

it("says how often it was watched, and that a draft is one", () => {
  expect(videoMeta(summaryOf())).toBe("12回視聴");
  expect(videoMeta(summaryOf({ status: video.VideoStatus.DRAFT }))).toBe("下書き");
});

it("has every entry of its menu behind the ⋯, those of the list before sharing and reporting", async () => {
  await show(summaryOf());
  expect(screen.getByText("さくらの放課後ちゃんねる")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("video-card-v1-menu"));
  await screen.findByTestId("sheet-watch-later");
  const keys = screen
    .getAllByTestId(/^sheet-(watch-later|save|forget|share|report)$/)
    .map(({ props }) => props.testID);
  expect(keys).toEqual([
    "sheet-watch-later",
    "sheet-save",
    "sheet-forget",
    "sheet-share",
    "sheet-report",
  ]);
});

it("offers no report of one's own video", async () => {
  await show(summaryOf(), ["c1"]);
  await fireEvent.press(screen.getByTestId("video-card-v1-menu"));
  await screen.findByTestId("sheet-share");
  expect(screen.queryByTestId("sheet-report")).toBeNull();
});

it("says that it was watched where its length stood", async () => {
  await show(summaryOf({ watched: true }));
  expect(screen.getByText("視聴済み")).toBeOnTheScreen();
  expect(screen.queryByText("1:05")).toBeNull();
});
