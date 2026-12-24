import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { AntennasScreen } from "../antennas-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));

const show = async (antennas: notes.Antenna[]) => {
  jest
    .mocked(api)
    .mockReturnValue({ service: () => ({ listAntennas: async () => ({ antennas }) }) } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <AntennasScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

test("an antenna says what it looks for and opens what it found; a new one is made on the web", async () => {
  await show([
    create(notes.AntennaSchema, {
      id: "a1",
      name: "ライブの話",
      source: notes.AntennaSource.FOLLOWING,
      keywords: [{ words: ["ライブ", "東京"] }, { words: ["フェス"] }],
    }),
  ]);
  expect(await screen.findByText("ライブ + 東京 / フェス")).toBeOnTheScreen();
  expect(screen.getByText("フォロー中の人とともだち · まだ何も見つけてないよ")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("antenna-a1"));
  expect(router.push).toHaveBeenLastCalledWith("/notes/antenna/a1");
  await fireEvent.press(screen.getByTestId("antennas-new"));
  expect(router.push).toHaveBeenLastCalledWith(
    `/web?path=${encodeURIComponent("/notes/antennas")}`,
  );
});

test("without one it says so", async () => {
  await show([]);
  expect(await screen.findByText("まだアンテナがないよ")).toBeOnTheScreen();
});
