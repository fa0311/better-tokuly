import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type ExitReason,
  type LiveRoom,
  type VoiceDoor,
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
    isCameraEnabled: false,
    isScreenShareEnabled: false,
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
  const answers = { leave: true, microphone: true, canPublish: true, closing: Promise.resolve() };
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
        await answers.closing;
        room.closed = true;
      },
      askMicrophone: async () => answers.microphone,
      noMicrophone: () => log.push("no microphone"),
      async camera({ localParticipant }, on) {
        localParticipant.isCameraEnabled = on;
      },
      async screen({ localParticipant }, on) {
        localParticipant.isScreenShareEnabled = on;
      },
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
    opensMicrophone: () => kind !== "space",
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

  it("tells the server while the connection still closes: the page may be gone right after", async () => {
    const { voice, door, log, answers, state } = setup();
    await voice.enter(door("hangout", "h1"));
    answers.closing = new Promise(() => {});
    void voice.leave();
    expect(state().active).toBeNull();
    expect(log.at(-1)).toBe("left h1");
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
    await voice.enter(door("call", "c1"));
    expect(state().active).toMatchObject({ kind: "call", micOn: true });
    await voice.leave();
    expect(log).toEqual(["enter h1", "left h1", "enter c1", "left c1", "back to h1?"]);
    goBack();
    await settle();
    expect(state().active).toMatchObject({ id: "h1", phase: "connected" });
  });

  it("remembers that room from one call to the next", async () => {
    const { voice, door, log } = setup();
    await voice.enter(door("hangout", "h1"));
    await voice.enter(door("call", "c1"));
    await voice.enter(door("call", "c2"));
    expect(log).not.toContain("back to h1?");
    await voice.leave();
    expect(log).toContain("back to h1?");
  });

  it("offers no way back to who goes from the call to another room, or signs out", async () => {
    const { voice, door, log } = setup();
    await voice.enter(door("hangout", "h1"));
    await voice.enter(door("call", "c1"));
    await voice.enter(door("space", "s1"));
    await voice.enter(door("call", "c2"));
    await voice.leave({ wayBack: false });
    expect(log.filter((line) => line.startsWith("back"))).toEqual([]);
  });

  it("lets a call say that it is over, once: by itself, or with the way back", async () => {
    const over = vi.fn();
    const { voice, door, state } = setup();
    await voice.enter(door("call", "c1", { over }));
    voice.putOutside("call", "c1", "ended");
    await settle();
    expect(over).toHaveBeenLastCalledWith("ended", false);
    // A room shows why on its own screen; a call has none left.
    expect(state()).toEqual({ active: null, exit: null });
    await voice.enter(door("hangout", "h1"));
    await voice.enter(door("call", "c2", { over }));
    voice.putOutside("call", "c2", "ended");
    await settle();
    expect(over).toHaveBeenLastCalledWith("ended", true);
  });

  it("knows a call by the ID it gets on the way in", async () => {
    const { voice, door, state } = setup();
    const made = { id: "c9", credentials: { url: "ws://", token: "t" } };
    await voice.enter(door("call", "", { enter: async () => made }));
    expect(state().active?.id).toBe("c9");
    voice.putOutside("call", "c9", "ended");
    expect(state().active).toBeNull();
  });

  it("makes the call's screen small for the question, and large again for who stays", async () => {
    const { voice, door, state, answers } = setup();
    await voice.enter(door("call", "c1"));
    answers.leave = false;
    const asked = voice.mayLeaveFor({ kind: "space", id: "s1" });
    expect(state().active?.minimized).toBe(true);
    await asked;
    expect(state().active?.minimized).toBe(false);
  });

  it("brings the camera back with the connection, but not the screen", async () => {
    const { voice, door, last, state } = setup();
    await voice.enter(door("call", "c1", { opensCamera: () => true }));
    await voice.toggleScreen();
    expect(state().active).toMatchObject({ cameraOn: true, screenOn: true });
    last().fire("disconnected", 0);
    await settle();
    expect(state().active).toMatchObject({
      phase: "connected",
      micOn: true,
      cameraOn: true,
      screenOn: false,
    });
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
