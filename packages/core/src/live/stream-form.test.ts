import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, live } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { type StreamForm, streamChanges, streamForm, streamToCreate } from "./stream-form";

const ZONE = "Asia/Tokyo";
const { StreamStatus } = live;
const { Visibility } = common;
/** 2026-12-24 21:00:37 in Tokyo. */
const START = Date.UTC(2026, 11, 24, 12, 0, 37);

const STREAM = create(live.StreamSchema, {
  summary: {
    title: "雑談",
    status: StreamStatus.UPCOMING,
    visibility: Visibility.PUBLIC,
    lowLatency: true,
    scheduledAt: timestampFromMs(START),
  },
  tags: ["雑談", "初見"],
  dvrEnabled: true,
  autoArchive: false,
  giftsEnabled: true,
  studio: { autoStart: true },
});

const changes = (patch: Partial<StreamForm>, status = StreamStatus.UPCOMING, stream = STREAM) => {
  const before = streamForm(stream, ZONE);
  return streamChanges(before, { ...before, ...patch }, status, ZONE);
};

describe("the form of a stream", () => {
  it("starts a new one for everyone, for followers under 16, at the next full hour", () => {
    const now = Date.UTC(2026, 11, 23, 9, 40);
    const form = streamForm(undefined, ZONE, { now });
    expect(form).toMatchObject({
      visibility: Visibility.PUBLIC,
      scheduled: false,
      date: "2026-12-23",
      time: "20:00",
      autoArchive: true,
    });
    expect(streamForm(undefined, ZONE, { limited: true, now }).visibility).toBe(
      Visibility.FOLLOWERS,
    );
    expect(streamToCreate(form, ZONE).scheduledAt).toBeUndefined();
    expect(streamToCreate({ ...form, scheduled: true }, ZONE).scheduledAt).toEqual(
      timestampFromMs(Date.UTC(2026, 11, 23, 11)),
    );
  });

  it("sends nothing when nothing was changed, not even the start with its seconds cut", () => {
    expect(changes({})).toEqual({});
    expect(changes({ title: " 雑談 ", tags: "#雑談 初見" })).toEqual({});
  });

  it("sends only what was changed", () => {
    expect(changes({ title: "歌枠", autoArchive: true })).toEqual({
      title: "歌枠",
      autoArchive: true,
    });
    expect(changes({ tags: "" })).toEqual({ tags: { tags: [] } });
    expect(changes({ thumbnailAssetId: "" })).toEqual({ thumbnailAssetId: "" });
  });

  it("sends a circle with its audience, and another circle too", () => {
    const circle = { visibility: Visibility.CIRCLE, circleId: "k1" };
    expect(changes(circle)).toEqual(circle);
    const inCircle = create(live.StreamSchema, {
      summary: { visibility: Visibility.CIRCLE },
      studio: { circleId: "k1" },
    });
    expect(changes({ circleId: "k2" }, StreamStatus.UPCOMING, inCircle)).toEqual({
      visibility: Visibility.CIRCLE,
      circleId: "k2",
    });
    // Left behind by an audience that is no circle any more, it is not sent.
    expect(changes({ circleId: "k1" })).toEqual({});
  });

  it("moves or drops the start before the stream is on air, and not after", () => {
    expect(changes({ time: "22:30" })).toEqual({
      scheduledAt: timestampFromMs(Date.UTC(2026, 11, 24, 13, 30)),
    });
    expect(changes({ scheduled: false })).toEqual({ clearSchedule: true });
    const late = { time: "22:30", autoStart: false, title: "歌枠" };
    expect(changes(late, StreamStatus.LIVE)).toEqual({ title: "歌枠" });
  });

  it("sends of a stream that is over its words and audience only", () => {
    const rest = { tags: "", game: "g", autoArchive: true, giftsEnabled: false, scheduled: false };
    expect(
      changes(
        { ...rest, thumbnailAssetId: "", title: "歌枠", visibility: Visibility.PRIVATE },
        StreamStatus.ENDED,
      ),
    ).toEqual({ title: "歌枠", visibility: Visibility.PRIVATE, circleId: "" });
  });
});
