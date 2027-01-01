import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import {
  Code,
  ConnectError,
  common,
  create,
  engagement,
  media,
  moments,
  notes,
  social,
} from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import { momentKeys, vlogKeys } from "@tokuly/core/moments/keys";
import { storyKeys } from "@tokuly/core/stories";
import { router, useIsFocused } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConfirmHost } from "#/components/confirm";
import { STAGE_SCREEN } from "#/components/stage";
import { replyInChat } from "#/features/chat/reply";
import { forgetEmojiUses } from "#/features/emoji/data";
import { openTab } from "#/features/navigation/tabs-under";
import { clearDrafts, useDrafts } from "#/features/session/drafts";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { storiesGone } from "../gone";
import screens from "../screens";
import {
  ArchivedStoryViewerScreen,
  HighlightViewerScreen,
  LinkedStoryViewerScreen,
  StoryViewerScreen,
} from "../viewer-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() },
  useIsFocused: jest.fn(() => true),
}));
jest.mock("#/features/navigation/tabs-under", () => ({
  ...jest.requireActual<object>("#/features/navigation/tabs-under"),
  openTab: jest.fn(),
}));
jest.mock("#/features/chat/reply", () => ({ replyInChat: jest.fn(async () => true) }));
// The video player is the edge: an empty one, as on Android, reports that it ended.
const mockListeners = new Set<(payload: { status: string }) => void>();
const mockEnds = new Set<() => void>();
const mockPlayer = {
  status: "idle",
  addListener: (event: string, listener: (payload: { status: string }) => void) => {
    if (event === "statusChange") mockListeners.add(listener);
    if (event === "playToEnd") mockEnds.add(listener as () => void);
    return {
      remove: () => {
        mockListeners.delete(listener);
        mockEnds.delete(listener as () => void);
      },
    };
  },
  replaceAsync: jest.fn(async () => {}),
  play: jest.fn(),
  pause: jest.fn(),
  duration: 0,
  currentTime: 0,
};
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View),
    useVideoPlayer: () => mockPlayer,
  };
});

// Gestures run natively; here they are plain views.
jest.mock("react-native-gesture-handler", () => {
  const chain: object = new Proxy({}, { get: () => () => chain });
  return {
    Gesture: new Proxy({}, { get: () => () => chain }),
    GestureDetector: ({ children }: { children: unknown }) => children,
  };
});

const markStoryViewed = jest.fn(async () => ({}));

/** The other parts of the row are read, and nobody posted a moment or a vlog. */
function nothingElse(queryClient: QueryClient) {
  queryClient.setQueryData(storyKeys.tray, []);
  queryClient.setQueryData(momentKeys.today, create(moments.GetTodayResponseSchema));
  queryClient.setQueryData(momentKeys.friends, pages({ moments: [] }));
  queryClient.setQueryData(vlogKeys.friends, pages({ vlogs: [] }));
  queryClient.setQueryDefaults(vlogKeys.days, { initialData: [] });
}
const pages = <T,>(page: T) => ({ pages: [page], pageParams: [""] });

function setUp() {
  jest.mocked(api).mockReturnValue({ service: () => ({ markStoryViewed }) } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } as never },
  });
  const queryClient = testQueryClient();
  nothingElse(queryClient);
  queryClient.setQueryData(storyKeys.tray, [
    create(notes.StoryReelSchema, {
      user: { id: "friend", displayName: "Aoi" },
      hasUnseen: true,
      stories: [
        {
          id: "s1",
          title: "maestro day",
          owner: { id: "friend" },
          items: [
            { content: { case: "media", value: { image: { url: "https://media/s1.webp" } } } },
          ],
        },
      ],
    }),
  ]);
  // A friend who takes messages: a reply is one.
  queryClient.setQueryData(mapKeys.friends, [
    create(social.FriendSchema, { user: { id: "friend" }, reach: { messages: true } }),
  ]);
  return queryClient;
}

const frame = (ui: React.ReactElement, queryClient = testQueryClient()) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 320, height: 640 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  </SafeAreaProvider>
);

// A pick is reported as used a moment later: not after the test.
afterEach(forgetEmojiUses);

describe("StoryViewerScreen", () => {
  afterEach(() => jest.clearAllMocks());

  it("shows a friend's photo story and marks it watched once the picture is up", async () => {
    const queryClient = setUp();
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <StoryViewerScreen userId="friend" />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    expect(screen.getByTestId("story-viewer")).toBeOnTheScreen();
    expect(screen.getByText("maestro day")).toBeOnTheScreen();
    expect(markStoryViewed).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId("story-picture"), "load", { nativeEvent: { source: {} } });
    await waitFor(() => expect(markStoryViewed).toHaveBeenCalledWith({ storyId: "s1" }));
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByTestId("story-viewer")).toBeOnTheScreen();
  });

  const kept = (id: string, owner = "me") => ({
    id,
    title: `記憶${id}`,
    owner: { id: owner, displayName: "Aoi" },
    items: [
      {
        content: { case: "media" as const, value: { image: { url: `https://media/${id}.webp` } } },
      },
    ],
  });

  it("begins the bar of each piece from nothing", async () => {
    const film = (name: string) => ({
      content: {
        case: "media" as const,
        value: {
          kind: media.AssetKind.VIDEO,
          video: { mp4Url: `https://media/${name}.mp4` },
        },
      },
    });
    const queryClient = setUp();
    queryClient.setQueryData(storyKeys.tray, [
      create(notes.StoryReelSchema, {
        user: { id: "friend" },
        stories: [{ id: "s1", owner: { id: "friend" }, items: [film("1"), film("2")] }],
      }),
    ]);
    const viewer = () => frame(<StoryViewerScreen userId="friend" />, queryClient);
    await render(viewer());
    const bar = () => screen.getByTestId("story-bar");
    expect(bar()).toHaveStyle({ width: "0%" });
    Object.assign(mockPlayer, { duration: 10, currentTime: 6 });
    await waitFor(async () => {
      await screen.rerender(viewer());
      expect(bar()).toHaveStyle({ width: "60%" });
    });
    mockPlayer.currentTime = 0;
    await act(async () => {
      for (const ended of mockEnds) ended();
    });
    expect(bar()).toHaveStyle({ width: "0%" });
    mockPlayer.duration = 0;
  });

  it("says that a story's film did not come, and is watched once another try brings it", async () => {
    const queryClient = setUp();
    queryClient.setQueryData(storyKeys.tray, [
      create(notes.StoryReelSchema, {
        user: { id: "friend", displayName: "Aoi" },
        hasUnseen: true,
        stories: [
          {
            id: "s1",
            owner: { id: "friend" },
            items: [
              {
                content: {
                  case: "media",
                  value: {
                    kind: media.AssetKind.VIDEO,
                    video: { mp4Url: "https://media/s1.mp4" },
                  },
                },
              },
            ],
          },
        ],
      }),
    ]);
    const now = (status: string) =>
      act(async () => {
        for (const listener of mockListeners) listener({ status });
      });
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    await now("error");
    expect(screen.getByText("動画を読み込めなかったよ")).toBeOnTheScreen();
    expect(markStoryViewed).not.toHaveBeenCalled();
    expect(mockPlayer.play).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("viewer-retry"));
    expect(screen.getByTestId("viewer-retry")).toBeBusy();
    expect(mockPlayer.replaceAsync).toHaveBeenCalledWith("https://media/s1.mp4");
    await now("readyToPlay");
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    expect(mockPlayer.play).toHaveBeenCalled();
    await waitFor(() => expect(markStoryViewed).toHaveBeenCalledWith({ storyId: "s1" }));
  });

  it("says that a story's photo did not come, and is watched once another try brings it", async () => {
    const queryClient = setUp();
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    await fireEvent(screen.getByTestId("story-picture"), "error", { nativeEvent: {} });
    expect(screen.getByText("写真を読み込めなかったよ")).toBeOnTheScreen();
    expect(markStoryViewed).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("viewer-retry"));
    expect(screen.getByTestId("viewer-retry")).toBeBusy();
    await fireEvent(screen.getByTestId("story-picture"), "load", { nativeEvent: { source: {} } });
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    await waitFor(() => expect(markStoryViewed).toHaveBeenCalledWith({ storyId: "s1" }));
  });

  it("plays nobody's after them when it was opened on the person, and waits for no row", async () => {
    const queryClient = setUp();
    queryClient.removeQueries({ queryKey: storyKeys.tray });
    queryClient.setQueryData(storyKeys.user("friend"), [
      create(notes.StorySchema, kept("1", "friend")),
    ]);
    await render(frame(<StoryViewerScreen userId="friend" alone />, queryClient));
    expect(screen.getByText("記憶1")).toBeOnTheScreen();
  });

  it("reacts with any emoji from the picker, and lights it in the row", async () => {
    const queryClient = setUp();
    const reactToStory = jest.fn(async () => ({}));
    jest.mocked(api).mockReturnValue({
      service: () => ({
        markStoryViewed,
        reactToStory,
        getDeck: async () => ({ items: [] }),
        listRecentEmoji: async () => ({ items: [] }),
      }),
    } as never);
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    expect(screen.getAllByTestId("scrim")).toHaveLength(2);
    await fireEvent.press(screen.getByTestId("react-more"));
    await fireEvent.changeText(await screen.findByTestId("emoji-search"), "すし");
    await fireEvent.press(await screen.findByTestId("emoji-🍣"));
    expect(reactToStory).toHaveBeenCalledWith({ storyId: "s1", emoji: "🍣" });
    // What the viewer gave is in the row, lit, to take back with a tap.
    await waitFor(() =>
      expect(screen.getByTestId("react-🍣").props.accessibilityState.selected).toBe(true),
    );
    const burst = () => screen.queryByTestId("story-burst", { includeHiddenElements: true });
    expect(burst()).not.toBeNull();
    expect(
      within(burst()!).getAllByText("🍣", { includeHiddenElements: true }).length,
    ).toBeGreaterThan(4);
  });

  it("answers in words, as a message to its owner that says what it answers", async () => {
    const queryClient = setUp();
    jest.mocked(replyInChat).mockRejectedValueOnce(new Error("down"));
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    const field = screen.getByTestId("composer-input");
    await fireEvent.changeText(field, " いいね ");
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(replyInChat).toHaveBeenLastCalledWith(queryClient, "friend", {
      key: "stories:viewer.replyToTitled",
      values: { title: "maestro day", text: "いいね" },
    });
    // It did not go: the words are still there to send again.
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    expect(field.props.value).toBe("いいね");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    expect(screen.getByTestId("composer-input").props.value).toBe("");
    // Nothing was written (another account took over first): nothing is said to be sent.
    jest.mocked(replyInChat).mockResolvedValueOnce(false);
    await fireEvent.changeText(screen.getByTestId("composer-input"), "またね");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(replyInChat).toHaveBeenCalledTimes(3));
    expect(said).toHaveBeenCalledTimes(2);
  });

  it("keeps what is typed under a story from the first key, for when it is opened again", async () => {
    clearDrafts();
    await render(frame(<StoryViewerScreen userId="friend" />, setUp()));
    await fireEvent.changeText(screen.getByTestId("composer-input"), "まだとちゅう");
    expect(useDrafts.getState().texts).toEqual({ "story:s1": "まだとちゅう" });
    await screen.unmount();
    await render(frame(<StoryViewerScreen userId="friend" />, setUp()));
    expect(screen.getByTestId("composer-input")).toHaveDisplayValue("まだとちゅう");
    await fireEvent.changeText(screen.getByTestId("composer-input"), "");
    expect(useDrafts.getState().texts).toEqual({});
  });

  it("offers no reply to a friend who takes no messages", async () => {
    const queryClient = setUp();
    queryClient.setQueryData(mapKeys.friends, [
      create(social.FriendSchema, { user: { id: "friend" }, reach: { messages: false } }),
    ]);
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    expect(screen.getByTestId("story-viewer")).toBeOnTheScreen();
    expect(screen.queryByTestId("composer-input")).toBeNull();
  });

  it("offers to report someone else's story", async () => {
    const queryClient = setUp();
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    await fireEvent.press(screen.getByTestId("story-menu"));
    expect(await screen.findByText("通報する")).toBeOnTheScreen();
    expect(screen.queryByText("記憶を削除")).toBeNull();
  });

  it("opens one of the viewer's kept stories from the archive, on that story", async () => {
    setUp();
    jest.mocked(api).mockReturnValue({
      service: () => ({
        markStoryViewed,
        listArchivedStories: async () => ({
          stories: [create(notes.StorySchema, kept("new")), create(notes.StorySchema, kept("old"))],
          page: { nextCursor: "" },
        }),
      }),
    } as never);
    await render(frame(<ArchivedStoryViewerScreen storyId="old" date="" />));
    expect(await screen.findByText("記憶old")).toBeOnTheScreen();
    // Its own story: it can go into a highlight from the menu.
    await fireEvent.press(screen.getByTestId("story-menu"));
    expect(await screen.findByText("ハイライトに追加")).toBeOnTheScreen();
  });

  describe("asked whether to delete", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());
    /** Longer than a photo is shown. */
    const aWhile = () => act(async () => jest.advanceTimersByTime(20_000));
    /** The viewer's only story plays, and its menu's `item` was answered with yes. */
    const taken = async (screenOf: React.ReactElement, item: string) => {
      const answer = Promise.withResolvers<object>();
      const take = jest.fn(() => answer.promise);
      setUp();
      const stories = [create(notes.StorySchema, kept("a"))];
      jest.mocked(api).mockReturnValue({
        service: () => ({
          markStoryViewed,
          listArchivedStories: async () => ({ stories, page: { nextCursor: "" } }),
          getHighlight: async () => ({
            highlight: create(notes.HighlightSchema, { id: "h1", title: "夏休み" }),
            stories,
          }),
          listHighlights: async () => ({ highlights: [] }),
          deleteStory: take,
          deleteHighlight: take,
        }),
      } as never);
      await render(
        frame(
          <>
            {screenOf}
            <ConfirmHost />
          </>,
        ),
      );
      await fireEvent(await screen.findByTestId("story-picture"), "load", {
        nativeEvent: { source: {} },
      });
      await fireEvent.press(screen.getByTestId("story-menu"));
      await fireEvent.press(await screen.findByText(item));
      // The story waits under the question.
      await aWhile();
      await fireEvent.press(await screen.findByTestId("confirm-ok"));
      return { answer, take };
    };
    const story = () => taken(<ArchivedStoryViewerScreen storyId="a" date="" />, "記憶を削除");

    it("keeps the question, busy, and the story under it until the answer", async () => {
      const { answer, take } = await story();
      await aWhile();
      expect(screen.getByTestId("confirm-ok")).toBeBusy();
      expect(take).toHaveBeenCalledTimes(1);
      expect(take).toHaveBeenCalledWith({ storyId: "a" });
      expect(router.back).not.toHaveBeenCalled();
      expect(said).not.toHaveBeenCalled();
      await act(async () => answer.resolve({}));
      expect(screen.queryByTestId("confirm-ok")).toBeNull();
      expect(said).toHaveBeenCalledWith("記憶を削除したよ");
      // It was the last one.
      expect(router.back).toHaveBeenCalledTimes(1);
    });

    it("says a refusal over the question, and the story goes on once that is left", async () => {
      const { answer } = await story();
      await act(async () => answer.reject(new ConnectError("no", Code.Unavailable)));
      expect(said).toHaveBeenCalledTimes(1);
      await aWhile();
      expect(router.back).not.toHaveBeenCalled();
      await fireEvent.press(screen.getByTestId("confirm-cancel"));
      expect(screen.queryByTestId("confirm-ok")).toBeNull();
      expect(screen.getByText("記憶a")).toBeOnTheScreen();
      expect(router.back).not.toHaveBeenCalled();
      await aWhile();
      expect(router.back).toHaveBeenCalled();
    });

    it("leaves a highlight only once the server took it", async () => {
      const { answer, take } = await taken(
        <HighlightViewerScreen highlightId="h1" />,
        "ハイライトを削除",
      );
      await aWhile();
      expect(take).toHaveBeenCalledWith({ highlightId: "h1" });
      expect(screen.getByTestId("confirm-ok")).toBeBusy();
      expect(router.back).not.toHaveBeenCalled();
      await act(async () => answer.resolve({}));
      expect(router.back).toHaveBeenCalledTimes(1);
    });
  });

  it("plays a highlight under its title, and lets its owner edit or delete it", async () => {
    setUp();
    jest.mocked(api).mockReturnValue({
      service: () => ({
        markStoryViewed,
        getHighlight: async () => ({
          highlight: create(notes.HighlightSchema, { id: "h1", title: "夏休み" }),
          stories: [create(notes.StorySchema, kept("a"))],
        }),
      }),
    } as never);
    await render(frame(<HighlightViewerScreen highlightId="h1" />));
    expect(await screen.findByTestId("story-highlight-title")).toHaveTextContent("夏休み");
    await fireEvent.press(screen.getByTestId("story-menu"));
    expect(await screen.findByText("ハイライトを編集")).toBeOnTheScreen();
    expect(screen.getByText("ハイライトを削除")).toBeOnTheScreen();
    expect(screen.queryByText("ハイライトに追加")).toBeNull();
  });

  it.each([
    [
      "the archive",
      <ArchivedStoryViewerScreen key="a" storyId="a" date="" />,
      "stories/archive/[storyId]",
    ],
    [
      "a highlight",
      <HighlightViewerScreen key="h" highlightId="h1" />,
      "stories/highlight/[highlightId]",
    ],
  ])("is on the player's own ground while %s is on its way", async (_, opened, route) => {
    setUp();
    const onItsWay = () => new Promise(() => {});
    jest.mocked(api).mockReturnValue({
      service: () => ({ listArchivedStories: onItsWay, getHighlight: onItsWay }),
    } as never);
    await render(frame(opened));
    expect(screen.getByTestId("story-opening")).toBeOnTheScreen();
    expect(screens.find(({ name }) => name === route)?.options()).toMatchObject(STAGE_SCREEN);
    await fireEvent.press(screen.getByTestId("story-close"));
    expect(router.back).toHaveBeenCalled();
  });

  it.each([
    ["somebody's stories", <StoryViewerScreen key="s" userId="stranger" />],
    ["the archive", <ArchivedStoryViewerScreen key="a" storyId="a" date="" />],
    ["a highlight", <HighlightViewerScreen key="h" highlightId="h1" />],
  ])("can be closed where %s could not be read", async (_, opened) => {
    setUp();
    const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
    nothingElse(queryClient);
    const fails = async () => {
      throw new ConnectError("off", Code.Unavailable);
    };
    jest.mocked(api).mockReturnValue({
      service: () =>
        new Proxy({}, { get: (_target, name) => (name === "then" ? undefined : fails) }),
    } as never);
    await render(frame(opened, queryClient));
    await screen.findByText("もう一度");
    await fireEvent.press(screen.getByTestId("story-close"));
    expect(router.back).toHaveBeenCalled();
  });

  it("leaves a highlight that has nothing left to show", async () => {
    setUp();
    jest.mocked(api).mockReturnValue({
      service: () => ({ getHighlight: async () => ({ stories: [] }) }),
    } as never);
    await render(frame(<HighlightViewerScreen highlightId="gone" />));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });
});

describe("a thing in a story", () => {
  afterEach(() => jest.clearAllMocks());
  const URL = "https://tokuly.test/notes/n1";
  const open = async (available: boolean) => {
    const queryClient = setUp();
    queryClient.setQueryData(storyKeys.tray, [
      create(notes.StoryReelSchema, {
        user: { id: "friend", displayName: "Aoi" },
        stories: [
          {
            id: "t1",
            owner: { id: "friend" },
            items: [{ content: { case: "thingUrl", value: URL }, caption: "みて！" }],
          },
        ],
      }),
    ]);
    const target = create(engagement.LinkTargetSchema, {
      url: URL,
      subject: {
        subject: { type: common.SubjectType.NOTE, id: available ? "n1" : "" },
        available,
        title: available ? "はじめてのノート" : "",
      },
    });
    jest.mocked(api).mockReturnValue({
      service: () => ({ markStoryViewed, resolveLinks: async () => ({ targets: [target] }) }),
    } as never);
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
  };

  it("is its card, and opening it keeps the story under the page", async () => {
    await open(true);
    expect(await screen.findByText("はじめてのノート")).toBeOnTheScreen();
    expect(screen.getByText("みて！")).toBeOnTheScreen();
    await waitFor(() => expect(markStoryViewed).toHaveBeenCalledWith({ storyId: "t1" }));
    await fireEvent.press(screen.getByTestId("link-card"));
    expect(router.back).not.toHaveBeenCalled();
    expect(router.push).toHaveBeenCalled();
  });

  it("says only that it is not available to who may not see it, and the story plays on", async () => {
    await open(false);
    expect(await screen.findByTestId("link-card-unavailable")).toBeOnTheScreen();
    await waitFor(() => expect(markStoryViewed).toHaveBeenCalledWith({ storyId: "t1" }));
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe("LinkedStoryViewerScreen", () => {
  afterEach(() => jest.clearAllMocks());
  const open = async (getStory: () => Promise<unknown>) => {
    const queryClient = setUp();
    jest.mocked(api).mockReturnValue({ service: () => ({ markStoryViewed, getStory }) } as never);
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 320, height: 640 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <LinkedStoryViewerScreen storyId="s9" />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
  };

  it("is where a story's address leads, and the archive keeps its own", () => {
    expect(screenFor("/stories/s9")).toBe("/stories/s9");
    expect(screenFor("/stories/archive")).toBe("/lookback?kind=story");
  });

  it("plays the one story", async () => {
    await open(async () => ({
      story: create(notes.StorySchema, {
        id: "s9",
        title: "うみ",
        owner: { id: "me" },
        items: [{ content: { case: "media", value: { image: { url: "https://media/s9.webp" } } } }],
      }),
    }));
    await waitFor(() => expect(screen.getByText("うみ")).toBeOnTheScreen());
    expect(router.back).not.toHaveBeenCalled();
  });

  it("says that it is gone on its page, which leads to the notes and back", async () => {
    await open(() => Promise.reject(new ConnectError("no", Code.NotFound)));
    await fireEvent.press(await screen.findByTestId("story-to-notes"));
    expect(screen.getByTestId("gone")).toBeOnTheScreen();
    expect(openTab).toHaveBeenCalledWith("notes");
    expect(router.back).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("story-back"));
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(said).not.toHaveBeenCalled();
  });
});

describe("what a friend posted today", () => {
  const at = (minute: number) => ({ seconds: BigInt(minute * 60) });
  const marks = {
    markStoryViewed: jest.fn(async () => ({})),
    markMomentViewed: jest.fn(async () => ({})),
    markVlogViewed: jest.fn(async () => ({})),
  };
  const aMoment = (locked: boolean) =>
    create(moments.MomentSchema, {
      id: "m1",
      author: { id: "friend", displayName: "Aoi" },
      postedAt: at(5),
      locked,
      caption: locked ? "" : "放課後",
      back: {
        url: locked ? "" : "https://media/back.webp",
        thumbhash: "3OcRJYB4d3h/iIeHeEh3eIhw+j3A",
      },
      front: { url: locked ? "" : "https://media/front.webp" },
    });
  const show = async (moment: moments.Moment) => {
    const queryClient = setUp();
    jest.mocked(api).mockReturnValue({ service: () => marks } as never);
    queryClient.setQueryData(momentKeys.friends, pages({ moments: [moment] }));
    await render(frame(<StoryViewerScreen userId="friend" />, queryClient));
    await fireEvent(screen.getByTestId("story-picture"), "load", { nativeEvent: { source: {} } });
  };
  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("plays their moment after their story, and leads to its page", async () => {
    jest.useFakeTimers();
    await show(aMoment(false));
    expect(screen.getByText("maestro day")).toBeOnTheScreen();
    await act(async () => void (await jest.advanceTimersByTimeAsync(5_200)));
    expect(screen.getByText("放課後")).toBeOnTheScreen();
    expect(screen.getByTestId("viewer-kind")).toHaveTextContent(/いまの瞬間/);
    expect(marks.markMomentViewed).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId("story-picture"), "load", { nativeEvent: { source: {} } });
    expect(marks.markMomentViewed).toHaveBeenCalledWith({ momentId: "m1" });
    await fireEvent.press(screen.getByTestId("viewer-page"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/moments/friends/[momentId]",
      params: { momentId: "m1" },
    });
    // The moment waits under its page, and is there on the way back.
    jest.mocked(useIsFocused).mockReturnValue(false);
    await act(async () => storiesGone("nobody"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(20_000)));
    expect(router.back).not.toHaveBeenCalled();
    jest.mocked(useIsFocused).mockReturnValue(true);
    await act(async () => storiesGone("nobody"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(20_000)));
    expect(router.back).toHaveBeenCalled();
  });

  it("names their moment over its menu and where it is reported", async () => {
    jest.useFakeTimers();
    await show(aMoment(false));
    await act(async () => void (await jest.advanceTimersByTimeAsync(5_200)));
    await fireEvent.press(screen.getByTestId("story-menu"));
    expect(screen.getByText("Aoiさんの瞬間")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("通報する"));
    await act(async () => void (await jest.advanceTimersByTimeAsync(1_000)));
    expect(screen.getByText(/Aoiさんの瞬間/)).toBeOnTheScreen();
    expect(screen.queryByText(/さんの記憶/)).toBeNull();
  });

  it("closes once the person on screen is no longer a friend", async () => {
    await show(aMoment(false));
    await act(async () => storiesGone("somebody else"));
    expect(router.back).not.toHaveBeenCalled();
    await act(async () => storiesGone("friend"));
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it("says which of their moment's pictures did not come: it waits, and the other one may be looked at", async () => {
    jest.useFakeTimers();
    const event = () => ({ nativeEvent: { source: {} } });
    await show(aMoment(false));
    await act(async () => void (await jest.advanceTimersByTimeAsync(5_200)));
    await fireEvent(screen.getByTestId("moment-inset-picture"), "error", event());
    expect(screen.getByTestId("moment-inset-failed")).toBeOnTheScreen();
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    await fireEvent(screen.getByTestId("story-picture"), "error", event());
    expect(screen.getByText("写真を読み込めなかったよ")).toBeOnTheScreen();
    await act(async () => void (await jest.advanceTimersByTimeAsync(20_000)));
    expect(router.back).not.toHaveBeenCalled();
    expect(marks.markMomentViewed).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("moment-inset"));
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    expect(screen.queryByTestId("moment-inset-failed")).toBeNull();
    await fireEvent(screen.getByTestId("story-picture"), "error", event());
    await fireEvent.press(screen.getByTestId("viewer-retry"));
    await fireEvent(screen.getByTestId("story-picture"), "load", event());
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    expect(marks.markMomentViewed).toHaveBeenCalledWith({ momentId: "m1" });
  });

  it("says how to unlock one that is locked, and does not count it as watched", async () => {
    jest.useFakeTimers();
    await show(aMoment(true));
    await act(async () => void (await jest.advanceTimersByTimeAsync(5_200)));
    expect(screen.getByTestId("moment-locked")).toBeOnTheScreen();
    expect(screen.queryByTestId("viewer-page")).toBeNull();
    expect(screen.queryByTestId("story-menu")).toBeNull();
    expect(marks.markMomentViewed).not.toHaveBeenCalled();
  });
});
