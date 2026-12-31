import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, render } from "@testing-library/react-native";
import { create, school } from "@tokuly/api";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import { AppState, type AppStateStatus } from "react-native";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { cancelReminder, scheduleReminder } from "#/platform/notifications";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import SchoolBackground from "../background";
import { followAccount, loadSession, reminderFor, takeSession, useStudyTimer } from "../session";

jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
const mockFrames = new Set<(frame: unknown) => void>();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: unknown) => void) => {
      mockFrames.add(listener);
      return () => mockFrames.delete(listener);
    },
    start: () => {},
    subscribe: () => ({ release: () => {} }),
  }),
}));
jest.mock("#/platform/notifications", () => ({
  scheduleReminder: jest.fn(async () => {}),
  cancelReminder: jest.fn(async () => {}),
}));

const { RUNNING, PAUSED } = school.SessionState;

function session(state: school.SessionState): school.StudySession {
  return create(school.StudySessionSchema, {
    id: "st1",
    state,
    timer: create(school.TimerSnapshotSchema, {
      mode: school.StudyMode.STOPWATCH,
      state: state === PAUSED ? school.TimerState.PAUSED : school.TimerState.RUNNING,
      serverTime: timestampFromMs(Date.now()),
    }),
  });
}

/** A pomodoro (25/5, four rounds) `elapsedMinutes` in, as the server sends it now. */
function pomodoro(elapsedMinutes: number): school.StudySession {
  const inBreak = elapsedMinutes % 30 >= 25;
  const endsInMs = ((inBreak ? 30 : 25) - (elapsedMinutes % 30)) * 60_000;
  return create(school.StudySessionSchema, {
    id: "st1",
    state: RUNNING,
    timer: create(school.TimerSnapshotSchema, {
      mode: school.StudyMode.POMODORO,
      state: school.TimerState.RUNNING,
      phase: inBreak ? school.TimerPhase.BREAK : school.TimerPhase.WORK,
      elapsedSeconds: elapsedMinutes * 60,
      pomodoro: create(school.PomodoroConfigSchema, {
        workMinutes: 25,
        breakMinutes: 5,
        longBreakMinutes: 15,
        rounds: 4,
      }),
      serverTime: timestampFromMs(Date.now()),
      phaseEndsAt: timestampFromMs(Date.now() + endsInMs),
    }),
  });
}

/**
 * The phone with someone signed in whose timer the server has as `kept`
 * (a heartbeat answers with `beat`); `calls` lists what it was asked.
 */
async function open(
  kept: school.StudySession | undefined,
  beat = () => kept && session(kept.state),
) {
  const calls: string[] = [];
  const service = {
    getCurrentStudySession: async () => {
      calls.push("current");
      return { session: kept, heartbeatIntervalSeconds: 60, idleTimeoutSeconds: 900 };
    },
    heartbeatStudySession: async () => {
      calls.push("heartbeat");
      return { session: beat(), heartbeatIntervalSeconds: 60 };
    },
  };
  const account: Account = {
    sessionId: "s1",
    userId: "u1",
    api: { service: () => service } as never,
  };
  jest.mocked(currentAccount).mockReturnValue(account);
  jest.mocked(isActive).mockReturnValue(true);
  let appState: (state: AppStateStatus) => void = () => {};
  jest.spyOn(AppState, "addEventListener").mockImplementation((_type, listener) => {
    appState = listener as typeof appState;
    return { remove: () => {} } as never;
  });
  AppState.currentState = "active";
  const view = await render(
    <QueryClientProvider client={testQueryClient()}>
      <SchoolBackground />
    </QueryClientProvider>,
  );
  await act(async () => {});
  return {
    calls,
    view,
    to: (state: AppStateStatus) => act(async () => appState(state)),
    /** Lets `ms` of the phone's timers pass. */
    wait: (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms))),
  };
}

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(async () => {
  takeSession(undefined);
  // Every test's session is "st1": the one that ended in the test before is not over in the next.
  useStudyTimer.setState({ gone: undefined });
  jest.useRealTimers();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

it("tells of an invitation to a room, and the inbox does not tell of it too", async () => {
  const phone = await open(undefined);
  expect(isSaidHere("school.room_invite")).toBe(true);
  const invitation = {
    topic: "user:u1",
    body: {
      case: "school",
      value: {
        event: {
          case: "roomInvitation",
          value: {
            id: "r9",
            title: "数学部",
            host: { id: "u2", handle: "mio", displayName: "みお" },
          },
        },
      },
    },
  };
  await act(async () => {
    for (const listener of mockFrames) listener(invitation);
  });
  expect(said).toHaveBeenCalledWith("みおさんが「数学部」に招待してくれたよ");
  await phone.view.unmount();
  expect(isSaidHere("school.room_invite")).toBe(false);
});

it("says that a room was closed, but not on the phone that closes it, which says so itself", async () => {
  const phone = await open(undefined);
  const left = {
    topic: "user:u1",
    body: {
      case: "school",
      value: {
        event: {
          case: "roomLeft",
          value: { roomId: "r1", reason: school.RoomLeaveReason.CLOSED },
        },
      },
    },
  };
  const tell = () =>
    act(async () => {
      for (const listener of mockFrames) listener(left);
    });
  useStudyTimer.setState({ closing: "r1" });
  await tell();
  expect(said).not.toHaveBeenCalled();
  useStudyTimer.setState({ closing: undefined });
  await tell();
  expect(said).toHaveBeenCalledTimes(1);
  await phone.view.unmount();
});

it("tells a member of a closed room why they are out, and nothing of a timer that went silent", async () => {
  const phone = await open(session(RUNNING));
  // The server ends a member's session itself, and sends that end twice.
  const ended = { ...session(school.SessionState.ENDED), autoStopped: true };
  const events = [
    {
      case: "roomLeft",
      value: { roomId: "r1", reason: school.RoomLeaveReason.CLOSED, session: ended },
    },
    { case: "session", value: ended },
  ];
  for (const event of events)
    await act(async () => {
      for (const listener of mockFrames)
        listener({ topic: "", body: { case: "school", value: { event } } });
    });
  expect(said).toHaveBeenCalledTimes(1);
  await phone.view.unmount();
});

describe("the study timer in the background of the app", () => {
  it("speaks for a timer found running the moment it is found, then every interval", async () => {
    // Opened from the reminder minutes before the server's limit: the next interval would be too late.
    const phone = await open(session(RUNNING));
    expect(phone.calls).toEqual(["current", "heartbeat"]);
    await phone.wait(60_000);
    expect(phone.calls).toEqual(["current", "heartbeat", "heartbeat"]);
    await phone.view.unmount();
  });

  it("off screen: a last heartbeat and the reminder; back: the reminder goes and a heartbeat counts the gap", async () => {
    const phone = await open(session(RUNNING));
    phone.calls.length = 0;
    await phone.to("background");
    expect(phone.calls).toEqual(["heartbeat"]);
    expect(scheduleReminder).toHaveBeenCalledTimes(1);
    expect(scheduleReminder).toHaveBeenCalledWith("school.study.idle", expect.anything(), 780);

    // Nothing is sent from the background.
    await phone.wait(5 * 60_000);
    expect(phone.calls).toEqual(["heartbeat"]);

    jest.mocked(cancelReminder).mockClear();
    await phone.to("active");
    expect(cancelReminder).toHaveBeenCalledWith("school.study.idle");
    expect(phone.calls).toEqual(["heartbeat", "heartbeat"]);
    await phone.view.unmount();
  });

  it("off screen in a pomodoro: the reminder comes when the phase ends, not before the stopwatch's limit", async () => {
    const phone = await open(pomodoro(10), () => pomodoro(10));
    await phone.to("background");
    expect(scheduleReminder).toHaveBeenCalledWith(
      "school.study.idle",
      expect.objectContaining({ title: "集中タイムおわり！ おつかれさま" }),
      15 * 60,
    );
    await phone.view.unmount();
  });

  it("sends nothing and reminds of nothing without a timer", async () => {
    const phone = await open(undefined);
    await phone.to("background");
    await phone.wait(120_000);
    expect(phone.calls).toEqual(["current"]);
    expect(scheduleReminder).not.toHaveBeenCalled();
    await phone.view.unmount();
  });

  it("stops sending when the signed-in tree goes", async () => {
    const phone = await open(session(RUNNING));
    await phone.view.unmount();
    phone.calls.length = 0;
    await phone.wait(180_000);
    expect(phone.calls).toEqual([]);
  });
});

describe("when the reminder comes", () => {
  it("in a break: at its end", () => {
    const kept = pomodoro(27);
    takeSession(kept);
    expect(reminderFor(kept, 900, Date.now())).toEqual({
      seconds: 180,
      key: "break",
    });
  });

  it("never later than shortly before the server's limit, counted from the phase last heard", () => {
    // Last heard at minute 24 of a 4×25 pomodoro; going off screen at the
    // fourth round's end (the long break of 15 minutes is longer than what
    // is left of the limit, counted from minute 25).
    const kept = pomodoro(24 + 90);
    takeSession(kept);
    jest.setSystemTime(Date.now() + 60_000);
    expect(reminderFor(kept, 900, Date.now())).toEqual({
      seconds: 13 * 60,
      key: "idle",
    });
  });

  it("a stopwatch: shortly before the limit", () => {
    const kept = session(RUNNING);
    takeSession(kept);
    expect(reminderFor(kept, 900, Date.now())).toEqual({
      seconds: 780,
      key: "idle",
    });
  });
});

describe("asking the server for the timer", () => {
  it("lets a question asked again replace the one before, even when the older answer comes last", async () => {
    type Answer = { session?: school.StudySession; heartbeatIntervalSeconds: number };
    const answers: ((value: Answer) => void)[] = [];
    const service = {
      getCurrentStudySession: () => new Promise<Answer>((resolve) => answers.push(resolve)),
    };
    const account: Account = {
      sessionId: "s1",
      userId: "u1",
      api: { service: () => service } as never,
    };
    jest.mocked(isActive).mockReturnValue(true);
    followAccount(account);
    // On start, then on the first Welcome; meanwhile the server stopped the idle timer.
    const start = loadSession(account);
    const welcome = loadSession(account);
    answers[1]?.({ heartbeatIntervalSeconds: 60 });
    await welcome;
    answers[0]?.({ session: session(RUNNING), heartbeatIntervalSeconds: 60 });
    await start;
    expect(useStudyTimer.getState().session).toBeUndefined();
    expect(useStudyTimer.getState().loaded).toBe(true);
  });
});
