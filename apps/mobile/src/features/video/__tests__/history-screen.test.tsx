import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import { create, fromDate, video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { HistoryScreen } from "../history-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: () => null,
  Stack: {
    Screen: ({ options }: { options: { headerRight?(): React.ReactNode } }) =>
      options.headerRight?.() ?? null,
  },
}));

const HOUR = 3_600_000;

const watched = (id: string, at: number) =>
  create(video.WatchHistoryItemSchema, {
    video: { id, shortId: id, title: `動画${id}` },
    lastWatchedAt: fromDate(new Date(at)),
  });

it("files what was watched under a heading per day", async () => {
  const noon = new Date().setHours(12, 0, 0, 0);
  const items = [watched("1", noon), watched("2", noon - HOUR), watched("3", noon - 24 * HOUR)];
  const services = { listWatchHistory: async () => ({ items, page: {}, paused: false }) };
  jest.mocked(api).mockReturnValue({ service: () => services } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <HistoryScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  expect(await screen.findByText("動画3")).toBeTruthy();
  const days = screen.getAllByTestId("history-day");
  expect(days).toHaveLength(2);
  expect(days[0]).toHaveTextContent("今日");
  expect(days[1]).toHaveTextContent("昨日");
  expect(screen.getByTestId("history-clear")).toBeOnTheScreen();
});
