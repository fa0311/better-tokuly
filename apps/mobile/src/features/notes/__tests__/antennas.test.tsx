import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import "#/lib/i18n";
import { titleOfHeader } from "#/testing/header";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { AntennaScreen } from "../antenna-screen";
import { AntennasScreen } from "../antennas-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
}));
// The antenna's page is its card here: the notes under it are the timeline's own tests.
jest.mock("../timeline", () => ({ Timeline: ({ header }: { header: unknown }) => header }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => true,
}));

const createAntenna = jest.fn();
const updateAntenna = jest.fn();
const deleteAntenna = jest.fn();

const show = async (antennas: notes.Antenna[], page = <AntennasScreen />) => {
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listAntennas: async () => ({ antennas }),
      getAntenna: async () => ({ antenna: antennas[0] }),
      listLists: async () => ({ lists: [{ id: "l1", name: "バンド仲間" }] }),
      createAntenna,
      updateAntenna,
      deleteAntenna,
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{page}</QueryClientProvider>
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
  await fireEvent.press(await screen.findByTestId("fill-antenna"));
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

const live = () =>
  create(notes.AntennaSchema, {
    id: "a1",
    name: "ライブの話",
    source: notes.AntennaSource.EVERYONE,
    keywords: [{ words: ["ライブ"] }],
  });

test("an antenna's page has its name for a title, and its card says what it listens for", async () => {
  await show([live()], <AntennaScreen antennaId="a1" />);
  expect(await screen.findByText("ライブ")).toBeOnTheScreen();
  expect(titleOfHeader()).toBe("ライブの話");
  expect(screen.queryByText("ライブの話")).toBeNull();
});

test("changing an antenna starts from what it is, and its page shows what was saved", async () => {
  await show([live()], <AntennaScreen antennaId="a1" />);
  await fireEvent.press(await screen.findByTestId("antenna-menu"));
  await fireEvent.press(screen.getByTestId("sheet-edit"));
  expect(screen.getByTestId("antenna-name")).toHaveProp("value", "ライブの話");
  await fireEvent.changeText(screen.getByTestId("antenna-name"), "バンドの話");
  await fireEvent.press(screen.getByText("リストのメンバー"));
  await fireEvent.press(await screen.findByText("バンド仲間"));
  updateAntenna.mockResolvedValue({
    antenna: create(notes.AntennaSchema, { ...live(), name: "バンドの話" }),
  });
  await fireEvent.press(screen.getByTestId("antenna-save"));
  await waitFor(() => expect(titleOfHeader()).toBe("バンドの話"));
  expect(updateAntenna).toHaveBeenCalledWith({
    antennaId: "a1",
    antenna: expect.objectContaining({
      name: "バンドの話",
      source: notes.AntennaSource.LIST,
      listId: "l1",
      keywords: [{ words: ["ライブ"] }],
    }),
  });
  await waitFor(() => expect(screen.queryByTestId("antenna-editor")).toBeNull());
});

test("deleting an antenna asks first, then leaves its page", async () => {
  deleteAntenna.mockResolvedValue({});
  await show([live()], <AntennaScreen antennaId="a1" />);
  const askToDelete = async () => {
    await fireEvent.press(await screen.findByTestId("antenna-menu"));
    await fireEvent.press(screen.getByTestId("sheet-delete"));
  };
  await askToDelete();
  await answerNextConfirm(false);
  expect(deleteAntenna).not.toHaveBeenCalled();
  await askToDelete();
  await answerNextConfirm(true);
  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(deleteAntenna).toHaveBeenCalledWith({ antennaId: "a1" });
});
