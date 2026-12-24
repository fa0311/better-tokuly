import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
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
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => true,
}));

const createAntenna = jest.fn();

const show = async (antennas: notes.Antenna[]) => {
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listAntennas: async () => ({ antennas }),
      listLists: async () => ({ lists: [] }),
      createAntenna,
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
        <AntennasScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

test("an antenna says what it looks for and opens what it found", async () => {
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
});

test("without one it says so", async () => {
  await show([]);
  expect(await screen.findByText("まだアンテナがないよ")).toBeOnTheScreen();
});

test("a new antenna is made with the form, which says what is missing, and opens", async () => {
  await show([]);
  await fireEvent.press(await screen.findByTestId("antennas-create"));
  await fireEvent.changeText(screen.getByTestId("antenna-name"), "ねこ");
  await fireEvent.press(screen.getByTestId("antenna-save"));
  // Everyone's notes are narrowed by a keyword.
  expect(screen.getByText("キーワードを1つ以上入れてね")).toBeOnTheScreen();
  expect(createAntenna).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByTestId("antenna-group-0"), "ねこ 写真");
  createAntenna.mockResolvedValue({ antenna: create(notes.AntennaSchema, { id: "a2" }) });
  await fireEvent.press(screen.getByTestId("antenna-save"));
  await waitFor(() => expect(router.push).toHaveBeenLastCalledWith("/notes/antenna/a2"));
  expect(createAntenna).toHaveBeenCalledWith({
    antenna: expect.objectContaining({
      name: "ねこ",
      keywords: [{ words: ["ねこ", "写真"] }],
      source: notes.AntennaSource.EVERYONE,
    }),
  });
});
