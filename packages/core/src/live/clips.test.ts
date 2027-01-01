import { create } from "@bufbuild/protobuf";
import { common, live, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  clampClipRange,
  clipRecordingUrl,
  clipRequest,
  clipSourceOf,
  firstClipRange,
  liveClipWindow,
  moveClipRange,
  ownLiveOf,
} from "./clips";

it("knows a clip of one's own live from one of somebody else's, and of an upload", () => {
  const channels = [create(video.ChannelSchema, { summary: { id: "mine" } })];
  const clip = (channel: string, streamId: string) =>
    create(live.ClipSchema, { channel: { id: channel }, streamId });
  expect(ownLiveOf(clip("mine", "s1"), channels)).toBe("s1");
  expect(ownLiveOf(clip("theirs", "s1"), channels)).toBeUndefined();
  expect(ownLiveOf(clip("mine", ""), channels)).toBe("");
  expect(ownLiveOf(undefined, channels)).toBeUndefined();
});

describe("clip range", () => {
  it("never runs past a minute", () => {
    expect(clampClipRange(10, 200, 600, "end")).toEqual({ start: 140, end: 200 });
    expect(clampClipRange(10, 200, 600, "start")).toEqual({ start: 10, end: 70 });
  });

  it("stays inside the source and never collapses", () => {
    expect(clampClipRange(-5, 3, 20, "start")).toEqual({ start: 0, end: 3 });
    expect(clampClipRange(15, 99, 20, "end")).toEqual({ start: 15, end: 20 });
    expect(clampClipRange(8, 8, 20, "start")).toEqual({ start: 8, end: 8.1 });
    expect(clampClipRange(8, 2, 20, "end")).toEqual({ start: 1.9, end: 2 });
  });
});

describe("cutting a stream on air", () => {
  it("offers the last three minutes, and starts with the last thirty seconds", () => {
    expect(liveClipWindow(600)).toEqual({ min: 420, max: 600 });
    expect(liveClipWindow(20)).toEqual({ min: 0, max: 20 });
    expect(firstClipRange({ min: 420, max: 600 }, "end")).toEqual({ start: 570, end: 600 });
    expect(firstClipRange({ min: 0, max: 12 }, "start")).toEqual({ start: 0, end: 12 });
  });

  it("keeps an end inside what is offered, and takes the other along", () => {
    const bounds = { min: 420, max: 600 };
    expect(moveClipRange({ start: 570, end: 600 }, "start", 100, bounds)).toEqual({
      start: 420,
      end: 480,
    });
    expect(moveClipRange({ start: 430, end: 440 }, "end", 590, bounds)).toEqual({
      start: 530,
      end: 590,
    });
  });

  it("asks for the recording of the range by the clock, and for the clip by its seconds", () => {
    const range = { start: 570, end: 599.96 };
    const url = clipRecordingUrl("https://m.example/index.m3u8?t=x", Date.UTC(2026, 0, 1), range);
    expect(url).toBe(
      "https://m.example/index.m3u8?t=x&start=2026-01-01T00%3A09%3A30.000Z&duration=30",
    );
    expect(clipRequest({ streamId: "s" }, { title: " 名場面 ", adultsOnly: true }, range)).toEqual({
      streamId: "s",
      title: "名場面",
      adultsOnly: true,
      startSeconds: 570,
      durationSeconds: 30,
    });
  });
});

describe("what a stream's clips are cut from", () => {
  const { StreamStatus, ArchiveStatus } = live;
  const { Visibility } = common;
  const stream = (
    status: live.StreamStatus,
    visibility: common.Visibility,
    more: { playback?: { dvrUrl: string }; archiveVideoId?: string } = {},
  ) =>
    create(live.StreamSchema, {
      summary: { id: "s1", status, visibility },
      archiveStatus: more.archiveVideoId ? ArchiveStatus.READY : ArchiveStatus.PENDING,
      ...more,
    });
  const dvr = { playback: { dvrUrl: "https://m.example/index.m3u8" } };

  it("is the stream on air, then its archive once that is ready", () => {
    expect(clipSourceOf(stream(StreamStatus.LIVE, Visibility.PUBLIC, dvr))).toEqual({
      streamId: "s1",
    });
    expect(clipSourceOf(stream(StreamStatus.LIVE, Visibility.PUBLIC))).toBeUndefined();
    expect(clipSourceOf(stream(StreamStatus.ENDED, Visibility.UNLISTED))).toBeUndefined();
    const ended = stream(StreamStatus.ENDED, Visibility.UNLISTED, { archiveVideoId: "v1" });
    expect(clipSourceOf(ended)).toEqual({ videoId: "v1" });
  });

  it("is nothing for a stream only some may watch", () => {
    expect(clipSourceOf(stream(StreamStatus.LIVE, Visibility.FRIENDS, dvr))).toBeUndefined();
  });
});
