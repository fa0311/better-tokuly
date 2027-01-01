import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { hintTimelines } from "@tokuly/core/notes/hints";
import { StyleSheet, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { Timeline } from "../timeline";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual<object>("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
// Every note, and what is above the first, is 100 high, in a window of 900.
jest.mock("@shopify/flash-list/dist/recyclerview/utils/measureLayout", () => {
  const box = (y: number, height: number) => () => ({ x: 0, y, width: 400, height });
  return {
    ...jest.requireActual("@shopify/flash-list/dist/recyclerview/utils/measureLayout"),
    measureParentSize: box(0, 900),
    measureFirstChildLayout: box(100, 900),
    measureItemLayout: box(0, 100),
  };
});

const entry = (id: string, author: string) =>
  create(notes.TimelineEntrySchema, {
    note: create(notes.NoteSchema, {
      id,
      text: id,
      author: { id: author, handle: author, displayName: author },
    }),
  });

/** Whether the list holds what is read in its place: only then it has what it moves itself by. */
const holds = () =>
  screen.container.queryAll(({ props }) => StyleSheet.flatten(props.style)?.top >= 1_000_000)
    .length > 0;
const scrollTo = (y: number) =>
  act(async () =>
    fireEvent.scroll(screen.getByText("note 1"), {
      nativeEvent: {
        contentOffset: { x: 0, y },
        contentSize: { width: 400, height: 4100 },
        layoutMeasurement: { width: 400, height: 900 },
      },
    }),
  );

it("shows a note of one's own from another device where the list begins, and moves nothing further down", async () => {
  let home = Array.from({ length: 40 }, (_, at) => entry(`note ${at}`, "friend"));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getHomeTimeline: async () => ({ entries: home, page: { nextCursor: "" } }),
      recordNoteViews: async () => ({}),
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 400, height: 900 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <Timeline
          source={{ kind: "home" }}
          header={<Text>記憶の列</Text>}
          empty={<Text>まだないよ</Text>}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByText("note 1");
  // What is above the first note is still in view: it is the start.
  await scrollTo(60);
  home = [entry("mine", "me"), ...home];
  await act(async () => hintTimelines());
  expect(await screen.findByText("mine")).toBeOnTheScreen();
  expect(holds()).toBe(false);
  await scrollTo(400);
  expect(holds()).toBe(true);
});
