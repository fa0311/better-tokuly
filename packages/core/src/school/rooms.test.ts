import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, type MessageInitShape, school } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  createRoomRequest,
  hostControls,
  newRoomForm,
  otherRooms,
  roomFormOf,
  roomWithTimer,
  updateRoomRequest,
} from "./rooms";
import { studiedSeconds, type TimerView, timerAt } from "./timer";

const view = (init: Partial<TimerView>): TimerView => ({
  mode: school.StudyMode.POMODORO,
  state: school.TimerState.RUNNING,
  phase: school.TimerPhase.WORK,
  round: 1,
  rounds: 4,
  elapsedMs: 0,
  remainingMs: 0,
  phaseMs: 0,
  workSinceMs: 0,
  ...init,
});

const room = create(school.StudyRoomSchema, {
  id: "r1",
  title: "テスト前",
  audience: school.RoomAudience.PUBLIC,
  memberCap: 10,
  timer: { mode: school.StudyMode.STOPWATCH },
});

const T0 = Date.UTC(2026, 10, 24, 9, 0, 0);
const MINUTE = 60_000;
const { WORK, BREAK } = school.TimerPhase;
const { IDLE, RUNNING, PAUSED } = school.TimerState;

/** A room's timer as the server sent it `minutes` after T0. */
const timerSent = (
  minutes: number,
  init: MessageInitShape<typeof school.TimerSnapshotSchema>,
): school.TimerSnapshot =>
  create(school.TimerSnapshotSchema, {
    mode: school.StudyMode.STOPWATCH,
    serverTime: timestampFromMs(T0 + minutes * MINUTE),
    ...init,
  });

/** A room read at T0 with its timer running, its host 10 minutes in and somebody who just came. */
const running = (init: MessageInitShape<typeof school.TimerSnapshotSchema> = {}) =>
  create(school.StudyRoomSchema, {
    id: "r1",
    timer: timerSent(0, { state: RUNNING, elapsedSeconds: 600, ...init }),
    members: [{ studiedMs: 600_000 }, { studiedMs: 0 }],
  });

/** What everybody inside is shown to have studied, `minutes` after T0. */
const shown = (room: school.StudyRoom, minutes: number) =>
  room.members.map((member) => studiedSeconds(member, timerAt(room.timer, T0 + minutes * MINUTE)));

describe("a member's time in the room", () => {
  it("adds the work since the server counted", () => {
    expect(shown(running(), 1.5)).toEqual([690, 90]);
  });

  it("stands at what it had in a pause, and goes on from there", () => {
    const paused = roomWithTimer(running(), timerSent(3, { state: PAUSED, elapsedSeconds: 780 }));
    expect(shown(paused, 3)).toEqual([780, 180]);
    expect(shown(paused, 60)).toEqual([780, 180]);
    const resumed = roomWithTimer(paused, timerSent(60, { state: RUNNING, elapsedSeconds: 780 }));
    expect(shown(resumed, 60)).toEqual([780, 180]);
    expect(shown(resumed, 61)).toEqual([840, 240]);
  });

  it("keeps what it had when the timer begins again", () => {
    expect(shown(roomWithTimer(running(), timerSent(3, { state: IDLE })), 9)).toEqual([780, 180]);
  });

  it("keeps the work of a pomodoro through the break that follows it by itself", () => {
    const pomodoro = { workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, rounds: 4 };
    const mode = school.StudyMode.POMODORO;
    const room = running({ mode, pomodoro, phase: WORK });
    // 10 of the 25 minutes were over at T0.
    expect(shown(room, 15)).toEqual([1500, 900]);
    expect(shown(room, 17)).toEqual([1500, 900]);
    // The server announces the break: nothing changes for who looks.
    const told = roomWithTimer(
      room,
      timerSent(16, { mode, pomodoro, state: RUNNING, phase: BREAK, elapsedSeconds: 1560 }),
    );
    expect(shown(told, 17)).toEqual([1500, 900]);
    expect(shown(told, 21)).toEqual([1560, 960]);
  });

  it("is the same in the list of who is studying, which carries the room's timer", () => {
    const timer = timerSent(0, { state: RUNNING, elapsedSeconds: 600 });
    const friend = create(school.StudyingFriendSchema, { studiedMs: 600_000, timer });
    const at = timerAt(friend.timer, T0 + 90_000);
    expect(studiedSeconds(friend, at)).toBe(shown(running(), 1.5)[0]);
  });

  it("loses no part of a second in a pause: 25 minutes of work are 25 minutes", () => {
    const pausedAt = roomWithTimer(running(), timerSent(10.0067, { state: PAUSED }));
    const resumed = roomWithTimer(pausedAt, timerSent(11.0067, { state: RUNNING }));
    expect(shown(resumed, 26)).toEqual([600 + 25 * 60, 25 * 60]);
  });

  it("counts nothing twice when the same timer comes again, and leaves an older one", () => {
    const paused = timerSent(3, { state: PAUSED, elapsedSeconds: 780 });
    const once = roomWithTimer(running(), paused);
    expect(shown(roomWithTimer(once, paused), 9)).toEqual([780, 180]);
    // Pushed before the answer that is held was made.
    expect(roomWithTimer(once, timerSent(1, { state: RUNNING }))).toBe(once);
  });
});

describe("hostControls", () => {
  it("offers what the timer's state allows", () => {
    expect(hostControls(view({ state: school.TimerState.IDLE }))).toEqual({
      start: true,
      pause: false,
      resume: false,
      skip: false,
      reset: false,
    });
    expect(hostControls(view({}))).toMatchObject({ pause: true, skip: true, reset: true });
    expect(hostControls(view({ mode: school.StudyMode.STOPWATCH })).skip).toBe(false);
  });
});

describe("the room form", () => {
  it("asks for the server's size when none is typed", () => {
    expect(createRoomRequest({ ...newRoomForm(), title: " 数学 " }, "s1", ["u2"])).toMatchObject({
      title: "数学",
      memberCap: 0,
      subjectId: "s1",
      inviteUserIds: ["u2"],
    });
  });

  it("sends a change of timer only when it changed", () => {
    const form = roomFormOf(room);
    expect(updateRoomRequest(room, form).mode).toBe(school.StudyMode.UNSPECIFIED);
    expect(updateRoomRequest(room, { ...form, mode: school.StudyMode.POMODORO }).mode).toBe(
      school.StudyMode.POMODORO,
    );
  });
});

it("leaves the caller's own rooms out of a list", () => {
  const other = create(school.StudyRoomSchema, { id: "r2" });
  expect(otherRooms([room, other], [room]).map((each) => each.id)).toEqual(["r2"]);
});
