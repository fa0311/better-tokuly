import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type ExitReason,
  type LiveRoom,
  type VoiceDoor,
  type VoiceGuest,
  type VoiceRoom,
  type VoiceState,
  voiceSession,
} from "./session";

/** A LiveKit room: what it was told, and its events to fire by hand. */
function fakeRoom(canPublish = true) {
  const handlers = new Map<string, ((...args: unknown[]) => void)[]>();
  const tracks = new Map<string, { track?: unknown }>();
  const localParticipant = {
    identity: "me",
    isSpeaking: false,
    isMicrophoneEnabled: false,
    permissions: { canPublish },
    audioTrackPublications: tracks,
    async setMicrophoneEnabled(on: boolean) {
      localParticipant.isMicrophoneEnabled = on;
      if (on) tracks.set("mic", { track: "mic" });
    },
    async unpublishTrack() {
      tracks.clear();
      localParticipant.isMicrophoneEnabled = false;
    },
  };
  return {
    on: (event: string, listener: (...args: unknown[]) => void) =>
      handlers.set(event, [...(handlers.get(event) ?? []), listener]),
    fire: (event: string, ...args: unknown[]) => {
      for (const listener of handlers.get(event) ?? []) listener(...args);
    },
    connect: async () => {},
    canPlaybackAudio: true,
    localParticipant,
    remoteParticipants: new Map(),
    closed: false,
  } satisfies LiveRoom & Record<string, unknown>;
}
type FakeRoom = ReturnType<typeof fakeRoom>;

function setup() {
  let state: VoiceState = { active: null, exit: null };
  const rooms: FakeRoom[] = [];
  const log: string[] = [];
  const answers = { leave: true, microphone: true, canPublish: true };
  let back: (() => void) | undefined;
  const voice = voiceSession<FakeRoom>(
    {
      getState: () => state,
      setState: (change) => {
        state = { ...state, ...change };
      },
    },
    {
      async open() {
        const room = fakeRoom(answers.canPublish);
        rooms.push(room);
        return room;
      },
      async close(room) {
        room.closed = true;
      },
      askMicrophone: async () => answers.microphone,
      noMicrophone: () => log.push("no microphone"),
      backOnline: async () => {},
      askToLeave: async ({ left, title, to }) => {
        log.push(`leave ${left} ${title} for ${to}?`);
        return answers.leave;
      },
      offerBack: (room, go) => {
        log.push(`back to ${room.title}?`);
        back = go;
      },
    },
  );
  const door = (
    kind: VoiceRoom["kind"],
    id: string,
    change: Partial<VoiceDoor> = {},
  ): VoiceDoor => ({
    room: { kind, id, title: id, emoji: "" },
    mayTalk: true,
    opensMicrophone: kind !== "space",
    enter: async () => {
      log.push(`enter ${id}`);
      return { credentials: { url: "ws://", token: id } };
    },
    leave: async () => void log.push(`left ${id}`),
    whyOutside: async () => null,
    refusal: () => null,
    failed: () => log.push(`failed ${id}`),
    ...change,
  });
  return {
    voice,
    door,
    log,
    rooms,
    answers,
    state: () => state,
    goBack: () => back?.(),
    last: () => rooms.at(-1) as FakeRoom,
  };
}

/** Lets everything that waits for a promise go on. */
const settle = () => vi.advanceTimersByTimeAsync(0);

describe("the voice session", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("enters a hangout with the microphone open, and a room without", async () => {
    const { voice, door, state } = setup();
    expect(await voice.enter(door("hangout", "h1"))).toBe(true);
    expect(state().active).toMatchObject({ kind: "hangout", phase: "connected", micOn: true });
    await voice.enter(door("space", "s1"));
    expect(state().active).toMatchObject({ kind: "space", phase: "connected", micOn: false });
  });

  it("is never in two rooms: the first is closed and told before the second is entered", async () => {
    const { voice, door, log, rooms } = setup();
    await voice.enter(door("hangout", "h1"));
    await voice.enter(door("space", "s1"));
    expect(log).toEqual(["enter h1", "left h1", "enter s1"]);
    expect(rooms.map((room) => room.closed)).toEqual([true, false]);
  });

  it("leaves the first of two that are entered at once", async () => {
    const { voice, door, rooms, state } = setup();
    await Promise.all([voice.enter(door("hangout", "h1")), voice.enter(door("space", "s1"))]);
    expect(state().active).toMatchObject({ id: "s1", phase: "connected" });
    expect(rooms.filter((room) => !room.closed)).toHaveLength(1);
  });

  it("asks before another room, naming what is left, and not before the same one", async () => {
    const { voice, door, log, answers } = setup();
    expect(await voice.mayLeaveFor({ kind: "call" })).toBe(true);
    await voice.enter(door("space", "s1", { hosting: () => true }));
    expect(await voice.mayLeaveFor({ kind: "space", id: "s1" })).toBe(true);
    expect(log).toEqual(["enter s1"]);
    answers.leave = false;
    expect(await voice.mayLeaveFor({ kind: "hangout", id: "h1" })).toBe(false);
    expect(log.at(-1)).toBe("leave host s1 for hangout?");
  });

  it("says goodbye to a room for a call, and offers the way back when it ends", async () => {
    const { voice, door, log, state, goBack } = setup();
    await voice.enter(door("hangout", "h1"));
    const call: VoiceGuest = {
      room: { kind: "call", id: "", title: "", emoji: "" },
      letGo: () => void log.push("hung up"),
    };
    await voice.lend(call);
    expect(state().active).toBeNull();
    expect(voice.current()?.kind).toBe("call");
    voice.giveBack(call);
    expect(log).toEqual(["enter h1", "left h1", "back to h1?"]);
    goBack();
    await settle();
    expect(state().active).toMatchObject({ id: "h1", phase: "connected" });
  });

  it("ends the call that a room is entered from, and then offers nothing", async () => {
    const { voice, door, log } = setup();
    await voice.enter(door("hangout", "h1"));
    const call: VoiceGuest = {
      room: { kind: "call", id: "", title: "", emoji: "" },
      letGo: () => {
        log.push("hung up");
        voice.giveBack(call);
      },
    };
    await voice.lend(call);
    await voice.enter(door("space", "s1"));
    expect(log).toEqual(["enter h1", "left h1", "hung up", "enter s1"]);
  });

  it("comes back after a lost connection, muted when sent off stage meanwhile", async () => {
    const { voice, door, last, answers, state } = setup();
    await voice.enter(door("space", "s1"));
    await voice.toggleMicrophone();
    expect(state().active?.micOn).toBe(true);
    answers.canPublish = false;
    last().fire("disconnected", 0);
    expect(state().active?.phase).toBe("reconnecting");
    await settle();
    expect(state().active).toMatchObject({ phase: "connected", micOn: false });
    expect(last().localParticipant.isMicrophoneEnabled).toBe(false);
  });

  it.each<[string, number, Partial<VoiceDoor>, ExitReason]>([
    ["entered elsewhere", 2, {}, "elsewhere"],
    [
      "taken out by a moderator",
      4,
      { whyOutside: async (cut) => (cut ? "removed" : null) },
      "removed",
    ],
    [
      "refused for good",
      0,
      {
        whyOutside: () => Promise.reject(new Error("gone")),
        refusal: () => "closed",
      },
      "closed",
    ],
    ["never back online", 0, { whyOutside: () => Promise.reject(new Error("offline")) }, "lost"],
  ])("says why the person is outside: %s", async (_what, reason, change, expected) => {
    const { voice, door, last, state } = setup();
    await voice.enter(door("space", "s1", change));
    last().fire("disconnected", reason);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(state()).toMatchObject({ active: null, exit: { id: "s1", reason: expected } });
  });

  it("takes the microphone off at once in the audience, and connects anew when LiveKit does not follow", async () => {
    const { voice, door, rooms, last, state, answers } = setup();
    await voice.enter(door("space", "s1"));
    await voice.toggleMicrophone();
    voice.setMayTalk(false);
    await settle();
    expect(state().active).toMatchObject({ mayTalk: false, micOn: false, micPublished: false });
    expect(last().localParticipant.audioTrackPublications.size).toBe(0);
    answers.canPublish = false;
    await vi.advanceTimersByTimeAsync(4000);
    expect(rooms).toHaveLength(2);
    expect(state().active).toMatchObject({ canPublish: false, phase: "connected" });
  });

  it("goes on without a microphone that is refused", async () => {
    const { voice, door, answers, state } = setup();
    answers.microphone = false;
    await voice.enter(door("hangout", "h1"));
    expect(state().active).toMatchObject({ phase: "connected", micOn: false });
  });

  it("does not enter what fails, and says it once", async () => {
    const { voice, door, log, state } = setup();
    const failing = door("space", "s1", { enter: () => Promise.reject(new Error("no")) });
    expect(await voice.enter(failing)).toBe(false);
    expect(state()).toEqual({ active: null, exit: null });
    expect(log).toEqual(["failed s1"]);
  });
});
