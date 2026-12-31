import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { HighlightEditorScreen } from "../highlight-editor-screen";
import { HighlightPickerSheet, ProfileHighlights } from "../highlights";
import { HighlightsScreen } from "../highlights-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
}));

const me = { id: "me", handle: "me", displayName: "わたし" };
const summer = create(notes.HighlightSchema, { id: "h1", title: "夏休み", storyCount: 2 });
const story = (id: string) =>
  create(notes.StorySchema, {
    id,
    title: `記憶${id}`,
    items: [
      {
        content: { case: "media" as const, value: { image: { url: `https://media/${id}.webp` } } },
      },
    ],
  });

/** A read that fails until `back()`: the connection is gone, then there again. */
function broken<T>(answer: T) {
  let gone = true;
  return {
    back: () => {
      gone = false;
    },
    read: async () => {
      if (gone) throw new Error("offline");
      return answer;
    },
  };
}

/**
 * The story service of someone with `highlights` and three kept stories; what it was sent.
 * `switchFirst`: every write is answered only after the person switched to another account.
 */
function serve(
  highlights: notes.Highlight[],
  options: { switchFirst?: boolean; list?: () => Promise<object> } = {},
) {
  let switched = false;
  const sent: unknown[] = [];
  const write = (name: string) => async (request: object) => {
    sent.push({ [name]: request });
    if (options.switchFirst) switched = true;
    return {};
  };
  const client = {
    service: () => ({
      listHighlights: options.list ?? (async () => ({ highlights })),
      getHighlight: async () => ({ highlight: summer, stories: [story("a")] }),
      listArchivedStories: async () => ({
        stories: [story("a"), story("b"), story("c")],
        page: { nextCursor: "" },
      }),
      createHighlight: write("create"),
      updateHighlight: write("update"),
      deleteHighlight: write("delete"),
      reorderHighlights: write("reorder"),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: me } as never },
  });
  return sent;
}

async function show(ui: React.ReactElement) {
  const client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </SafeAreaProvider>,
  );
  return client;
}

afterEach(() => jest.clearAllMocks());

describe("highlights on a profile", () => {
  it("shows nothing on someone else's profile without highlights", async () => {
    serve([]);
    await show(<ProfileHighlights user={me as never} isSelf={false} />);
    await waitFor(() => expect(screen.queryByTestId("highlights")).toBeNull());
  });

  it("leaves somebody else's out when they cannot be read, also once the connection is back", async () => {
    const list = broken({ highlights: [summer] });
    serve([], { list: list.read });
    const client = await show(<ProfileHighlights user={me as never} isSelf={false} />);
    await waitFor(() => expect(client.isFetching()).toBe(0));
    // The query tells the screen a task later than it knows itself: the failure is drawn before the next read.
    await act(() => new Promise((told) => setTimeout(told, 0)));
    expect(screen.queryByTestId("highlights")).toBeNull();
    list.back();
    await act(() => client.refetchQueries());
    expect(client.getQueryCache().getAll()[0]?.state.data).toBeDefined();
    expect(screen.queryByTestId("highlights")).toBeNull();
  });

  it("says on one's own that they could not be read, and shows them once they can", async () => {
    const list = broken({ highlights: [summer] });
    serve([], { list: list.read });
    const client = await show(<ProfileHighlights user={me as never} isSelf />);
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(screen.getByTestId("highlights")).toBeOnTheScreen();
    list.back();
    await act(() => client.refetchQueries());
    expect(await screen.findByTestId("highlight-h1")).toBeOnTheScreen();
  });

  it("plays a highlight on a tap, and offers the owner a new one and 編集", async () => {
    serve([summer]);
    await show(<ProfileHighlights user={me as never} isSelf />);
    await fireEvent.press(await screen.findByTestId("highlight-h1"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/stories/highlight/[highlightId]",
      params: { highlightId: "h1" },
    });
    await fireEvent.press(screen.getByTestId("highlight-new"));
    expect(router.push).toHaveBeenCalledWith("/stories/highlights/edit");
    await fireEvent.press(screen.getByTestId("highlight-manage"));
    expect(router.push).toHaveBeenCalledWith("/stories/highlights");
  });
});

describe("the highlight editor", () => {
  it("creates a highlight of the ticked stories, in the order they were ticked", async () => {
    const sent = serve([]);
    await show(<HighlightEditorScreen />);
    await fireEvent.press(await screen.findByTestId("highlight-story-c"));
    await fireEvent.press(screen.getByTestId("highlight-story-a"));
    // No name yet: nothing is saved, and the field says so.
    await fireEvent.press(screen.getByTestId("highlight-save"));
    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(sent).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("highlight-name"), " 夏休み ");
    await fireEvent.press(screen.getByTestId("highlight-save"));
    await waitFor(() =>
      expect(sent).toEqual([{ create: { title: "夏休み", storyIds: ["c", "a"] } }]),
    );
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(said).toHaveBeenCalledWith("ハイライトをつくったよ！");
  });

  it("opens an existing highlight with its name and stories, and saves the change", async () => {
    const sent = serve([summer]);
    await show(<HighlightEditorScreen highlightId="h1" />);
    await waitFor(() => expect(screen.getByTestId("highlight-name").props.value).toBe("夏休み"));
    await fireEvent.press(await screen.findByTestId("highlight-story-b"));
    await fireEvent.press(screen.getByTestId("highlight-save"));
    await waitFor(() =>
      expect(sent).toEqual([
        { update: { highlightId: "h1", title: "夏休み", storyIds: ["a", "b"] } },
      ]),
    );
  });

  it("says nothing to the next account when the save is answered after a switch", async () => {
    serve([], { switchFirst: true });
    await show(<HighlightEditorScreen storyId="a" />);
    const first = await screen.findByTestId("highlight-name");
    await firstChange(() => fireEvent.changeText(first, "夏休み"));
    await fireEvent.press(screen.getByTestId("highlight-save"));
    await waitFor(() => expect(screen.getByTestId("highlight-save")).not.toBeDisabled());
    expect(said).not.toHaveBeenCalled();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe("the viewer's own highlights", () => {
  it("deletes one once asked", async () => {
    const sent = serve([summer]);
    await show(<HighlightsScreen />);
    await fireEvent.press(await screen.findByTestId("highlight-delete-h1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual([{ delete: { highlightId: "h1" } }]));
    await waitFor(() => expect(said).toHaveBeenCalledWith("ハイライトを削除したよ"));
  });

  it("opens the editor for one", async () => {
    serve([summer]);
    await show(<HighlightsScreen />);
    await fireEvent.press(await screen.findByTestId("highlight-edit-h1"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/stories/highlights/edit",
      params: { highlightId: "h1" },
    });
  });
});

describe("adding a story to a highlight", () => {
  it("adds it after the stories already there", async () => {
    const sent = serve([summer]);
    const onClose = jest.fn();
    await show(<HighlightPickerSheet storyId="b" visible onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("highlight-picker-h1"));
    await waitFor(() =>
      expect(sent).toEqual([
        { update: { highlightId: "h1", title: "夏休み", storyIds: ["a", "b"] } },
      ]),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(said).toHaveBeenCalledWith("ハイライトに追加したよ！");
  });

  it("says so when the story is already in it, without writing", async () => {
    const sent = serve([summer]);
    await show(<HighlightPickerSheet storyId="a" visible onClose={() => {}} />);
    await fireEvent.press(await screen.findByTestId("highlight-picker-h1"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("もうこのハイライトに入ってるよ"));
    expect(sent).toEqual([]);
  });

  it("makes a new highlight from the story", async () => {
    serve([]);
    await show(<HighlightPickerSheet storyId="b" visible onClose={() => {}} />);
    await fireEvent.press(await screen.findByTestId("highlight-picker-new"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/stories/highlights/edit",
      params: { storyId: "b" },
    });
  });
});
