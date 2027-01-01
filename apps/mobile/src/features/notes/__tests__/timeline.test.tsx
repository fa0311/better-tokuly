import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement, notes } from "@tokuly/api";
import { hintTimelines } from "@tokuly/core/notes/hints";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { markNoteDeleted } from "../data";
import { Timeline } from "../timeline";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
// The connection is the edge: cards follow their note's topic on it.
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));

const entry = (id: string, text: string) =>
  create(notes.TimelineEntrySchema, {
    note: create(notes.NoteSchema, {
      id,
      text,
      author: { id: `author-${id}`, handle: "alice", displayName: "Alice" },
    }),
  });

describe("Timeline", () => {
  it("has its header from the start: while the notes are read, and when they could not be", async () => {
    let refuse: (error: Error) => void = () => {};
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getHomeTimeline: () => new Promise((_, reject) => (refuse = reject)),
      }),
    } as never);
    await render(
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <Timeline
          source={{ kind: "home" }}
          header={<Text>記憶の列</Text>}
          empty={<Text>まだないよ</Text>}
        />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("timeline-loading")).toBeOnTheScreen();
    expect(screen.getByText("記憶の列")).toBeOnTheScreen();
    await act(async () => refuse(new Error("down")));
    await waitFor(() => expect(screen.queryByTestId("timeline-loading")).toBeNull());
    expect(screen.getByText("記憶の列")).toBeOnTheScreen();
  });

  it("keeps what is on screen until asked, then puts the new notes on top", async () => {
    let home = [entry("a", "さいしょのノート")];
    let reads = 0;
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getHomeTimeline: async () => {
          reads += 1;
          return { entries: home, page: { nextCursor: "" } };
        },
        recordNoteViews: async () => ({}),
      }),
    } as never);
    const queryClient = testQueryClient();
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <Timeline source={{ kind: "home" }} empty={<Text>まだないよ</Text>} />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    expect(await screen.findByText("さいしょのノート")).toBeOnTheScreen();

    // A friend posted: the hint reads the newest page, and a pill says so.
    home = [entry("b", "あたらしいノート"), ...home];
    // Hints come in bursts (every count that moves is one): they lead to one look.
    await act(async () => {
      for (let hint = 0; hint < 5; hint++) hintTimelines();
    });
    const pill = await screen.findByTestId("timeline-new");
    expect(reads).toBe(2);
    expect(screen.getByText("新しいノート 1件")).toBeOnTheScreen();
    expect(screen.queryByText("あたらしいノート")).not.toBeOnTheScreen();
    await fireEvent.press(pill);
    expect(await screen.findByText("あたらしいノート")).toBeOnTheScreen();

    // A note deleted elsewhere leaves the list without the pages being read again.
    await act(async () => markNoteDeleted(queryClient, "a"));
    await waitFor(() => expect(screen.queryByText("さいしょのノート")).not.toBeOnTheScreen());
  });

  it("shows a note once the reactions to it are known: its row of them comes with it", async () => {
    let answer: (found: unknown) => void = () => {};
    let asked = false;
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getHomeTimeline: async () => ({
          entries: [entry("a", "さいしょのノート")],
          page: { nextCursor: "" },
        }),
        batchGetEngagement: () =>
          new Promise((resolve) => {
            asked = true;
            answer = resolve;
          }),
        recordNoteViews: async () => ({}),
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
          <Timeline source={{ kind: "home" }} empty={<Text>まだないよ</Text>} />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    await waitFor(() => expect(asked).toBe(true));
    expect(screen.getByTestId("timeline-loading")).toBeOnTheScreen();
    await act(async () =>
      answer({
        engagements: [
          create(engagement.SubjectEngagementSchema, {
            subject: { type: common.SubjectType.NOTE, id: "a" },
            requestedId: "a",
            reactions: { emojiCounts: [{ emoji: "🎉", count: 1n }], emojiTotal: 1n },
          }),
        ],
      }),
    );
    expect(await screen.findByText("さいしょのノート")).toBeOnTheScreen();
    expect(screen.getByLabelText(/🎉/)).toBeOnTheScreen();
  });
});
