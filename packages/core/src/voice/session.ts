import pRetry from "p-retry";
import {
  SILENCE,
  SPEAKING_LINGER_MS,
  type VoiceParticipant,
  type Voices,
  voicesOf,
} from "./voices";

/** A place where people talk: what rings (a call), a friend group's room, a room with a stage. */
export interface VoiceRoom {
  kind: "call" | "hangout" | "space";
  id: string;
  /** Who or what it is, in the words the room is known by. */
  title: string;
  /** A hangout's; empty for the others. */
  emoji: string;
  /** What only a call has. */
  call?: CallRoom;
}

/** A call as the room it is. Its `id` is empty until the server has made it. */
export interface CallRoom {
  conversationId: string;
  /** Started as a video call. */
  video: boolean;
  startedByMe: boolean;
}

/**
 * Why the person is not inside any more although they did not leave:
 * - `removed` / `banned`: a moderator's doing;
 * - `ended`: the room is over; `closed`: the hangout is gone (or they are no member any more);
 * - `elsewhere`: they entered with another device or tab;
 * - `lost`: the connection could not be brought back.
 */
export type ExitReason = "removed" | "banned" | "ended" | "closed" | "elsewhere" | "lost";

export interface Exit {
  kind: VoiceRoom["kind"];
  id: string;
  reason: ExitReason;
}

/** The voice room this device is in, as every view of it reads it. */
export interface VoiceSession extends VoiceRoom {
  phase: "connecting" | "connected" | "reconnecting";
  /** By the room's own word this person may talk (in a space: they are on its stage). */
  mayTalk: boolean;
  /** The connection may send a microphone (LiveKit's word, which follows the room's). */
  canPublish: boolean;
  micOn: boolean;
  /** A microphone track is sent, open or muted. */
  micPublished: boolean;
  cameraOn: boolean;
  /** The others see this device's screen. */
  screenOn: boolean;
  /** Somebody else has been in the connection: until then nobody can be heard, answered or not. */
  met: boolean;
  /** Its screen was made small, so the app can be used while talking. */
  minimized: boolean;
  /** The browser refuses to play sound until the person taps. */
  audioBlocked: boolean;
  /** Bumped with every change: what the connection holds (who talks, who is muted) is read again. */
  revision: number;
}

export interface VoiceState {
  active: VoiceSession | null;
  /** The last involuntary exit, until the person has seen it or enters again. */
  exit: Exit | null;
}

/** What LiveKit needs to let this person in. */
export interface VoiceCredentials {
  url: string;
  token: string;
  canPublish?: boolean;
}

/** The server let the person in; with it, what the room said of itself and of them, where it did. */
export interface Admission {
  credentials: VoiceCredentials | undefined;
  /** Of a call, which the server makes on the way in. */
  id?: string;
  call?: CallRoom;
  title?: string;
  mayTalk?: boolean;
}

/**
 * A room as the session goes in and out of it: the questions only that kind of room can ask its
 * server. Each is made by whoever enters, and keeps the account it was made for.
 */
export interface VoiceDoor {
  room: VoiceRoom;
  mayTalk: boolean;
  /** Everybody in it talks: the microphone opens on the way in. Asked once the server let them in. */
  opensMicrophone(): boolean;
  /** The camera opens on the way in. */
  opensCamera?(): boolean;
  /** Asks the server to be let in, the first time and after a lost connection; null: no longer wanted. */
  enter(): Promise<Admission | null>;
  /** Tells the server that the person left. What fails is the door's to swallow. */
  leave(): Promise<void>;
  /** Asks the server why the person is outside; null while they are welcome. `cut`: it was a moderator's or the end's doing. */
  whyOutside(cut: boolean): Promise<ExitReason | null>;
  /** The reason in an error of `enter` or `whyOutside` that no later try would change. */
  refusal(error: unknown): ExitReason | null;
  /** The room waits for this person, its host, only so long. */
  hosting?(): boolean;
  /** Entering failed: says so, and tells the server if it had let them in. */
  failed(error: unknown): void;
  /**
   * They are outside although they did not leave. A room without this shows why on its own screen
   * (`VoiceState.exit`). `told`: the way back to the room before it was offered, which said it is over.
   */
  over?(reason: ExitReason, told: boolean): void;
}

/** What is used of a LiveKit room. Its library is loaded by the client, when somebody first talks. */
export interface LiveRoom {
  // biome-ignore lint/suspicious/noExplicitAny: each event of LiveKit has its own arguments.
  on(event: string, listener: (...args: any[]) => void): unknown;
  connect(url: string, token: string): Promise<void>;
  canPlaybackAudio: boolean;
  localParticipant: VoiceParticipant & {
    permissions?: { canPublish: boolean };
    audioTrackPublications: ReadonlyMap<string, { track?: unknown }>;
    isCameraEnabled: boolean;
    isScreenShareEnabled: boolean;
    setMicrophoneEnabled(on: boolean): Promise<unknown>;
    // biome-ignore lint/suspicious/noExplicitAny: a LiveKit track, handed back as it came.
    unpublishTrack(track: any): Promise<unknown>;
  };
  remoteParticipants: ReadonlyMap<string, VoiceParticipant>;
}

/** What the device does for the session. */
export interface VoiceMedia<Room extends LiveRoom> {
  /** A new connection, not connected yet, with the device's sound ready for it. */
  open(room: VoiceRoom): Promise<Room>;
  close(room: Room): Promise<void>;
  /** The question before the microphone opens. */
  askMicrophone(room: VoiceRoom): Promise<boolean>;
  /** The microphone did not open although it was allowed. */
  noMicrophone(room: VoiceRoom): void;
  /** Turns the camera on, asking first, or off; says so when it did not open. */
  camera(connection: Room, on: boolean): Promise<void>;
  /** Shows the others this device's screen, which its system asks about, or stops. */
  screen(connection: Room, on: boolean): Promise<void>;
  /** Resolves when it is worth trying again: the network is back, or a moment that grows with every try. */
  backOnline(attempt: number): Promise<void>;
  /** The one step from a room to the next: `question` says what is left (`leaveQuestion`). */
  askToLeave(question: LeaveQuestion): Promise<boolean>;
  /** A call that took the person out of `room` is over: the way back. */
  offerBack(room: VoiceRoom, back: () => void): void;
}

/** The question's texts, by their keys in the `voice` namespace. */
export interface LeaveQuestion {
  left: "call" | "hangout" | "space" | "host";
  title: string;
  to: VoiceRoom["kind"];
}

/** Where the state is kept: a store of the client's, which its views follow. */
interface Store {
  getState(): VoiceState;
  setState(state: Partial<VoiceState>): void;
}

/** Tries to get back in after LiveKit gave a connection up, before calling it lost. */
const TRIES = 6;
/** LiveKit changes what an open connection may do by itself; after this long it did not. */
const PERMISSION_MS = 4000;

/** LiveKit's reasons for a connection that is over, by value. */
const DUPLICATE_IDENTITY = 2;
const CUT = [4, 5]; // PARTICIPANT_REMOVED, ROOM_DELETED

const CHANGES = [
  "participantConnected",
  "participantDisconnected",
  "trackMuted",
  "trackUnmuted",
  "trackPublished",
  "trackUnpublished",
  "trackSubscribed",
  "trackUnsubscribed",
  "localTrackPublished",
  "localTrackUnpublished",
];

const same = (a: Pick<VoiceRoom, "kind" | "id"> | null | undefined, kind: string, id: string) =>
  a?.kind === kind && a.id === id;

/**
 * The one voice session of a client: one room at a time, one connection, one place that holds the
 * microphone. It lives outside the views, so talking goes on while the person moves around, and
 * the room's screen and the small player are two views of the same thing.
 *
 * LiveKit's own React components keep a session inside a tree of views; this one is told what
 * happened by the server's events and by whoever enters, wherever they are.
 */
export function voiceSession<Room extends LiveRoom>(store: Store, media: VoiceMedia<Room>) {
  let connection: Room | null = null;
  let door: VoiceDoor | null = null;
  /** The room a call took the person out of. */
  let interrupted: VoiceDoor | null = null;
  /** Counts every entering and leaving, so work that finishes late can tell it is stale. */
  let generation = 0;
  let permissionTimer: ReturnType<typeof setTimeout> | undefined;
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  /** When each person was last heard talking, by user ID. */
  const lastSpoke = new Map<string, number>();

  const active = () => store.getState().active;

  function update(change: Partial<VoiceSession>): void {
    const session = active();
    if (session)
      store.setState({ active: { ...session, ...change, revision: session.revision + 1 } });
  }

  /** What the connection sends of this person: a moderator's mute or the system's own button changes it too. */
  const sent = ({ localParticipant: me }: Room) => ({
    micOn: me.isMicrophoneEnabled,
    micPublished: me.audioTrackPublications.size > 0,
    cameraOn: me.isCameraEnabled,
    screenOn: me.isScreenShareEnabled,
  });

  /**
   * Lets go of the connection and the devices. After a call that took the person out of a room, the
   * way back is offered, unless they are on their way somewhere else (`wayBack` false).
   */
  async function close(exit: Exit | null = null, wayBack = true): Promise<void> {
    generation++;
    clearTimeout(permissionTimer);
    clearTimeout(quietTimer);
    lastSpoke.clear();
    const leaving = connection;
    const at = door;
    const back = wayBack ? interrupted : null;
    connection = null;
    door = null;
    interrupted = null;
    store.setState({ active: null, exit: at?.over ? null : exit });
    if (leaving) await media.close(leaving);
    // Gone somewhere else while the connection closed.
    const offers = back !== null && door === null;
    if (offers) media.offerBack(back.room, () => void enter(back));
    if (exit) at?.over?.(exit.reason, offers);
  }

  async function connect(
    { credentials, ...told }: Admission,
    mine: number,
    opens: { microphone: boolean; camera: boolean },
  ) {
    if (!credentials) throw new Error("let in without credentials");
    if (door)
      door = {
        ...door,
        room: {
          ...door.room,
          ...(told.title && { title: told.title }),
          ...(told.id && { id: told.id }),
          ...(told.call && { call: told.call }),
        },
      };
    update(told);
    const at = door?.room;
    const previous = connection;
    connection = null;
    if (previous) await media.close(previous);
    if (mine !== generation || !at) return;
    const session = await media.open(at);
    // The person left while it opened.
    if (mine !== generation) return void media.close(session);
    connection = session;
    const me = session.localParticipant;
    const current = () => connection === session && mine === generation;
    const on = (event: string, listener: (...args: never[]) => void) =>
      session.on(event, (...args) => current() && listener(...(args as never[])));

    const met = () => (session.remoteParticipants.size > 0 ? { met: true } : {});
    // A moderator's mute, a demotion, or the person's own tap: the button follows the track.
    for (const event of CHANGES) on(event, () => update({ ...sent(session), ...met() }));
    on("activeSpeakersChanged", (speakers: readonly VoiceParticipant[]) => {
      const now = Date.now();
      for (const speaker of speakers) lastSpoke.set(speaker.identity, now);
      update({});
      // Looked at again once the last voice has been quiet for the linger.
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => current() && update({}), SPEAKING_LINGER_MS + 50);
    });
    on("participantPermissionsChanged", (_before: unknown, participant: unknown) => {
      if (participant !== me) return;
      const canPublish = Boolean(me.permissions?.canPublish);
      update({ canPublish, micOn: canPublish && me.isMicrophoneEnabled });
    });
    on("reconnecting", () => update({ phase: "reconnecting" }));
    on("signalReconnecting", () => update({ phase: "reconnecting" }));
    on("reconnected", () => update({ phase: "connected" }));
    on("audioPlaybackChanged", () => update({ audioBlocked: !session.canPlaybackAudio }));
    on("disconnected", (reason?: number) => void disconnected(mine, reason));

    await session.connect(credentials.url, credentials.token);
    if (!current()) return void media.close(session);
    const canPublish = me.permissions?.canPublish ?? Boolean(credentials.canPublish);
    update({ phase: "connected", canPublish, audioBlocked: !session.canPlaybackAudio, ...met() });
    // Only where the server lets this person talk: sent off stage meanwhile, they come back muted.
    if (opens.microphone && canPublish) await setMicrophone(true);
    if (opens.camera && canPublish && current()) await setCamera(true);
  }

  /**
   * LiveKit gave the connection up. The server decides what is true: someone who was removed,
   * banned or left behind by a room that ended lands on that and is not reconnected. Anyone else
   * is still welcome: the session says "reconnecting", waits for the network and enters again.
   */
  async function disconnected(mine: number, reason: number | undefined): Promise<void> {
    const session = active();
    const at = door;
    if (!session || !at) return;
    const { kind, id } = session;
    if (reason === DUPLICATE_IDENTITY) return close({ kind, id, reason: "elsewhere" });
    const cut = CUT.includes(reason ?? 0);
    const opens = { microphone: session.micOn, camera: session.cameraOn };
    // What the system asks about each time, the screen, is not taken up again by itself.
    update({
      phase: "reconnecting",
      micOn: false,
      micPublished: false,
      cameraOn: false,
      screenOn: false,
    });
    try {
      await pRetry(
        async (attempt) => {
          if (attempt > 1) await media.backOnline(attempt - 1);
          if (mine !== generation) return;
          const outside = await at.whyOutside(cut);
          if (mine !== generation) return;
          if (outside) return void close({ kind, id, reason: outside });
          const admission = await at.enter();
          if (mine !== generation) return;
          if (!admission) return void close();
          await connect(admission, mine, opens);
        },
        // The wait between tries is `backOnline`'s: it ends early when the network is back.
        {
          retries: TRIES - 1,
          minTimeout: 0,
          shouldRetry: ({ error }) => at.refusal(error) === null,
        },
      );
    } catch (error) {
      // Refused for good, or the network, the API or LiveKit did not come back in time.
      if (mine === generation) void close({ kind, id, reason: at.refusal(error) ?? "lost" });
    }
  }

  /** Puts the connection aside for one made with what the server allows this person now. */
  async function reconnect(): Promise<boolean> {
    const at = door;
    if (!at) return false;
    const mine = generation;
    try {
      const admission = await at.enter();
      if (mine !== generation || !admission) return false;
      await connect(admission, mine, { microphone: false, camera: false });
      return mine === generation;
    } catch (error) {
      if (mine === generation) at.failed(error);
      return false;
    }
  }

  async function setMicrophone(on: boolean): Promise<void> {
    const session = connection;
    const at = door;
    if (!session || !at) return;
    if (on && !(await media.askMicrophone(at.room))) return;
    if (connection !== session) return;
    const me = session.localParticipant;
    try {
      await me.setMicrophoneEnabled(on);
    } catch {
      if (on && connection === session) media.noMicrophone(at.room);
    }
    if (connection === session) update(sent(session));
  }

  async function setCamera(on: boolean): Promise<void> {
    const session = connection;
    if (!session) return;
    await media.camera(session, on);
    if (connection === session) update(sent(session));
  }

  /** Takes the microphone off the connection altogether, not just muted. */
  async function dropMicrophone(): Promise<void> {
    const session = connection;
    if (!session) return;
    update({ micOn: false });
    const me = session.localParticipant;
    for (const { track } of [...me.audioTrackPublications.values()])
      if (track) await me.unpublishTrack(track).catch(() => {});
    if (connection === session) update({ micOn: false, micPublished: false });
  }

  /**
   * Out of the room the person is in; the server hears of it. `wayBack` false: not by a tap of
   * theirs on the way out (they sign out, a broadcast takes the microphone), so nothing is offered.
   */
  async function leave({ wayBack = true } = {}): Promise<void> {
    const at = door;
    if (!at) return;
    // Told while the connection closes, not after it: whoever hangs up may close the page at once.
    const told = at.leave();
    await close(null, wayBack);
    await told;
  }

  /**
   * Before entering `to`: whether the person leaves where they are for it. True at once when they
   * are nowhere, or are in this very room.
   */
  async function mayLeaveFor(to: { kind: VoiceRoom["kind"]; id?: string }): Promise<boolean> {
    const from = active();
    if (!from || (to.id && same(from, to.kind, to.id))) return true;
    const left = door?.hosting?.() ? "host" : from.kind;
    // A screen over the whole app steps aside for the question, and comes back when they stay.
    update({ minimized: true });
    const leaves = await media.askToLeave({ left, title: from.title, to: to.kind });
    if (!leaves && same(active(), from.kind, from.id)) update({ minimized: from.minimized });
    return leaves;
  }

  /** Goes in; whatever the person was in is left first (`mayLeaveFor` has asked). */
  async function enter(at: VoiceDoor): Promise<boolean> {
    // A call is an interruption: the room it takes them out of is kept for the way back, also from
    // one call to the next.
    let before: VoiceDoor | null = null;
    // Somebody quick may have entered another one meanwhile: that is left too.
    while (door) {
      before = door.room.kind === "call" ? interrupted : door;
      await leave({ wayBack: false });
    }
    const mine = ++generation;
    door = at;
    interrupted = at.room.kind === "call" ? before : null;
    store.setState({
      active: {
        ...at.room,
        phase: "connecting",
        mayTalk: at.mayTalk,
        canPublish: false,
        micOn: false,
        micPublished: false,
        cameraOn: false,
        screenOn: false,
        met: false,
        minimized: false,
        audioBlocked: false,
        revision: 0,
      },
      exit: null,
    });
    try {
      const admission = await at.enter();
      if (mine !== generation) return false;
      if (!admission) {
        await close();
        return false;
      }
      await connect(admission, mine, {
        microphone: at.opensMicrophone(),
        camera: at.opensCamera?.() ?? false,
      });
      return mine === generation;
    } catch (error) {
      if (mine !== generation) return false;
      await close();
      at.failed(error);
      return false;
    }
  }

  return {
    current: (): VoiceRoom | null => active(),
    mayLeaveFor,
    enter,
    leave,

    /** The connection, for what only the client's views read of it. */
    connection: () => connection,

    /** The server says the person is outside (an event): closes without leaving again. */
    putOutside(
      kind: VoiceRoom["kind"],
      id: string,
      reason: ExitReason,
      /** The person did this themselves: it is no news to them. */
      expected = false,
    ): void {
      const { exit } = store.getState();
      if (same(active(), kind, id)) return void close(expected ? null : { kind, id, reason });
      // The connection was cut before the event said why: a moderator's reason replaces the guess.
      if (same(exit, kind, id) && (reason === "removed" || reason === "banned"))
        store.setState({ exit: { kind, id, reason } });
    },

    /** The person has seen why they are outside. */
    acknowledgeExit(): void {
      store.setState({ exit: null });
    },

    /**
     * The person may talk from now on, or no longer. LiveKit switches the open connection by
     * itself; should that not have happened a moment later, it is replaced by a new one.
     */
    setMayTalk(mayTalk: boolean): void {
      if (!connection) return;
      clearTimeout(permissionTimer);
      update({ mayTalk });
      // Back in the audience: the microphone goes at once, whatever LiveKit has heard so far.
      if (!mayTalk) void dropMicrophone();
      const mine = generation;
      permissionTimer = setTimeout(() => {
        if (mine !== generation || !connection) return;
        if (Boolean(connection.localParticipant.permissions?.canPublish) !== mayTalk)
          void reconnect();
      }, PERMISSION_MS);
    },

    /** Mutes or unmutes the person's own microphone. */
    async toggleMicrophone(): Promise<void> {
      const session = active();
      if (!connection || !session) return;
      // On stage by the server's word, but this connection still holds a listener's permissions.
      if (!session.micOn && !connection.localParticipant.permissions?.canPublish)
        if (!(await reconnect())) return;
      await setMicrophone(!session.micOn);
    },

    toggleCamera: () => setCamera(!active()?.cameraOn),

    /** Shows the others this device's screen, or stops. */
    async toggleScreen(): Promise<void> {
      const session = connection;
      if (!session) return;
      await media.screen(session, !session.localParticipant.isScreenShareEnabled);
      if (connection === session) update(sent(session));
    },

    /** Makes the room's screen small, or large again. */
    setMinimized: (minimized: boolean) => update({ minimized }),

    /** The browser may play sound now, or still not. */
    soundAsked(): void {
      if (connection) update({ audioBlocked: !connection.canPlaybackAudio });
    },

    /** Who can be heard in the room the person is in. */
    voices(): Voices {
      if (!connection || active()?.phase === "connecting") return SILENCE;
      return voicesOf(
        [connection.localParticipant, ...connection.remoteParticipants.values()],
        lastSpoke,
        Date.now(),
      );
    },
  };
}

export type Voice<Room extends LiveRoom = LiveRoom> = ReturnType<typeof voiceSession<Room>>;
