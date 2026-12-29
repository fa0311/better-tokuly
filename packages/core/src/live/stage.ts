import { create } from "@bufbuild/protobuf";
import { common, errorReason, live, toMillis } from "@tokuly/api";
import type { ClientSource } from "../query";
import { defaultChatSettings } from "./chat-rules";
import { liveKeys } from "./keys";
import { type StreamForm, streamChanges, streamForm, streamToCreate } from "./stream-form";

const { StreamStatus } = live;

/**
 * Going live, as both apps do it: one screen that opens on the camera's own picture, with the
 * title and the audience over it, one button that goes on air, and everything else in a settings
 * sheet. The screen is the same before the stream exists, while it is on air and after it. Here is
 * what the button does and what the line over it says, and what a new stream starts out with; the
 * camera and the connection stay in each app.
 */

/** Where the picture comes from: this device, or software that sends it with the stream's key. */
export type StageSource = "camera" | "screen" | "encoder";

/** What is said before a studio's camera is asked for: what for, and how to go live without it. */
export const studioCameraQuestion = (
  t: (key: string) => string,
  /** Whether this device can show its screen on the stream; a phone cannot. */
  sharesScreen: boolean,
) => ({
  reason: t("live:publish.cameraWhy"),
  fallback: t(sharesScreen ? "live:stage.cameraFallback" : "live:stage.cameraFallbackPhone"),
});

/** The connection that sends this device's picture. */
export type SendPhase = "idle" | "connecting" | "sending";

export type StageAction =
  /** Goes on air: makes the stream if there is none yet, sends the picture, starts it. */
  | "goLive"
  /** Makes a stream with a planned start; nothing is sent. */
  | "schedule"
  /** Sends the picture again to a stream that is still on air. */
  | "resume"
  | "end"
  /** The stream is over: how it went. */
  | "results"
  /** It was called off before it began: another one. */
  | "again";

/** What the button says, as keys of the `live` strings; going on air has words of its own. */
export const STAGE_ACTION_KEYS = {
  schedule: "form.createScheduled",
  resume: "stage.resume",
  end: "control.end",
  results: "analytics.open",
  again: "stage.again",
} as const;

export interface StageView {
  action: StageAction;
  /** Whether it can be pressed. */
  ready: boolean;
  /** `stage.note.<note>`: what is happening and what the button will do, always said. */
  note:
    | "before"
    | "schedule"
    | "planned"
    | "connecting"
    | "onAir"
    | "lost"
    | "encoderFirst"
    | "encoderWaiting"
    | "encoderWaitingAuto"
    | "encoderReady"
    | "encoderStarting"
    | "encoderOnAir"
    | "encoderLost"
    | "encoderSecond"
    | "over"
    | "calledOff";
}

/** How long the control room says that another encoder was refused; one that keeps trying keeps it there. */
const SECOND_ENCODER_SHOWN_MS = 5 * 60_000;

/**
 * Until when the control room says that another encoder was refused because one is already
 * sending; `undefined` when there is nothing to say.
 */
export function secondEncoderUntil(stream: live.Stream | undefined): number | undefined {
  const { encoderConnected, encoderRefusedAt } = stream?.studio ?? {};
  return encoderConnected && encoderRefusedAt
    ? toMillis(encoderRefusedAt) + SECOND_ENCODER_SHOWN_MS
    : undefined;
}

/** What the one button does, and what the line over it says. */
export function stageView(shown: {
  /** The stream, once there is one. */
  stream: live.Stream | undefined;
  source: StageSource;
  phase: SendPhase;
  /** Whether this device's camera or screen gives a picture. */
  picture: boolean;
  /** For a new stream: a planned start was chosen. */
  scheduled: boolean;
  /** The clock, read again at `secondEncoderUntil`. */
  now: number;
}): StageView {
  const view = stageOf(shown);
  // The button stays as it is: nothing changed for the encoder that sends.
  return shown.now < (secondEncoderUntil(shown.stream) ?? 0)
    ? { ...view, note: "encoderSecond" }
    : view;
}

function stageOf({
  stream,
  source,
  phase,
  picture,
  scheduled,
}: Omit<Parameters<typeof stageView>[0], "now">): StageView {
  const status = stream?.summary?.status ?? StreamStatus.UPCOMING;
  if (status === StreamStatus.ENDED)
    return stream?.summary?.startedAt
      ? { action: "results", ready: true, note: "over" }
      : { action: "again", ready: true, note: "calledOff" };
  const connected = Boolean(stream?.studio?.encoderConnected);
  if (status === StreamStatus.LIVE) {
    if (source === "encoder")
      return { action: "end", ready: true, note: connected ? "encoderOnAir" : "encoderLost" };
    if (phase === "sending") return { action: "end", ready: true, note: "onAir" };
    if (phase === "connecting") return { action: "resume", ready: false, note: "connecting" };
    return { action: "resume", ready: picture, note: "lost" };
  }
  if (!stream && scheduled) return { action: "schedule", ready: true, note: "schedule" };
  if (source === "encoder") {
    if (!stream) return { action: "goLive", ready: false, note: "encoderFirst" };
    const auto = stream.studio?.autoStart ?? false;
    return connected
      ? { action: "goLive", ready: true, note: auto ? "encoderStarting" : "encoderReady" }
      : { action: "goLive", ready: false, note: auto ? "encoderWaitingAuto" : "encoderWaiting" };
  }
  if (phase !== "idle") return { action: "goLive", ready: false, note: "connecting" };
  return {
    action: "goLive",
    ready: picture,
    note: stream?.summary?.scheduledAt ? "planned" : "before",
  };
}

/** Where the picture of a stream comes from when its screen opens: software may already send one. */
export function firstSource(stream: live.Stream | undefined): StageSource {
  return stream?.studio?.encoderConnected ? "encoder" : "camera";
}

/** What was changed on the screen and is not saved yet; the rest is the stream's own. */
export type StageEdits = Partial<StreamForm> & { chat?: live.ChatSettings };

/** The fields that are one choice: an audience with its circle, a planned start. */
const ONE_CHOICE: readonly (readonly (keyof StreamForm)[])[] = [
  ["visibility", "circleId"],
  ["scheduled", "date", "time"],
];

/**
 * The stream (or a new one, `before`) as the screen shows it. What was not touched follows
 * `before`: a stream narrowed or renamed on another device meanwhile shows that.
 */
export function editedForm(before: StreamForm, edits: StageEdits): StreamForm {
  const { chat: _chat, ...fields } = edits;
  return { ...before, ...fields };
}

/**
 * One more change. Of a choice made of several fields all of them are kept, so that a circle
 * chosen here never meets an audience that was changed on another device meanwhile.
 */
export function editStage(before: StreamForm, edits: StageEdits, patch: StageEdits): StageEdits {
  const form = editedForm(before, { ...edits, ...patch });
  const whole = ONE_CHOICE.filter((fields) => fields.some((field) => field in patch)).flat();
  return {
    ...edits,
    ...patch,
    ...(Object.fromEntries(whole.map((field) => [field, form[field]])) as Partial<StreamForm>),
  };
}

/** What is still unsaved once `sent` is saved: only what was changed again meanwhile. */
export function settledEdits(edits: StageEdits, sent: StageEdits): StageEdits {
  const left = (Object.keys(edits) as (keyof StageEdits)[]).filter(
    (key) => edits[key] !== sent[key],
  );
  const choices = ONE_CHOICE.filter((fields) => fields.some((field) => left.includes(field)));
  const kept = new Set<string>([...left, ...choices.flat()]);
  return Object.fromEntries(Object.entries(edits).filter(([key]) => kept.has(key)));
}

/**
 * The channel's newest stream, whose settings the next one starts with; `null` for a first one.
 * The server keeps them with each stream, so they are the same on every device. Read again on
 * every visit.
 */
export const lastStreamQuery = (
  client: ClientSource<typeof live.LiveStreamService>,
  channelId: string,
) => ({
  queryKey: liveKeys.lastStream(channelId),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<live.Stream | null> => {
    const { streams } = await client().listChannelStreams(
      { channelId, page: { limit: 1 } },
      { signal },
    );
    const streamId = streams[0]?.id;
    if (!streamId) return null;
    try {
      return (await client().getStream({ streamId }, { signal })).stream ?? null;
    } catch (error) {
      // Deleted between the two reads.
      if (errorReason(error) === "STREAM_NOT_FOUND") return null;
      throw error;
    }
  },
  enabled: channelId !== "",
});

/** How long a stream's title may be. */
export const TITLE_LENGTH = 100;

/**
 * A new stream: `title` until the person writes one, the settings of the channel's `last` stream,
 * and the usual audience. What belonged to that one stream alone is not taken over: its words, its
 * picture, its planned start, and its audience (a stream for friends must not quietly decide who
 * sees the next one, nor its description turn up on a public one).
 */
export function newStreamForm(
  last: live.Stream | null | undefined,
  title: string,
  zone: string,
  options: { now?: number } = {},
): StreamForm {
  const fresh = {
    ...streamForm(undefined, zone, options),
    title: [...title].slice(0, TITLE_LENGTH).join(""),
  };
  if (!last) return fresh;
  const was = streamForm(last, zone, options);
  return {
    ...fresh,
    category: was.category,
    game: was.game,
    lowLatency: was.lowLatency,
    dvrEnabled: was.dvrEnabled,
    autoArchive: was.autoArchive,
    autoStart: was.autoStart,
    giftsEnabled: was.giftsEnabled,
  };
}

/** The rules a new stream's chat starts with: those of the last one. */
export function newStreamChat(last: live.Stream | null | undefined): live.ChatSettings {
  if (!last?.chat) return defaultChatSettings();
  const { $typeName: _type, $unknown: _unknown, ...rules } = last.chat;
  return create(live.ChatSettingsSchema, rules);
}

/** A new stream from what the screen shows. */
export async function createStage(
  client: ClientSource<typeof live.LiveStreamService>,
  channelId: string,
  {
    form,
    chat,
    zone,
    onMap,
  }: {
    form: StreamForm;
    chat: live.ChatSettings;
    zone: string;
    /** Whether where the person is now is recorded with it. */
    onMap: boolean;
  },
): Promise<live.Stream> {
  const { stream } = await client().createStream({
    ...streamToCreate(form, zone),
    channelId,
    chat,
    onMap,
  });
  if (!stream?.summary) throw new Error("the new stream came back empty");
  return stream;
}

/** Whether `edits` say anything the stream does not already. */
export function stageChanged(
  stream: live.Stream | undefined,
  before: StreamForm,
  edits: StageEdits,
  zone: string,
): boolean {
  const status = stream?.summary?.status ?? StreamStatus.UPCOMING;
  const changes = streamChanges(before, editedForm(before, edits), status, zone);
  return edits.chat !== undefined || Object.keys(changes).length > 0;
}

/**
 * Saves what was changed on a stream, and answers with it as it then is. The chat's rules have a
 * call of their own; the stream's go first, since they hold who may watch.
 */
export async function saveStage(
  streams: ClientSource<typeof live.LiveStreamService>,
  chats: ClientSource<typeof live.LiveChatService>,
  stream: live.Stream,
  before: StreamForm,
  edits: StageEdits,
  zone: string,
): Promise<live.Stream> {
  const streamId = stream.summary?.id ?? "";
  const status = stream.summary?.status ?? StreamStatus.UPCOMING;
  const changes = streamChanges(before, editedForm(before, edits), status, zone);
  let saved = stream;
  if (Object.keys(changes).length > 0)
    saved = (await streams().updateStream({ ...changes, streamId })).stream ?? stream;
  if (edits.chat && status !== StreamStatus.ENDED) {
    const { chat } = await chats().updateChatSettings({ streamId, chat: edits.chat });
    saved = { ...saved, chat: chat ?? edits.chat };
  }
  return saved;
}

/** Whether the audience is a circle that was not picked: nothing can be made with it yet. */
export function audienceMissing(form: StreamForm): boolean {
  return form.visibility === common.Visibility.CIRCLE && !form.circleId;
}

/** When a stream that has not begun is planned to. */
export function plannedAt(stream: live.Stream | undefined): number | undefined {
  const summary = stream?.summary;
  return summary?.scheduledAt && summary.status === StreamStatus.UPCOMING
    ? toMillis(summary.scheduledAt)
    : undefined;
}

/** How long a picture may take to reach the server, which only then lets the stream start. */
const ARRIVAL_MS = 15_000;
const ASK_EVERY_MS = 700;

/**
 * Puts a stream on air whose picture was just sent. The server refuses until the picture has
 * reached it, a moment after the connection stands: asked again until then. A stream already on
 * air (one that starts by itself when the picture comes) answers as it is.
 */
export async function startOnceArrived<T>(
  start: () => Promise<T>,
  signal: AbortSignal,
  { every = ASK_EVERY_MS, within = ARRIVAL_MS }: { every?: number; within?: number } = {},
): Promise<T> {
  const until = Date.now() + within;
  for (;;) {
    signal.throwIfAborted();
    try {
      return await start();
    } catch (error) {
      if (errorReason(error) !== "ENCODER_NOT_CONNECTED" || Date.now() >= until) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, every));
  }
}
