import { timestampFromMs, timestampNow } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, school } from "@tokuly/api";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { lateAnswer } from "#/testing/late";
import { testQueryClient } from "#/testing/query";
import links from "../links";
import { NewRoomFields } from "../new-room";
import { RoomScreen } from "../room-screen";
import { RoomsScreen } from "../rooms-screen";
import { useStudyTimer } from "../session";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: mockMe } }),
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    subscribe: () => ({ release: () => {} }),
    onFrame: (listener: (frame: unknown) => void) => {
      mockFrames.add(listener);
      return () => mockFrames.delete(listener);
    },
    start: () => {},
  }),
}));
const mockFrames = new Set<(frame: unknown) => void>();
let mockCloseRefused = false;
let mockAsked: { send(): Promise<unknown> } | undefined;
jest.mock("#/components/confirm", () => ({
  ...jest.requireActual("#/components/confirm"),
  confirm: async (asked: { send(): Promise<unknown> }) => {
    mockAsked = asked;
  },
}));
let mockRoomId = "r1";
let mockMe = "host";
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  Stack: {
    Screen: ({ options }: { options?: { headerRight?(): ReactNode } }) => options?.headerRight?.(),
  },
  useLocalSearchParams: () => ({ roomId: mockRoomId }),
}));

const host = { id: "host", handle: "host", displayName: "ホスト" };

function roomOf(init: Partial<Omit<school.StudyRoom, "$typeName" | "$unknown">> = {}) {
  return create(school.StudyRoomSchema, {
    id: "r1",
    title: "テスト前もくもく会",
    host,
    audience: school.RoomAudience.FRIENDS,
    timer: { mode: school.StudyMode.POMODORO, state: school.TimerState.IDLE },
    memberCount: 1,
    memberCap: 10,
    members: [{ user: host, host: true, studiedMs: 0 }],
    joined: true,
    hostPresent: true,
    ...init,
  });
}

/** The signed-in account's room service, answering with `room`; what it was sent is in `sent`. */
function signIn(room: school.StudyRoom, getStudyRoom = async () => ({ room })) {
  const sent: Record<string, unknown[]> = {};
  const record =
    <T,>(name: string, answer: T) =>
    async (request: unknown) => {
      sent[name] = [...(sent[name] ?? []), request];
      return answer;
    };
  const service = {
    listStudyRooms: async (request: { scope: school.RoomScope }) => ({
      rooms:
        request.scope === school.RoomScope.MINE
          ? [room]
          : [room, roomOf({ id: "r2", title: "数学部", joined: false })],
    }),
    getStudyRoom,
    listSubjects: async () => ({ subjects: [] }),
    createStudyRoom: record("create", { room, heartbeatIntervalSeconds: 60 }),
    joinStudyRoom: record("join", {
      room: { ...room, joined: true },
      heartbeatIntervalSeconds: 60,
    }),
    controlStudyRoomTimer: record("control", {
      timer: create(school.TimerSnapshotSchema, {
        mode: school.StudyMode.POMODORO,
        state: school.TimerState.RUNNING,
        serverTime: timestampNow(),
      }),
    }),
    sendStudyRoomReaction: record("react", {}),
    closeStudyRoom: async () => {
      if (mockCloseRefused) throw new Error("offline");
      return {};
    },
  };
  const account = { sessionId: "a", userId: mockMe, api: { service: () => service } };
  jest.mocked(api).mockReturnValue(account.api as never);
  jest.mocked(currentAccount).mockReturnValue(account as never);
  jest.mocked(isActive).mockReturnValue(true);
  return sent;
}

async function show(children: ReactNode) {
  await render(<QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>);
}

beforeEach(() => {
  mockRoomId = "r1";
  mockMe = "host";
  jest.mocked(router.replace).mockClear();
  useStudyTimer.setState({ closing: undefined });
});

it("opens rooms on their own screens", () => {
  const open = (link: string) => {
    const target = links.find((each) => each.path.test(link));
    const match = link.match(target?.path ?? /$^/);
    return match && target?.screen(match, link);
  };
  expect(open("/school/rooms")).toBe("/school/rooms");
  expect(open("/school/rooms/r1")).toBe("/school/room?roomId=r1");
  expect(open("/school/timetable/u1")).toBe("/school/friend?userId=u1");
  expect(open("/school/timetable")).toBe("/school/timetable");
});

it("lists the caller's room apart from the others", async () => {
  signIn(roomOf());
  await show(<RoomsScreen />);
  expect(await screen.findByTestId("room-r2")).toBeTruthy();
  expect(screen.getAllByTestId("room-r1")).toHaveLength(1);
  expect(screen.getByText("入室中")).toBeTruthy();
});

it("lets the host start the shared timer and react", async () => {
  const sent = signIn(roomOf());
  await show(<RoomScreen />);
  await fireEvent.press(await screen.findByTestId("room-start"));
  await waitFor(() =>
    expect(sent.control).toEqual([{ roomId: "r1", action: school.TimerAction.START }]),
  );
  await fireEvent.press(screen.getByTestId("room-react-cheer"));
  await waitFor(() =>
    expect(sent.react).toEqual([{ reaction: school.RoomReaction.CHEER, toUserId: "" }]),
  );
});

it("keeps the host's controls where they are before the timer runs and while it does", async () => {
  signIn(roomOf());
  await show(<RoomScreen />);
  const disabled = (id: string) =>
    screen.getByTestId(id).props.accessibilityState?.disabled === true;
  await screen.findByTestId("room-start");
  expect([disabled("room-skip"), disabled("room-reset")]).toEqual([true, true]);
  await fireEvent.press(screen.getByTestId("room-start"));
  await screen.findByTestId("room-pause");
  await waitFor(() =>
    expect([disabled("room-skip"), disabled("room-reset")]).toEqual([false, false]),
  );
});

it("notes the room it closes, so that the phone is told once, and forgets it when refused", async () => {
  signIn(roomOf());
  await show(<RoomScreen />);
  await fireEvent.press(await screen.findByTestId("room-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-close"));
  mockCloseRefused = true;
  await act(async () => void (await mockAsked?.send().catch(() => {})));
  expect(useStudyTimer.getState().closing).toBeUndefined();
  mockCloseRefused = false;
  await act(async () => void (await mockAsked?.send()));
  expect(useStudyTimer.getState().closing).toBe("r1");
});

it("says a room was closed under someone, and shows the next room a link opens", async () => {
  mockMe = "someone";
  signIn(roomOf());
  const client = testQueryClient();
  const page = () => (
    <QueryClientProvider client={client}>
      <RoomScreen />
    </QueryClientProvider>
  );
  const view = await render(page());
  await screen.findByTestId("room-menu");
  await act(async () => {
    for (const listener of mockFrames)
      listener({
        topic: "study:r1",
        body: { case: "school", value: { event: { case: "roomClosed", value: { roomId: "r1" } } } },
      });
  });
  await screen.findByText("この部屋は閉じたよ");
  // Its menu went with it.
  expect(screen.queryByTestId("room-menu")).toBeNull();

  mockRoomId = "r2";
  await view.rerender(page());
  await screen.findByTestId("room-menu");
  expect(screen.queryByText("この部屋は閉じたよ")).toBeNull();
});

it("keeps what everybody studied when the host pauses, with no read in between", async () => {
  mockMe = "someone";
  const readAt = Date.now();
  const timer = (state: school.TimerState, serverMs: number) =>
    create(school.TimerSnapshotSchema, {
      mode: school.StudyMode.STOPWATCH,
      state,
      serverTime: timestampFromMs(serverMs),
    });
  signIn(roomOf({ timer: timer(school.TimerState.RUNNING, readAt) }));
  await show(<RoomScreen />);
  await screen.findByText("0分");
  const paused = timer(school.TimerState.PAUSED, readAt + 185_000);
  await act(async () => {
    for (const listener of mockFrames)
      listener({
        topic: "study:r1",
        body: { case: "school", value: { event: { case: "roomTimer", value: paused } } },
      });
  });
  await screen.findByText("3分");
});

it("lets someone outside join, and runs no timer for them", async () => {
  mockMe = "guest";
  const sent = signIn(roomOf({ joined: false }));
  await show(<RoomScreen />);
  expect(await screen.findByTestId("room-join")).toBeTruthy();
  expect(screen.queryByTestId("room-start")).toBeNull();
  await fireEvent.press(screen.getByTestId("room-join"));
  await waitFor(() => expect(sent.join).toEqual([{ roomId: "r1", subjectId: "" }]));
});

it("shares a room from its menu, and reports it with the categories of every report", async () => {
  mockMe = "guest";
  signIn(roomOf());
  await show(<RoomScreen />);
  await fireEvent.press(await screen.findByTestId("room-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-share"));
  expect(await screen.findByText("チャットで送る")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("room-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-report"));
  expect(await screen.findByTestId("report-IMPERSONATION")).toBeTruthy();
});

it("says a room that is gone is gone", async () => {
  signIn(roomOf({ closedAt: { seconds: 1n, nanos: 0 } as never }));
  await show(<RoomScreen />);
  expect(await screen.findByText("この部屋は閉じたよ")).toBeTruthy();
});

it("opens a room with a title and goes into it", async () => {
  const sent = signIn(roomOf());
  await show(<NewRoomFields onDone={jest.fn()} />);
  await fireEvent.changeText(screen.getByTestId("room-title"), "テスト前もくもく会");
  await act(async () => {
    await fireEvent.press(screen.getByTestId("room-create"));
  });
  await waitFor(() => expect(sent.create).toHaveLength(1));
  expect(sent.create?.[0]).toMatchObject({ title: "テスト前もくもく会", memberCap: 0 });
  expect(router.push).toHaveBeenCalledWith("/school/room?roomId=r1");
});

it("joins the room that was pressed on however late it is read", async () => {
  mockMe = "guest";
  const late = lateAnswer(async () => ({ room: roomOf({ joined: false }) }));
  const sent = signIn(roomOf({ joined: false }), late.read);
  askToJoin("r1", "/school/room");
  await show(<RoomScreen />);
  expect(sent.join).toBeUndefined();
  await late.comes();
  await waitFor(() => expect(sent.join).toHaveLength(1));
});
