import { clone } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import lifecycle from "../lifecycle";
import { WatchLiveScreen } from "../watch-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), replace: jest.fn() },
  useIsFocused: () => true,
}));
jest.mock("#/platform/device", () => ({ deviceId: async () => "install-1" }));
// The player is the device's.
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View, { testID: "video-view" }),
    useVideoPlayer: () => ({
      addListener: () => ({ remove: () => {} }),
      replaceAsync: async () => {},
      play: jest.fn(),
      pause: jest.fn(),
      currentOffsetFromLive: null,
    }),
  };
});
// The realtime connection: the test pushes the frames.
const mockFrames: ((frame: unknown) => void)[] = [];
const mockTopics: string[] = [];
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: unknown) => void) => {
      mockFrames.push(listener);
      return () => {};
    },
    subscribe: (topic: string) => {
      mockTopics.push(topic);
      return { release: () => {} };
    },
    start: () => {},
  }),
}));

const STREAM = create(live.StreamSchema, {
  summary: {
    id: "s1",
    shortId: "abc",
    title: "まったり雑談",
    status: live.StreamStatus.LIVE,
    viewerCount: 3n,
    channel: { id: "c1", name: "ミナ" },
  },
  playback: { hlsUrl: "https://media.example/live/abc/index.m3u8" },
  chat: { enabled: true },
  viewer: { canChat: true },
  realtimeTopic: "live:s1",
  reportIntervalSeconds: 15,
});

const line = (id: string, text: string, userId: string) =>
  create(live.ChatMessageSchema, {
    id,
    streamId: "s1",
    kind: live.ChatMessageKind.TEXT,
    text,
    offsetMs: BigInt(id.length),
    author: { user: { id: userId, displayName: userId, handle: userId } },
  });

/** The API of one account: the stream, its chat, the people it blocked, and what it sent. */
function account(name: string, stream = STREAM) {
  const sent: { name: string; text: string }[] = [];
  let beats = 0;
  const object = {
    service: () => ({
      getStream: async () => ({ stream: clone(live.StreamSchema, stream) }),
      getVideo: async () => ({
        video: { playback: { hlsUrl: "https://media.example/v1/index.m3u8" } },
      }),
      listComments: async () => ({ comments: [], commentsEnabled: true, page: {} }),
      listChatMessages: async () => ({ messages: [line("m1", "こんばんは", "yui")] }),
      listBlockedUsers: async () => ({ users: [{ id: "troll" }] }),
      reportWatching: async () => {
        beats++;
        return { viewerCount: 4n, status: live.StreamStatus.LIVE, reportIntervalSeconds: 15 };
      },
      listViewers: async () =>
        create(live.ListViewersResponseSchema, {
          viewers: ["me", "yui"].map((id) => ({ user: { id, handle: id, displayName: id } })),
          viewerCount: 5n,
          signedInCount: 2n,
        }),
      batchGetEngagement: async () => ({ engagements: [] }),
      listTopSupporters: async () => ({
        supporters: [{ user: { id: "fan", handle: "fan", displayName: "ファン" }, coins: 500n }],
      }),
      listClips: async ({ filter }: { filter: { case: string; value: string } }) => ({
        clips:
          filter.case === "streamId" && filter.value === "s1"
            ? [create(live.ClipSchema, { id: "k1", shortId: "k1", title: "名場面" })]
            : [],
        page: {},
      }),
      getGiftTiers: async () => ({ tiers: [] }),
      sendChatMessage: async (request: { text: string }) => {
        sent.push({ name, text: request.text });
        return { message: line(`own-${sent.length}`, request.text, name) };
      },
    }),
  };
  return { object, sent, beats: () => beats };
}

/** Makes `who` the account in use, as a sign-in or a switch does. */
function signIn(who: ReturnType<typeof account>, sessionId: string) {
  jest.mocked(api).mockReturnValue(who.object as never);
  useSessionStore.setState({ state: { status: "signedIn", sessionId, me: {} } as never });
}

function open() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <WatchLiveScreen streamId="abc" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const push = (event: live.LiveEvent["event"]) =>
  act(async () => {
    for (const listener of mockFrames)
      listener({ topic: "live:s1", body: { case: "live", value: { event } } });
  });

describe("WatchLiveScreen", () => {
  it("shows the details behind the line under the picture: the text, who gave, the clips", async () => {
    const stream = clone(live.StreamSchema, STREAM);
    stream.description = "ゆっくり話すよ";
    stream.tags = ["雑談"];
    if (stream.summary) stream.summary.visibility = common.Visibility.PUBLIC;
    signIn(account("a", stream), "session-a");
    await open();
    await fireEvent.press(await screen.findByTestId("live-info"));
    expect(await screen.findByText("ゆっくり話すよ")).toBeOnTheScreen();
    expect(screen.getByText("#雑談")).toBeOnTheScreen();
    expect(await screen.findByTestId("top-supporters")).toBeOnTheScreen();
    expect(await screen.findByTestId("clip-card-k1")).toBeOnTheScreen();
  });

  it("leads the streamer and a moderator to the moderation of the stream's channel, and nobody else", async () => {
    const stream = (viewer: { isOwner?: boolean; isModerator?: boolean }) => {
      const own = clone(live.StreamSchema, STREAM);
      own.viewer = create(live.StreamViewerStateSchema, { canChat: true, ...viewer });
      return own;
    };
    signIn(account("a", stream({})), "session-a");
    const viewer = await open();
    await fireEvent.press(await screen.findByTestId("live-more"));
    expect(screen.queryByTestId("sheet-viewers")).toBeNull();
    expect(screen.queryByTestId("sheet-moderation")).toBeNull();
    await viewer.unmount();
    for (const role of [{ isModerator: true }, { isModerator: true, isOwner: true }]) {
      jest.mocked(router.push).mockClear();
      signIn(account("a", stream(role)), "session-a");
      const view = await open();
      await fireEvent.press(await screen.findByTestId("live-more"));
      await fireEvent.press(screen.getByTestId("sheet-moderation"));
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/studio/live/moderation",
        params: { channel: "c1" },
      });
      await view.unmount();
    }
  });

  it("shows a moderator who watches, and takes the list away once they are none", async () => {
    const stream = clone(live.StreamSchema, STREAM);
    stream.viewer = create(live.StreamViewerStateSchema, { canChat: true, isModerator: true });
    const mod = account("a", stream);
    signIn(mod, "session-a");
    await open();
    await fireEvent.press(await screen.findByTestId("live-more"));
    await fireEvent.press(screen.getByTestId("sheet-viewers"));
    expect(await screen.findByTestId("viewers-total")).toHaveTextContent(/5.*2/);
    expect(screen.getByTestId("viewer-restrict-yui")).toBeOnTheScreen();
    stream.viewer = create(live.StreamViewerStateSchema, { canChat: true });
    if (stream.summary) await push({ case: "streamUpdated", value: stream.summary });
    // The page is read again first.
    await waitFor(() => expect(screen.queryByTestId("viewers-total")).toBeNull());
  });

  it("plays the stream and keeps its chat live, without the lines of people the viewer blocked", async () => {
    const a = account("a");
    signIn(a, "session-a");
    await open();
    expect(await screen.findByTestId("live-player")).toBeOnTheScreen();
    expect(await screen.findByText("こんばんは")).toBeOnTheScreen();
    expect(mockTopics).toContain("live:s1");
    // The viewer count follows the heartbeat.
    expect(await screen.findByText("4人が視聴中")).toBeOnTheScreen();
    // On air the chat is the conversation: its button leads to the field.
    await fireEvent.press(screen.getByTestId("live-comments"));
    expect(screen.queryByTestId("comments-sheet")).toBeNull();

    await push({ case: "chatMessage", value: line("m22", "わこつ！", "rin") });
    await push({ case: "chatMessage", value: line("m333", "あらし", "troll") });
    expect(await screen.findByText("わこつ！")).toBeOnTheScreen();
    expect(screen.queryByText("あらし")).not.toBeOnTheScreen();

    // A line goes out as the account that pressed send, and shows at once.
    await fireEvent.changeText(screen.getByTestId("composer-input"), "はじめまして");
    // Two presses in the same frame send it once.
    const sendButton = screen.getByTestId("composer-send");
    // The press handler itself, twice in one task: no render (and no `sending`) in between.
    const { onClick } = sendButton.props as { onClick: (event: object) => void };
    await act(async () => {
      onClick({ nativeEvent: {} });
      onClick({ nativeEvent: {} });
    });
    expect(a.sent).toEqual([{ name: "a", text: "はじめまして" }]);
    expect(await screen.findByText("はじめまして")).toBeOnTheScreen();
  });

  it("says to everybody who watches that the chat is in slow mode", async () => {
    const slow = create(live.StreamSchema, {
      ...STREAM,
      chat: create(live.ChatSettingsSchema, { enabled: true, slowModeSeconds: 30 }),
    });
    signIn(account("a", slow), "session-a");
    await open();
    expect(await screen.findByTestId("slow-mode")).toHaveTextContent("低速 30秒");
  });

  it("takes comments on the recording once the stream has ended", async () => {
    const ended = clone(live.StreamSchema, STREAM);
    ended.playback = undefined;
    if (ended.summary) {
      ended.summary.status = live.StreamStatus.ENDED;
      ended.summary.startedAt = timestampFromMs(1000);
    }
    signIn(account("a", ended), "session-a");
    await open();
    await fireEvent.press(await screen.findByTestId("live-comments"));
    expect(await screen.findByTestId("comments-sheet")).toBeOnTheScreen();
  });

  it("changes nothing under the picture when it ends in front of the viewer", async () => {
    const stream = clone(live.StreamSchema, STREAM);
    signIn(account("a", stream), "session-a");
    await open();
    expect(await screen.findByText("こんばんは")).toBeOnTheScreen();
    const row = () =>
      within(screen.getByTestId("content-actions"))
        .getAllByRole("button")
        .map(({ props }) => props.testID);
    const before = row();
    expect(before).toContain("live-comments");
    stream.playback = undefined;
    if (stream.summary) {
      stream.summary.status = live.StreamStatus.ENDED;
      stream.summary.startedAt = timestampFromMs(1000);
      await push({ case: "streamUpdated", value: stream.summary });
    }
    expect(await screen.findByTestId("archive-none")).toBeOnTheScreen();
    expect(row()).toEqual(before);
    // Without an archive the lines stay, and so does the room of the field.
    expect(screen.getByText("こんばんは")).toBeOnTheScreen();
    expect(screen.queryByTestId("composer-input")).toBeNull();
    expect(screen.getByTestId("stream-ways")).toBeOnTheScreen();
  });

  it("speaks to the streamer in their own empty chat", async () => {
    const own = clone(live.StreamSchema, STREAM);
    own.viewer = create(live.StreamViewerStateSchema, { canChat: true, isOwner: true });
    const me = account("a", own);
    signIn(me, "session-a");
    jest.mocked(api).mockReturnValue({
      service: () => ({ ...me.object.service(), listChatMessages: async () => ({ messages: [] }) }),
    } as never);
    await open();
    expect(await screen.findByText("まだコメントはないよ")).toBeOnTheScreen();
    expect(screen.getByText("みんなのコメントがここに流れるよ。")).toBeOnTheScreen();
  });

  it("keeps the room of the way to the archive's page while it is prepared, and leads there once it plays", async () => {
    const ended = clone(live.StreamSchema, STREAM);
    ended.playback = undefined;
    ended.archiveStatus = live.ArchiveStatus.PROCESSING;
    if (ended.summary) ended.summary.status = live.StreamStatus.ENDED;
    signIn(account("a", ended), "session-a");
    await open();
    expect(await screen.findByTestId("archive-preparing")).toBeOnTheScreen();
    expect(screen.queryByTestId("archive-link")).toBeNull();
    expect(screen.getByTestId("archive-link", { includeHiddenElements: true })).toBeOnTheScreen();

    ended.archiveStatus = live.ArchiveStatus.READY;
    ended.archiveVideoId = "v1";
    if (ended.summary) await push({ case: "streamUpdated", value: ended.summary });
    expect(await screen.findByTestId("archive-player")).toBeOnTheScreen();
    await fireEvent.press(await screen.findByTestId("archive-link"));
    expect(router.push).toHaveBeenCalledWith("/watch/v1");
  });

  it("says that the archive could not be made", async () => {
    const ended = clone(live.StreamSchema, STREAM);
    ended.playback = undefined;
    ended.archiveStatus = live.ArchiveStatus.FAILED;
    if (ended.summary) ended.summary.status = live.StreamStatus.ENDED;
    signIn(account("a", ended), "session-a");
    await open();
    expect(await screen.findByTestId("archive-failed")).toBeOnTheScreen();
    expect(screen.queryByTestId("archive-link")).toBeNull();
  });

  describe("the heartbeat", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());
    const later = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));

    it("stops before its account leaves, though the screen is still open", async () => {
      const a = account("a");
      signIn(a, "session-a");
      await open();
      await later(1_000);
      await later(15_000);
      expect(a.beats()).toBe(2);

      await act(async () => lifecycle.beforeLeave(currentAccount() as never));
      await later(60_000);
      expect(a.beats()).toBe(2);
    });

    it("is never sent once another account is the one in use", async () => {
      const a = account("a");
      const b = account("b");
      signIn(a, "session-a");
      await open();
      await later(1_000);
      expect(a.beats()).toBe(1);

      // The switch went through and this screen has not closed yet.
      await act(async () => signIn(b, "session-b"));
      await later(60_000);
      expect(a.beats()).toBe(1);
      expect(b.beats()).toBe(0);
    });
  });
});
