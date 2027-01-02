import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, create, fromDate, video } from "@tokuly/api";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { router } from "expo-router";
import { Dimensions } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { lateAnswer } from "#/testing/late";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PartyScreen } from "../party/party-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  Stack: {
    // The header's controls are part of the screen: drawn where the test can press them.
    Screen: ({ options }: { options?: { headerRight?: () => React.ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));

// The realtime connection is the edge: the test pushes the party's events through it.
const mockFrameListeners = new Set<(frame: unknown) => void>();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: unknown) => void) => {
      mockFrameListeners.add(listener);
      return () => mockFrameListeners.delete(listener);
    },
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
const push = (event: video.VideoEvent["event"]) =>
  act(async () => {
    for (const listener of [...mockFrameListeners])
      listener({ topic: "party:p1", body: { case: "video", value: { event } } });
  });

// The player is the edge: the test says what it does, and reads what it was told.
const mockListeners = new Map<string, Set<(payload: unknown) => void>>();
const emit = (event: string, payload?: unknown) =>
  act(async () => {
    for (const listener of mockListeners.get(event) ?? []) listener(payload);
  });
const mockPlayer = {
  currentTime: 0,
  playing: false,
  playbackRate: 1,
  status: "readyToPlay",
  timeUpdateEventInterval: 0,
  addListener: (event: string, listener: (payload: unknown) => void) => {
    const listeners = mockListeners.get(event) ?? new Set();
    listeners.add(listener);
    mockListeners.set(event, listeners);
    return { remove: () => listeners.delete(listener) };
  },
  play: jest.fn(() => {
    mockPlayer.playing = true;
  }),
  pause: jest.fn(() => {
    mockPlayer.playing = false;
  }),
};
let mockViewProps: { nativeControls?: boolean } = {};
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: (props: typeof mockViewProps) => {
      mockViewProps = props;
      return require("react").createElement(View, { testID: "party-player" });
    },
    useVideoPlayer: (_source: unknown, setup?: (player: typeof mockPlayer) => void) => {
      setup?.(mockPlayer);
      return mockPlayer;
    },
  };
});

// What the full screen says is the phone's: the test hears what it is told.
const mockHoldFilm = jest.fn();
jest.mock("#/platform/film-hold", () => ({
  holdFilm: (...told: unknown[]) => mockHoldFilm(...told),
}));

const summary = {
  id: "v1",
  shortId: "abc123",
  title: "夏祭りに行ってきた！",
  durationSeconds: 600,
  channel: { id: "c1", handle: "natsu", name: "なつチャンネル" },
};
const host = { id: "m-host", name: "なつ", role: video.PartyRole.HOST, user: { id: "u1" } };
const me = { id: "m-me", name: "はる", role: video.PartyRole.MEMBER, user: { id: "u2" } };

/** A party as the server tells it; `playing` at 30 seconds since just now. */
function party(over: Partial<{ ended: boolean; playing: boolean }> = {}) {
  return create(video.PartySchema, {
    id: "p1",
    code: "CODE1",
    video: summary,
    memberCount: 2,
    maxMembers: 50,
    allowGuests: true,
    playback: {
      sequence: 3n,
      playing: over.playing ?? true,
      positionSeconds: 30,
      rate: 1,
      updatedAt: fromDate(new Date()),
    },
    ...(over.ended ? { endedAt: fromDate(new Date()) } : {}),
  });
}
function sessionFor(viewer: typeof me, over: Parameters<typeof party>[0] = {}) {
  return create(video.PartySessionSchema, {
    party: party(over),
    self: viewer,
    members: [host, me],
    realtimeTopic: "party:p1",
    serverTime: fromDate(new Date()),
  });
}

/** The API of the account in use, with what it was asked. */
function account(viewer = me, over: Parameters<typeof party>[0] = {}) {
  const calls = {
    join: 0,
    leave: 0,
    end: 0,
    playback: [] as { playing: boolean; positionSeconds: number }[],
    messages: [] as { text: string }[],
  };
  let seated = false;
  const client = {
    previewParty: async () =>
      create(
        video.PreviewPartyResponseSchema,
        over.ended ? { ended: { video: summary } } : { party: party(over), host },
      ),
    getParty: async () => {
      if (!seated)
        throw new ConnectError("", Code.FailedPrecondition, {
          "x-tokuly-error": "NOT_A_PARTY_MEMBER",
        });
      return { session: sessionFor(viewer, over) };
    },
    joinParty: async () => {
      calls.join++;
      seated = true;
      return { session: sessionFor(viewer, over) };
    },
    heartbeatParty: async () => ({ memberCount: 2 }),
    leaveParty: async () => {
      calls.leave++;
      return {};
    },
    endParty: async () => {
      calls.end++;
      return {};
    },
    setPartyPlayback: async (request: { playing: boolean; positionSeconds: number }) => {
      calls.playback.push(request);
      return {
        playback: {
          sequence: 4n + BigInt(calls.playback.length),
          playing: request.playing,
          positionSeconds: request.positionSeconds,
          rate: 1,
          updatedAt: fromDate(new Date()),
        },
        serverTime: fromDate(new Date()),
      };
    },
    sendPartyMessage: async (request: { text: string }) => {
      calls.messages.push(request);
      return {
        message: create(video.PartyMessageSchema, {
          id: `msg${calls.messages.length}`,
          text: request.text,
          sender: viewer,
          sentAt: fromDate(new Date()),
        }),
      };
    },
    getVideo: async () => ({
      video: create(video.VideoSchema, {
        summary,
        playback: { hlsUrl: "/media/v1/master.m3u8" },
      }),
    }),
    listLibrary: async () => ({}),
  };
  jest.mocked(api).mockReturnValue({ service: () => client } as never);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: {} } as never });
  return calls;
}

async function open(code = "CODE1") {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PartyScreen code={code} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** How wide the app's window is, until the test is over. */
const inWindow = (width: number) =>
  jest.spyOn(Dimensions, "get").mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
afterEach(() => jest.restoreAllMocks());

/** Opens the party's link and takes a seat. */
async function join() {
  await open();
  await act(async () => fireEvent.press(await screen.findByTestId("invitation-join")));
  await screen.findByTestId("party-room");
  await screen.findByTestId("party-player");
}

beforeEach(() => {
  mockListeners.clear();
  mockFrameListeners.clear();
  Object.assign(mockPlayer, {
    currentTime: 0,
    playing: false,
    playbackRate: 1,
    status: "readyToPlay",
  });
  mockPlayer.play.mockClear();
  mockPlayer.pause.mockClear();
  jest.mocked(router.replace).mockClear();
});

describe("a watch party's link", () => {
  it("shows what is playing and who hosts, and joins", async () => {
    const calls = account();
    await open();
    // The title is there while the party is still read, too.
    expect(await screen.findByTestId("party-door")).toBeOnTheScreen();
    expect(screen.getByText("夏祭りに行ってきた！")).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByTestId("invitation-join")));
    expect(await screen.findByTestId("party-room")).toBeOnTheScreen();
    expect(calls.join).toBe(1);
  });

  it("says a party is over and leads to its video", async () => {
    account(me, { ended: true });
    await open("CODE2");
    // To somebody who was never in it.
    expect(await screen.findByText("このリンクからはもう参加できないよ。")).toBeOnTheScreen();
    await act(async () => fireEvent.press(await screen.findByTestId("party-keep-watching")));
    expect(router.replace).toHaveBeenCalledWith("/watch/abc123");
    expect(screen.queryByTestId("invitation-join")).toBeNull();
  });

  it("thanks whoever was in it once it is over", async () => {
    account();
    await join();
    await screen.unmount();
    account(me, { ended: true });
    await open();
    expect(await screen.findByText("一緒に見てくれてありがとう！")).toBeOnTheScreen();
    expect(screen.getByTestId("party-keep-watching")).toBeOnTheScreen();
  });
});

describe("a watch party's room", () => {
  it("puts a member's player where the party is and gives it no controls", async () => {
    account();
    await join();
    await waitFor(() => expect(mockPlayer.play).toHaveBeenCalled());
    expect(mockPlayer.currentTime).toBeGreaterThanOrEqual(30);
    expect(mockPlayer.currentTime).toBeLessThan(35);
    expect(mockViewProps.nativeControls).toBe(false);
    expect(screen.getByTestId("party-locked")).toBeOnTheScreen();
    expect(screen.queryByTestId("party-change-video")).toBeNull();
  });

  it("says in full screen too who drives, until this member does", async () => {
    account();
    await join();
    expect(mockHoldFilm).toHaveBeenLastCalledWith(mockPlayer, "ホストが再生を操作しているよ");
    await push({
      case: "partyMemberUpdated",
      value: create(video.PartyMemberSchema, { ...me, role: video.PartyRole.COHOST }),
    });
    await waitFor(() => expect(screen.queryByTestId("party-locked")).toBeNull());
    expect(mockHoldFilm).toHaveBeenLastCalledWith(mockPlayer, null);
  });

  it("has changing the video in its menu on a phone, for whoever drives: the bar is the same for all", async () => {
    inWindow(390);
    account();
    await join();
    const bar = () =>
      screen
        .getAllByRole("button", { includeHiddenElements: true })
        .map((button) => button.props.testID)
        .filter((id) => /^party-(change-video|invite|menu)$/.test(id));
    expect(bar()).toEqual(["party-invite", "party-menu"]);
    expect(within(screen.getByTestId("party-invite")).getByText("招待")).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByTestId("party-menu")));
    expect(screen.getByTestId("sheet-leave")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-change-video")).toBeNull();
    await push({
      case: "partyMemberUpdated",
      value: create(video.PartyMemberSchema, { ...me, role: video.PartyRole.COHOST }),
    });
    await act(async () => fireEvent.press(await screen.findByTestId("sheet-change-video")));
    expect(await screen.findByText(/えらんだ動画がパーティー全員に流れるよ/)).toBeOnTheScreen();
    expect(bar()).toEqual(["party-invite", "party-menu"]);
  });

  it("has room in a wide bar for changing the video before this member may", async () => {
    inWindow(800);
    account();
    await join();
    const change = () => screen.getByTestId("party-change-video", { includeHiddenElements: true });
    expect(change()).toBeDisabled();
    await push({
      case: "partyMemberUpdated",
      value: create(video.PartyMemberSchema, { ...me, role: video.PartyRole.COHOST }),
    });
    await waitFor(() => expect(change()).toBeEnabled());
    expect(screen.getByTestId("party-change-video")).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByTestId("party-menu")));
    expect(screen.queryByTestId("sheet-change-video")).toBeNull();
  });

  it("tells the party when the host pauses, and not when the host's player waits for data", async () => {
    const calls = account(host);
    await join();
    await waitFor(() => expect(mockPlayer.play).toHaveBeenCalled());
    expect(mockViewProps.nativeControls).toBe(true);

    // Buffering: not playing, but nobody paused.
    Object.assign(mockPlayer, { playing: false, status: "loading" });
    await emit("playingChange", { isPlaying: false });
    expect(calls.playback).toHaveLength(0);

    Object.assign(mockPlayer, { playing: false, status: "readyToPlay", currentTime: 42 });
    await emit("playingChange", { isPlaying: false });
    await waitFor(() => expect(calls.playback).toHaveLength(1));
    expect(calls.playback[0]).toMatchObject({ playing: false, positionSeconds: 42 });
  });

  it("tells the party when the host seeks", async () => {
    const calls = account(host);
    await join();
    await waitFor(() => expect(mockPlayer.play).toHaveBeenCalled());
    await emit("timeUpdate", { currentTime: mockPlayer.currentTime });
    mockPlayer.currentTime = 300;
    await emit("timeUpdate", { currentTime: 300 });
    await waitFor(() => expect(calls.playback).toHaveLength(1));
    expect(calls.playback[0]).toMatchObject({ playing: true, positionSeconds: 300 });
  });

  it("sends a chat message and shows what others write", async () => {
    const calls = account();
    await join();
    await act(async () => fireEvent.changeText(screen.getByTestId("composer-input"), "わーい"));
    await act(async () => fireEvent.press(screen.getByTestId("composer-send")));
    await waitFor(() =>
      expect(calls.messages).toEqual([expect.objectContaining({ text: "わーい" })]),
    );
    expect(await screen.findByText("わーい")).toBeOnTheScreen();

    await push({
      case: "partyMessage",
      value: create(video.PartyMessageSchema, {
        id: "other",
        text: "花火きれい",
        sender: host,
        sentAt: fromDate(new Date()),
      }),
    });
    expect(await screen.findByText("花火きれい")).toBeOnTheScreen();
    // Someone with an account can be reported from their message; one's own cannot.
    const [own, others] = screen.getAllByTestId("party-message-said");
    await act(async () => fireEvent(own!, "longPress"));
    expect(screen.queryByTestId("sheet-report")).toBeNull();
    await act(async () => fireEvent(others!, "longPress"));
    expect(screen.getByTestId("sheet-report")).toBeOnTheScreen();
    expect(screen.getAllByTestId("party-message-more")).toHaveLength(1);
  });

  it("says so when the host removes the viewer", async () => {
    account();
    await join();
    await push({
      case: "partyMemberLeft",
      value: create(video.PartyMemberLeftSchema, {
        memberId: "m-me",
        reason: video.PartyLeaveReason.REMOVED,
        memberCount: 1,
      }),
    });
    expect(await screen.findByTestId("party-farewell")).toBeOnTheScreen();
    expect(screen.queryByTestId("party-rejoin")).toBeNull();
  });

  it("offers the seat again after being dropped for silence", async () => {
    const calls = account();
    await join();
    await push({
      case: "partyMemberLeft",
      value: create(video.PartyMemberLeftSchema, {
        memberId: "m-me",
        reason: video.PartyLeaveReason.TIMED_OUT,
        memberCount: 1,
      }),
    });
    await act(async () => fireEvent.press(await screen.findByTestId("party-rejoin")));
    expect(await screen.findByTestId("party-room")).toBeOnTheScreen();
    expect(calls.join).toBe(2);
  });

  it("leaves from the menu, to the video", async () => {
    const calls = account();
    await join();
    await act(async () => fireEvent.press(screen.getByTestId("party-menu")));
    // Ending the party is the host's.
    expect(screen.queryByTestId("sheet-end")).toBeNull();
    await act(async () => fireEvent.press(screen.getByTestId("sheet-leave")));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/watch/abc123"));
    expect(calls.leave).toBeGreaterThanOrEqual(1);
  });

  it("ends the party for everyone once the host has confirmed", async () => {
    const calls = account(host);
    await join();
    await act(async () => fireEvent.press(screen.getByTestId("party-menu")));
    await act(async () => fireEvent.press(screen.getByTestId("sheet-end")));
    await answerNextConfirm(true);
    await waitFor(() => expect(calls.end).toBe(1));
    await push({
      case: "partyEnded",
      value: create(video.PartyEndedSchema, { reason: video.PartyEndReason.ENDED_BY_HOST }),
    });
    expect(await screen.findByTestId("party-farewell")).toBeOnTheScreen();
  });
});

it("takes a seat in the party that was pressed on however late it is read", async () => {
  const calls = account();
  const client = api().service({} as never) as unknown as { previewParty(): Promise<object> };
  const late = lateAnswer(client.previewParty);
  client.previewParty = late.read;
  askToJoin("p1", "/party/CODE1");
  await open();
  expect(calls.join).toBe(0);
  await late.comes();
  await waitFor(() => expect(calls.join).toBe(1));
});
