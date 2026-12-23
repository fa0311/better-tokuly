import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Code, ConnectError, common, create, live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { ReceivedGifts } from "../../gift-list";
import { PollsPane } from "../polls-pane";
import { RaidSheet } from "../raid-sheet";
import { ViewersPane } from "../viewers-pane";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
let mockFocused = true;
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useIsFocused: () => mockFocused,
}));

const { StreamStatus, ChatRole } = live;

const stream = (status = StreamStatus.LIVE, more: { activePoll?: live.Poll } = {}) =>
  create(live.StreamSchema, {
    summary: { id: "s1", shortId: "abc", status, channel: { id: "c1", name: "ミナ" } },
    viewer: { isOwner: true, isModerator: true },
    ...more,
  });

const poll = (id: string, question: string, more: { endedAt?: { seconds: bigint } } = {}) =>
  create(live.PollSchema, {
    id,
    streamId: "s1",
    question,
    options: [{ text: "はい" }, { text: "いいえ" }],
    ...more,
  });

function answers(methods: Record<string, unknown>) {
  jest.mocked(api).mockReturnValue({
    service: () => ({ getGiftTiers: async () => ({ tiers: [] }), ...methods }),
  } as never);
}

async function show(element: React.ReactElement) {
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{element}</QueryClientProvider>
    </SafeAreaProvider>,
  );
  return queryClient;
}

beforeEach(() => {
  mockFocused = true;
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: "me",
      me: { user: { id: "me", handle: "me" } },
    } as never,
  });
});

describe("the viewers pane", () => {
  const viewer = (id: string, role = ChatRole.VIEWER) => ({
    user: { id, handle: id, displayName: id },
    role,
  });

  it("counts everyone and restricts anyone but oneself", async () => {
    const restrictChatUser = jest.fn(async (_request: unknown) => ({}));
    answers({
      listViewers: async () =>
        create(live.ListViewersResponseSchema, {
          viewers: [viewer("me", ChatRole.OWNER), viewer("mod", ChatRole.MODERATOR), viewer("yui")],
          viewerCount: 9n,
          signedInCount: 3n,
        }),
      restrictChatUser,
    });
    await show(<ViewersPane stream={stream()} />);
    expect(await screen.findByTestId("viewers-total")).toHaveTextContent(/9.*3/);
    expect(screen.queryByTestId("viewer-restrict-me")).toBeNull();
    expect(screen.getByTestId("viewer-restrict-mod")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("viewer-restrict-yui"));
    await fireEvent.press(await screen.findByTestId("restrict-send"));
    expect(restrictChatUser.mock.calls[0]?.[0]).toMatchObject({ channelId: "c1", userId: "yui" });
  });

  it("asks for nobody while the stream is not on air", async () => {
    const listViewers = jest.fn();
    answers({ listViewers });
    await show(<ViewersPane stream={stream(StreamStatus.UPCOMING)} />);
    expect(listViewers).not.toHaveBeenCalled();
  });

  it("is not read while another screen is in front of it", async () => {
    mockFocused = false;
    const listViewers = jest.fn();
    answers({ listViewers });
    await show(<ViewersPane stream={stream()} />);
    expect(listViewers).not.toHaveBeenCalled();
  });

  it("offers a retry when the list could not be read", async () => {
    answers({ listViewers: () => Promise.reject(new Error("offline")) });
    await show(<ViewersPane stream={stream()} />);
    expect(await screen.findByTestId("viewers-error-retry")).toBeOnTheScreen();
  });
});

describe("the polls pane", () => {
  it("starts a poll with the rows filled in, and keeps the words when it is refused", async () => {
    const createPoll = jest
      .fn(async (_request: unknown) => ({ poll: poll("p2", "なにする？") }))
      .mockRejectedValueOnce(new Error("offline"));
    answers({ listPolls: async () => ({ polls: [poll("p1", "まえの")] }), createPoll });
    await show(<PollsPane stream={stream()} />);
    expect(await screen.findByText("まえの")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("poll-create"));
    expect(await screen.findByTestId("poll-start")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("poll-question"), " なにする？ ");
    await fireEvent.changeText(screen.getByTestId("poll-option-text-1"), "ゲーム");
    await fireEvent.press(screen.getByTestId("poll-option-add"));
    await fireEvent.changeText(screen.getByTestId("poll-option-text-3"), "雑談");
    // The empty row between them goes, not the words of the one after it.
    await fireEvent.press(screen.getByTestId("poll-option-remove-2"));
    expect(screen.getByTestId("poll-option-text-2").props.value).toBe("雑談");
    await fireEvent.press(screen.getByTestId("poll-for-120"));
    await fireEvent.press(screen.getByTestId("poll-start"));
    expect(await screen.findByTestId("poll-error")).toBeOnTheScreen();
    expect(screen.getByTestId("poll-question").props.value).toBe(" なにする？ ");
    await fireEvent.press(screen.getByTestId("poll-start"));
    expect(createPoll.mock.lastCall?.[0]).toEqual({
      streamId: "s1",
      question: "なにする？",
      options: ["ゲーム", "雑談"],
      durationSeconds: 120,
    });
    expect(screen.queryByTestId("poll-sheet")).toBeNull();
  });

  it("starts none while one is open, nor once the stream is over", async () => {
    const open = poll("p1", "いまの");
    answers({ listPolls: async () => ({ polls: [open] }) });
    await show(<PollsPane stream={stream(StreamStatus.LIVE, { activePoll: open })} />);
    expect(await screen.findAllByTestId("poll-card")).toHaveLength(1);
    expect(screen.queryByTestId("poll-create")).toBeNull();
    await screen.unmount();
    await show(<PollsPane stream={stream(StreamStatus.ENDED)} />);
    expect(screen.queryByTestId("poll-create")).toBeNull();
  });
});

describe("closing a poll", () => {
  it("is sent once however often it is tapped, and is over at once in the list", async () => {
    const open = poll("p1", "いまの");
    let answer = (_: unknown) => {};
    const endPoll = jest.fn((_request: unknown) => new Promise((resolve) => (answer = resolve)));
    answers({ listPolls: async () => ({ polls: [open] }), endPoll });
    const element = (activePoll: live.Poll) => (
      <PollsPane stream={stream(StreamStatus.LIVE, { activePoll })} />
    );
    await show(element(open));
    const end = await screen.findByTestId("poll-end");
    await act(async () => {
      fireEvent.press(end);
      fireEvent.press(end);
    });
    expect(endPoll).toHaveBeenCalledTimes(1);
    await act(async () => answer({}));
    await screen.unmount();
    // The list still says it is open.
    const over = poll("p1", "いまの", { endedAt: { seconds: 1n } });
    await show(element(over));
    expect(await screen.findByText(i18n.t("live:poll.closed"))).toBeOnTheScreen();
  });
});

describe("the gifts pane", () => {
  it("reads the gifts of this stream alone, with their total", async () => {
    const listReceivedGifts = jest.fn(async (_request: unknown) =>
      create(live.ListReceivedGiftsResponseSchema, {
        gifts: [{ id: "g1", coins: 20n, sender: { id: "yui", displayName: "ゆい" } }],
        totalCoins: 20n,
        totalNetCoins: 14n,
      }),
    );
    answers({ listReceivedGifts });
    await show(<ReceivedGifts channelId="c1" streamId="s1" />);
    expect(await screen.findByTestId("gift-g1")).toBeOnTheScreen();
    expect(screen.getByTestId("gifts-total")).toHaveTextContent(/20/);
    expect(listReceivedGifts.mock.calls[0]?.[0]).toMatchObject({ channelId: "c1", streamId: "s1" });
  });
});

describe("the raid", () => {
  const onAir = (id: string) => ({
    id,
    shortId: id,
    title: id,
    status: StreamStatus.LIVE,
    visibility: common.Visibility.PUBLIC,
  });

  it("goes to the picked stream; one that went off air is not offered again", async () => {
    const lists = [[onAir("gone"), onAir("ren")], [onAir("ren")]];
    const raidStream = jest
      .fn(async (_request: unknown) => ({
        stream: stream(StreamStatus.ENDED),
        target: { channel: { name: "れん" } },
        viewerCount: 3n,
      }))
      .mockRejectedValueOnce(
        new ConnectError("off air", Code.FailedPrecondition, {
          "x-tokuly-error": "RAID_TARGET_NOT_LIVE",
        }),
      );
    answers({
      listFriendStreams: async () => ({ streams: [] }),
      listLiveStreams: async () => ({ streams: lists.shift() ?? [] }),
      raidStream,
    });
    const onClose = jest.fn();
    const queryClient = await show(<RaidSheet streamId="s1" onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("raid-target-gone"));
    await fireEvent.press(screen.getByTestId("raid-send"));
    expect(await screen.findByTestId("raid-error")).toBeOnTheScreen();
    await act(async () => {});
    expect(screen.queryByTestId("raid-target-gone")).toBeNull();
    expect(screen.getByTestId("raid-send")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("raid-target-ren"));
    await fireEvent.press(screen.getByTestId("raid-send"));
    expect(raidStream.mock.lastCall?.[0]).toEqual({ streamId: "s1", targetStreamId: "ren" });
    expect(onClose).toHaveBeenCalled();
    expect(queryClient.getQueryData<live.Stream>(liveKeys.stream("s1"))?.summary?.status).toBe(
      StreamStatus.ENDED,
    );
  });
});
