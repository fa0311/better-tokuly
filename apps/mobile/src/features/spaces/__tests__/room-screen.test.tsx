import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { create, spaces } from "@tokuly/api";
import { applySpacesEvent, onStage, patchSpace, spacesKeys } from "@tokuly/core/spaces";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import lifecycle from "#/features/voice/lifecycle";
import { useVoice } from "#/features/voice/session";
import { api } from "#/lib/api";
import { lateAnswer } from "#/testing/late";
import { testQueryClient } from "#/testing/query";
import { SpaceScreen } from "../room-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
// LiveKit is the device's: a room that connects at once and holds no one else.
const mockRooms: { connect: jest.Mock; disconnect: jest.Mock }[] = [];
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({
  openRoom: async () => {
    const room = {
      on: () => {},
      connect: jest.fn(async () => {}),
      disconnect: jest.fn(async () => {}),
      localParticipant: {
        identity: "me",
        permissions: { canPublish: false },
        isMicrophoneEnabled: false,
        isSpeaking: false,
        audioTrackPublications: new Map(),
      },
      remoteParticipants: new Map(),
    };
    mockRooms.push(room);
    return room;
  },
  closeRoom: async (room: { disconnect(): Promise<void> }) => room.disconnect(),
}));

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });

const ROOM = create(spaces.SpaceSchema, {
  id: "s1",
  title: "テスト前のぐち大会",
  state: spaces.SpaceState.LIVE,
  audience: spaces.SpaceAudience.FRIENDS,
  host: user("host"),
  listenerCount: 4,
  stage: [{ user: user("host"), role: spaces.SpaceRole.HOST }],
  viewer: { inside: false, role: spaces.SpaceRole.LISTENER },
});

/** The API of one account: the room, and every call it was asked to make. */
function account(role = spaces.SpaceRole.LISTENER, getSpace = async () => ({ space: ROOM })) {
  const calls: string[] = [];
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true, hostGraceSeconds: 180 } }),
    getSpace,
    listParticipants: async () => ({ participants: [], hiddenCount: 0 }),
    joinSpace: async () => {
      calls.push("joinSpace");
      return {
        space: { ...ROOM, viewer: { inside: true, role } },
        me: { user: user("me"), role },
        credentials: { url: "ws://livekit", token: "token", canPublish: onStage(role) },
      };
    },
    leaveSpace: async () => void calls.push("leaveSpace"),
    setHandRaised: async (request: { raised: boolean }) =>
      void calls.push(`setHandRaised:${request.raised}`),
    setPin: async (request: { text: string; url: string }) => {
      calls.push(`setPin:${request.text}:${request.url}`);
      return {
        space: {
          ...ROOM,
          viewer: { inside: true, role },
          pin: { text: request.text, url: request.url },
        },
      };
    },
    updateSpace: async (request: { title: string; tags: string[]; language: string }) => {
      calls.push(`updateSpace:${request.title}:${request.tags.join(",")}:${request.language}`);
      return { space: { ...ROOM, viewer: { inside: true, role }, title: request.title } };
    },
  };
  return { object: { service: () => service }, calls };
}

function signIn(who: ReturnType<typeof account>, userId: string) {
  jest.mocked(api).mockReturnValue(who.object as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: `session-${userId}`, me: { user: user(userId) } },
  } as never);
}

async function open() {
  const queryClient = testQueryClient();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <SpaceScreen spaceId="s1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return queryClient;
}

describe("SpaceScreen", () => {
  beforeEach(() => {
    mockRooms.length = 0;
    useVoice.setState({ active: null, exit: null });
  });

  it("shows the stage outside, enters with the account's API and raises a hand inside", async () => {
    const me = account();
    signIn(me, "me");
    await open();
    expect(await screen.findAllByTestId("stage-person")).toHaveLength(1);
    expect(screen.getByText("4人が中にいるよ。入るとだれが聴いてるか見えるよ")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("space-join"));
    await screen.findByTestId("voice-leave");
    expect(me.calls).toEqual(["joinSpace"]);
    expect(mockRooms[0]?.connect).toHaveBeenCalledWith("ws://livekit", "token");

    await fireEvent.press(screen.getByTestId("space-hand"));
    expect(me.calls).toContain("setHandRaised:true");
  });

  it.each([
    ["removed", "もう一度入る"],
    ["elsewhere", "もう一度入る"],
    ["lost", "もう一度つなぐ"],
    ["banned", null],
    ["ended", null],
  ] as const)(
    "offers the way back to who is outside, except where there is none: %s",
    async (reason, words) => {
      const me = account();
      signIn(me, "me");
      useVoice.setState({ exit: { kind: "space", id: "s1", reason } });
      await open();
      await screen.findByTestId("space-exit");
      if (!words) return expect(screen.queryByTestId("exit-again")).toBeNull();
      expect(screen.getByTestId("exit-again")).toHaveTextContent(words);
      await fireEvent.press(screen.getByTestId("exit-again"));
      await screen.findByTestId("voice-leave");
      expect(me.calls).toEqual(["joinSpace"]);
    },
  );

  it("enters the room that was pressed on however late it is read", async () => {
    const late = lateAnswer(async () => ({ space: ROOM }));
    const me = account(spaces.SpaceRole.LISTENER, late.read);
    signIn(me, "me");
    askToJoin("s1", "/spaces/s1");
    await open();
    expect(me.calls).toEqual([]);
    await late.comes();
    await screen.findByTestId("voice-leave");
    expect(me.calls).toEqual(["joinSpace"]);
  });

  it("lets nobody in by itself who pressed before a room that is not open yet", async () => {
    const me = account(spaces.SpaceRole.LISTENER, async () => ({
      space: { ...ROOM, state: spaces.SpaceState.SCHEDULED },
    }));
    signIn(me, "me");
    askToJoin("s1", "/spaces/s1");
    const queryClient = await open();
    await screen.findByTestId("space-upcoming");
    await act(async () =>
      patchSpace(queryClient, "s1", (space) => ({ ...space, state: spaces.SpaceState.LIVE })),
    );
    expect(await screen.findByTestId("space-join")).toBeTruthy();
    expect(me.calls).toEqual([]);
  });

  it("leads from a room that is gone to the list of rooms", async () => {
    const me = account();
    signIn(me, "me");
    Object.assign(me.object.service(), {
      getSpace: async () => {
        throw new ConnectError("no", Code.NotFound);
      },
    });
    await open();
    await fireEvent.press(await screen.findByText("ルーム一覧へ"));
    expect(router.replace).toHaveBeenCalledWith("/spaces");
  });

  it("leaves the room as the account that entered when it leaves the device", async () => {
    const first = account();
    signIn(first, "me");
    await open();
    await fireEvent.press(await screen.findByTestId("space-join"));
    await screen.findByTestId("voice-leave");
    const leaving = currentAccount();
    if (!leaving) throw new Error("signed out");

    // A switch: the next account's API is the active one by the time the hook runs.
    const next = account();
    signIn(next, "other");
    await act(async () => {
      await lifecycle.beforeLeave();
    });
    expect(first.calls).toContain("leaveSpace");
    expect(next.calls).not.toContain("leaveSpace");
    expect(mockRooms[0]?.disconnect).toHaveBeenCalled();
    expect(useVoice.getState().active).toBeNull();
  });

  it("follows the server when the host hands the room over", async () => {
    const me = account(spaces.SpaceRole.HOST);
    signIn(me, "me");
    const queryClient = await open();
    await fireEvent.press(await screen.findByTestId("space-join"));
    await fireEvent.press(await screen.findByTestId("space-menu"));
    expect(screen.getByText("ルームを終了する")).toBeTruthy();

    // The host named someone else: the realtime event says this person is a co-host now.
    await act(async () => {
      applySpacesEvent(
        queryClient,
        {
          case: "participantUpdated",
          value: create(spaces.SpaceParticipantUpdatedSchema, {
            spaceId: "s1",
            participant: { user: user("me"), role: spaces.SpaceRole.COHOST },
          }),
        },
        "me",
      );
    });
    expect(await screen.findByText("ステージをおりる")).toBeTruthy();
    expect(screen.queryByText("ルームを終了する")).toBeNull();
  });

  it("lets the host pin a note and change the room's title and tags", async () => {
    const me = account(spaces.SpaceRole.HOST);
    signIn(me, "me");
    await open();
    await fireEvent.press(await screen.findByTestId("space-join"));
    await fireEvent.press(await screen.findByTestId("space-menu"));
    expect(screen.getByText("ともだちをさそう")).toBeTruthy();
    await fireEvent.press(screen.getByText("ピン留め"));
    await fireEvent.changeText(await screen.findByTestId("space-pin-text"), " 文化祭の出し物 ");
    await fireEvent.changeText(screen.getByTestId("space-pin-url"), "ftp://x");
    await fireEvent.press(screen.getByTestId("space-pin-save"));
    // Only a web address is pinned: the field says so and nothing is sent.
    expect(await screen.findByText(/http\(s\)/)).toBeTruthy();
    expect(me.calls.filter((call) => call.startsWith("setPin"))).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("space-pin-url"), "");
    await fireEvent.press(screen.getByTestId("space-pin-save"));
    await waitFor(() => expect(me.calls).toContain("setPin:文化祭の出し物:"));

    await fireEvent.press(await screen.findByTestId("space-menu"));
    await fireEvent.press(screen.getByText("ルームの設定"));
    await fireEvent.changeText(await screen.findByTestId("space-form-title"), "部活トーク");
    await fireEvent.changeText(screen.getByTestId("space-form-tags"), "#部活 雑談");
    await fireEvent.press(screen.getByTestId("space-form-save"));
    await waitFor(() => expect(me.calls).toContain("updateSpace:部活トーク:部活,雑談:"));
  });

  it("has room for the hands before one is raised, and keeps the audience in its places when one is", async () => {
    const me = account(spaces.SpaceRole.HOST);
    signIn(me, "me");
    const listener = (id: string, raised = false) =>
      create(spaces.SpaceParticipantSchema, {
        user: user(id),
        role: spaces.SpaceRole.LISTENER,
        handRaisedAt: raised ? { seconds: 5n } : undefined,
      });
    let people = [listener("aoi"), listener("mio")];
    Object.assign(me.object.service(), {
      listParticipants: async ({ filter }: { filter: spaces.ParticipantFilter }) => ({
        participants:
          filter === spaces.ParticipantFilter.HANDS
            ? people.filter((person) => person.handRaisedAt)
            : people,
        hiddenCount: 0,
      }),
    });
    const queryClient = await open();
    await fireEvent.press(await screen.findByTestId("space-join"));
    expect(await screen.findByText("まだだれもあげてないよ")).toBeOnTheScreen();
    const audience = () =>
      screen.getAllByTestId("audience-person").map((tile) => tile.props.accessibilityLabel);
    await waitFor(() => expect(audience()).toHaveLength(2));
    const before = audience();

    // The server has raised hands first.
    people = [listener("mio", true), listener("aoi")];
    await act(() =>
      queryClient.invalidateQueries({ queryKey: spacesKeys.everyParticipants("s1") }),
    );
    expect(await screen.findByTestId("hand-bring-up")).toBeOnTheScreen();
    expect(screen.queryByText("まだだれもあげてないよ")).toBeNull();
    expect(audience()).toEqual(before);
  });

  it("answers an invitation to the stage at the foot of the room", async () => {
    const me = account();
    signIn(me, "me");
    const answers: boolean[] = [];
    Object.assign(me.object.service(), {
      respondToStageInvite: async ({ accept }: { accept: boolean }) => {
        answers.push(accept);
        return { me: { user: user("me"), role: spaces.SpaceRole.LISTENER } };
      },
    });
    const queryClient = await open();
    await fireEvent.press(await screen.findByTestId("space-join"));
    await screen.findByTestId("voice-leave");
    expect(screen.queryByTestId("stage-invitation")).toBeNull();
    await act(async () => {
      patchSpace(queryClient, "s1", (loaded) =>
        loaded.viewer ? { ...loaded, viewer: { ...loaded.viewer, stageInvited: true } } : loaded,
      );
    });
    // Outside of what scrolls: nothing of the room is pushed.
    const scrolled = within(screen.getByTestId("space-room"));
    expect(await screen.findByTestId("stage-invitation")).toBeOnTheScreen();
    expect(scrolled.queryByTestId("stage-invitation")).toBeNull();
    await fireEvent.press(screen.getByTestId("stage-decline"));
    await waitFor(() => expect(screen.queryByTestId("stage-invitation")).toBeNull());
    expect(answers).toEqual([false]);
  });

  it("starts and invites to a planned room on its card, and changes or calls it off in the menu", async () => {
    const me = account(spaces.SpaceRole.HOST);
    signIn(me, "me");
    const planned = {
      ...ROOM,
      state: spaces.SpaceState.SCHEDULED,
      viewer: { inside: false, role: spaces.SpaceRole.HOST },
    };
    Object.assign(me.object.service(), { getSpace: async () => ({ space: planned }) });
    await open();
    expect(await screen.findByTestId("my-space-start")).toBeOnTheScreen();
    expect(screen.getByTestId("space-invite-open")).toBeOnTheScreen();
    expect(screen.queryByText("中止する")).toBeNull();
    await fireEvent.press(screen.getByTestId("space-more"));
    expect(await screen.findByTestId("sheet-edit")).toBeOnTheScreen();
    expect(screen.getByTestId("sheet-call-off")).toBeOnTheScreen();
  });
});
