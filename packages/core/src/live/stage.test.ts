import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, live, video } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  audienceMissing,
  editedForm,
  editStage,
  firstSource,
  newStreamChat,
  newStreamForm,
  type StageSource,
  secondEncoderUntil,
  settledEdits,
  stageView,
  startOnceArrived,
} from "./stage";
import { streamChanges, streamForm } from "./stream-form";

vi.mock("@tokuly/api", async (original) => ({
  ...(await original<typeof import("@tokuly/api")>()),
  errorReason: (error: { reason?: string }) => error.reason,
}));

const ZONE = "Asia/Tokyo";
const { StreamStatus, ChatAudience } = live;
const { Visibility } = common;

const stream = (
  status: live.StreamStatus,
  { connected = false, autoStart = true, started = false, planned = false } = {},
) =>
  create(live.StreamSchema, {
    summary: {
      status,
      visibility: Visibility.PUBLIC,
      startedAt: started ? timestampFromMs(1000) : undefined,
      scheduledAt: planned ? timestampFromMs(1000) : undefined,
    },
    studio: { autoStart, encoderConnected: connected },
  });

const view = (
  of: live.Stream | undefined,
  {
    source = "camera" as StageSource,
    phase = "idle" as const,
    picture = true,
    scheduled = false,
    now = 0,
  } = {},
) => stageView({ stream: of, source, phase, picture, scheduled, now });

describe("another encoder that was refused", () => {
  const refused = (connected: boolean, status = StreamStatus.LIVE) => {
    const of = stream(status, { connected });
    if (of.studio) of.studio.encoderRefusedAt = timestampFromMs(1000);
    return of;
  };

  it("is said for a while instead of the usual line, whatever sends; the button stays", () => {
    const until = secondEncoderUntil(refused(true)) ?? 0;
    expect(until).toBeGreaterThan(1000);
    for (const options of [
      { source: "encoder" as const },
      { source: "camera" as const, phase: "sending" as never },
    ]) {
      expect(view(refused(true), { ...options, now: until - 1 })).toEqual({
        action: "end",
        ready: true,
        note: "encoderSecond",
      });
      expect(view(refused(true), { ...options, now: until }).note).not.toBe("encoderSecond");
    }
  });

  it("is not said once nobody sends", () => {
    expect(view(refused(false), { source: "encoder" }).note).toBe("encoderLost");
    expect(view(refused(false, StreamStatus.ENDED)).note).not.toBe("encoderSecond");
  });
});

describe("the one button of the stage", () => {
  it("goes on air from the camera's picture, with or without a stream made before", () => {
    expect(view(undefined)).toEqual({ action: "goLive", ready: true, note: "before" });
    expect(view(undefined, { picture: false })).toMatchObject({ action: "goLive", ready: false });
    expect(view(stream(StreamStatus.UPCOMING))).toMatchObject({ action: "goLive", ready: true });
    expect(view(stream(StreamStatus.UPCOMING, { planned: true }))).toMatchObject({
      action: "goLive",
      note: "planned",
    });
  });

  it("plans a stream without a picture, from any source", () => {
    for (const source of ["camera", "encoder"] as const)
      expect(view(undefined, { source, picture: false, scheduled: true })).toEqual({
        action: "schedule",
        ready: true,
        note: "schedule",
      });
  });

  it("waits while it connects, ends on air, and sends again once the connection broke", () => {
    const at = (status: live.StreamStatus, phase: "idle" | "connecting" | "sending") =>
      stageView({
        stream: stream(status),
        source: "camera",
        phase,
        picture: true,
        scheduled: false,
        now: 0,
      });
    // Sent, and the server has not said yet that it is on air.
    expect(at(StreamStatus.UPCOMING, "sending")).toMatchObject({
      ready: false,
      note: "connecting",
    });
    expect(at(StreamStatus.LIVE, "sending")).toEqual({ action: "end", ready: true, note: "onAir" });
    expect(at(StreamStatus.LIVE, "idle")).toEqual({ action: "resume", ready: true, note: "lost" });
    expect(at(StreamStatus.LIVE, "connecting")).toMatchObject({ action: "resume", ready: false });
  });

  it("says of software whether its picture starts the stream by itself", () => {
    const of = (connected: boolean, autoStart: boolean) =>
      view(stream(StreamStatus.UPCOMING, { connected, autoStart }), { source: "encoder" });
    expect(view(undefined, { source: "encoder" })).toMatchObject({
      ready: false,
      note: "encoderFirst",
    });
    expect(of(false, true)).toMatchObject({ ready: false, note: "encoderWaitingAuto" });
    expect(of(false, false)).toMatchObject({ ready: false, note: "encoderWaiting" });
    expect(of(true, true)).toMatchObject({ ready: true, note: "encoderStarting" });
    expect(of(true, false)).toMatchObject({ ready: true, note: "encoderReady" });
    const onAir = view(stream(StreamStatus.LIVE), { source: "encoder" });
    expect(onAir).toEqual({ action: "end", ready: true, note: "encoderLost" });
    expect(firstSource(stream(StreamStatus.LIVE, { connected: true }))).toBe("encoder");
    expect(firstSource(undefined)).toBe("camera");
  });

  it("tells a stream that ended from one that was called off", () => {
    expect(view(stream(StreamStatus.ENDED, { started: true }))).toMatchObject({
      action: "results",
      note: "over",
    });
    expect(view(stream(StreamStatus.ENDED))).toMatchObject({ action: "again", note: "calledOff" });
  });
});

describe("what was changed and not saved", () => {
  const before = { ...streamForm(stream(StreamStatus.UPCOMING), ZONE), title: "雑談" };
  const narrowed = { ...before, visibility: Visibility.CIRCLE, circleId: "k1" };

  it("follows an audience changed elsewhere and keeps what was typed here", () => {
    const edits = editStage(before, {}, { title: "歌枠" });
    const form = editedForm(narrowed, edits);
    expect(form).toEqual({ ...narrowed, title: "歌枠" });
    expect(streamChanges(narrowed, form, StreamStatus.UPCOMING, ZONE)).toEqual({ title: "歌枠" });
  });

  it("keeps an audience chosen here with its circle, and a planned start whole", () => {
    const audience = editStage(narrowed, {}, { circleId: "k2" });
    expect(editedForm(before, audience)).toMatchObject({
      visibility: Visibility.CIRCLE,
      circleId: "k2",
    });
    const at = (hour: number) =>
      streamForm(undefined, ZONE, { now: Date.UTC(2026, 11, 23, hour, 10) });
    const planned = editStage(at(9), {}, { scheduled: true });
    expect(editedForm(at(12), planned)).toMatchObject({ date: at(9).date, time: at(9).time });
  });

  it("holds after a save only what was changed again meanwhile", () => {
    const sent = editStage(
      before,
      {},
      { title: "歌枠", visibility: Visibility.CIRCLE, circleId: "k1" },
    );
    expect(settledEdits(sent, sent)).toEqual({});
    expect(settledEdits(editStage(before, sent, { circleId: "k2" }), sent)).toEqual({
      visibility: Visibility.CIRCLE,
      circleId: "k2",
    });
  });
});

describe("a new stream", () => {
  const last = create(live.StreamSchema, {
    summary: {
      title: "ないしょの話",
      status: StreamStatus.ENDED,
      visibility: Visibility.FRIENDS,
      category: video.VideoCategory.GAMING,
      game: "ポポン",
      lowLatency: false,
      scheduledAt: timestampFromMs(1000),
    },
    description: "ともだちだけに",
    tags: ["ひみつ"],
    dvrEnabled: false,
    autoArchive: false,
    giftsEnabled: false,
    chat: { enabled: true, audience: ChatAudience.MEMBERS, slowModeSeconds: 30 },
    studio: { autoStart: false },
  });

  it("starts with the last one's settings, never with its words or its audience", () => {
    expect(newStreamForm(last, "ふうかの配信", ZONE)).toMatchObject({
      title: "ふうかの配信",
      description: "",
      tags: "",
      visibility: Visibility.PUBLIC,
      scheduled: false,
      category: video.VideoCategory.GAMING,
      game: "ポポン",
      lowLatency: false,
      dvrEnabled: false,
      autoArchive: false,
      autoStart: false,
      giftsEnabled: false,
    });
    expect(newStreamChat(last)).toMatchObject({
      audience: ChatAudience.MEMBERS,
      slowModeSeconds: 30,
    });
  });

  it("is for everyone, and never too long a title", () => {
    const form = newStreamForm(null, "あ".repeat(120), ZONE);
    expect(form.visibility).toBe(Visibility.PUBLIC);
    expect(form.title).toHaveLength(100);
    expect(newStreamChat(null).audience).toBe(ChatAudience.EVERYONE);
    expect(audienceMissing({ ...form, visibility: Visibility.CIRCLE })).toBe(true);
    expect(audienceMissing(form)).toBe(false);
  });
});

describe("startOnceArrived", () => {
  const refused = (reason: string) => Object.assign(new Error(reason), { reason });
  const signal = () => new AbortController().signal;

  it("asks again until the picture has reached the server", async () => {
    const start = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(refused("ENCODER_NOT_CONNECTED"))
      .mockResolvedValue("live");
    await expect(startOnceArrived(start, signal(), { every: 1 })).resolves.toBe("live");
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("gives up after a while, at once on any other answer, and when it is stopped", async () => {
    const never = () => Promise.reject(refused("ENCODER_NOT_CONNECTED"));
    await expect(startOnceArrived(never, signal(), { every: 1, within: 5 })).rejects.toThrow();
    const over = vi.fn(() => Promise.reject(refused("STREAM_ENDED")));
    await expect(startOnceArrived(over, signal(), { every: 1 })).rejects.toThrow("STREAM_ENDED");
    expect(over).toHaveBeenCalledTimes(1);
    const stopped = AbortSignal.abort();
    await expect(startOnceArrived(never, stopped, { every: 1 })).rejects.toThrow();
  });
});
