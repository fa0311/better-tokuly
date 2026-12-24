import { afterEach, describe, expect, it, vi } from "vitest";
import { askEmbed, embedKindAt, embedPath, isPlayable, readEmbed } from "./playable";

const upload = {
  mp4Url: "/media/v1/clip.mp4",
  hlsUrl: "/media/v1/hls/master.m3u8",
  width: 1920,
  height: 1080,
  durationSeconds: 42,
};
const listed = { shortId: "v1", title: "文化祭", channel: { name: "放送部", handle: "housou" } };
const video = (summary: object, extra: object = {}) => ({
  video: { summary: { ...listed, ...summary }, playback: upload, ...extra },
});
const short = (rest: object) => ({
  short: { shortId: "s1", caption: "ダンス", playback: upload, ...rest },
});
const stream = (summary: object, rest: object = {}) => ({
  stream: {
    summary: { shortId: "l1", title: "ライブ", visibility: "VISIBILITY_PUBLIC", ...summary },
    ...rest,
  },
});

const NOT_FOR_EVERYBODY = [
  "VISIBILITY_UNLISTED",
  "VISIBILITY_FRIENDS",
  "VISIBILITY_FOLLOWERS",
  "VISIBILITY_CLOSE_FRIENDS",
  "VISIBILITY_CIRCLE",
  "VISIBILITY_PRIVATE",
  "VISIBILITY_UNSPECIFIED",
  undefined,
];
const closed = { state: "closed" };

describe("what other sites may play", () => {
  it("is a video or a short listed for everyone", () => {
    for (const visibility of ["VISIBILITY_PUBLIC", "VISIBILITY_NO_FEED", 1, 2]) {
      expect(readEmbed("video", video({ visibility })), String(visibility)).toMatchObject({
        state: "recording",
        thing: {
          page: "/watch/v1",
          title: "文化祭",
          by: "放送部",
          byPage: "/c/housou",
          width: 1920,
          height: 1080,
        },
        recording: { hlsUrl: upload.hlsUrl, durationSeconds: 42, chapters: [], subtitles: [] },
      });
      expect(readEmbed("short", short({ visibility }))).toMatchObject({
        state: "recording",
        thing: { page: "/shorts/s1", title: "ダンス" },
      });
    }
  });

  it("is nothing that some may not watch, whatever the kind", () => {
    for (const visibility of NOT_FOR_EVERYBODY) {
      expect(readEmbed("video", video({ visibility })), String(visibility)).toEqual(closed);
      expect(readEmbed("short", short({ visibility })), String(visibility)).toEqual(closed);
      for (const status of ["UPCOMING", "LIVE", "ENDED"])
        expect(
          readEmbed(
            "live",
            stream(
              { visibility, status: `STREAM_STATUS_${status}` },
              { playback: { hlsUrl: "/x" }, archiveVideoId: "v1" },
            ),
          ),
          `${status} ${visibility}`,
        ).toEqual(closed);
    }
  });

  it("is nothing for adults only, blocked, without playback or of another kind", () => {
    const visibility = "VISIBILITY_PUBLIC";
    expect(readEmbed("video", video({ visibility, adultsOnly: true }))).toEqual(closed);
    expect(
      readEmbed(
        "video",
        video({ visibility }, { playbackBlock: "PLAYBACK_BLOCK_SIGN_IN_REQUIRED" }),
      ),
    ).toEqual(closed);
    expect(readEmbed("video", video({ visibility }, { playback: undefined }))).toEqual(closed);
    expect(readEmbed("short", short({ visibility, playback: undefined }))).toEqual(closed);
    expect(readEmbed("short", video({ visibility }))).toEqual(closed);
    expect(readEmbed("video", {})).toEqual(closed);
  });

  it("is a stream while it is on air or to come", () => {
    const live = stream(
      { status: "STREAM_STATUS_LIVE", startedAt: "2026-12-24T10:00:00Z" },
      { playback: { hlsUrl: "/hls", hasLowerQualities: true }, reportIntervalSeconds: 20 },
    );
    expect(readEmbed("live", live)).toMatchObject({
      state: "live",
      stream: {
        playback: { hlsUrl: "/hls", whepUrl: "", dvrWindowSeconds: 0, hasLowerQualities: true },
        startedAtMs: Date.parse("2026-12-24T10:00:00Z"),
        reportIntervalSeconds: 20,
      },
    });
    const planned = { status: "STREAM_STATUS_UPCOMING", scheduledAt: "2026-12-25T10:00:00Z" };
    const upcoming = readEmbed("live", stream(planned));
    expect(upcoming).toMatchObject({ state: "upcoming", startsAt: planned.scheduledAt });
    expect("state" in upcoming && isPlayable(upcoming)).toBe(true);
  });
});

describe("askEmbed", () => {
  afterEach(() => vi.unstubAllGlobals());
  /** The API: an answer (or a status) per method, and what it was asked. */
  const api = (answers: Record<string, object | number>) => {
    const asked: { method: string; body: unknown; headers: Record<string, string> }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const method = url.split("/").pop() ?? "";
      asked.push({
        method,
        body: JSON.parse(String(init.body)),
        headers: init.headers as Record<string, string>,
      });
      const answer = answers[method] ?? 404;
      return typeof answer === "number"
        ? new Response("{}", { status: answer })
        : Response.json(answer);
    });
    return asked;
  };
  const ended = stream({ status: "STREAM_STATUS_ENDED" }, { archiveVideoId: "a1" });

  it("asks as a visitor without an account, from the visitor's address", async () => {
    const asked = api({ GetVideo: video({ visibility: "VISIBILITY_PUBLIC" }) });
    expect((await askEmbed("http://api", "video", "uuid", "192.0.2.7")).state).toBe("recording");
    expect(asked).toEqual([
      {
        method: "GetVideo",
        body: { videoId: "uuid" },
        headers: { "content-type": "application/json", "x-forwarded-for": "192.0.2.7" },
      },
    ]);
  });

  it("plays the recording of a stream that is over, if everybody may watch that", async () => {
    api({ GetStream: ended, GetVideo: video({ visibility: "VISIBILITY_PUBLIC" }) });
    expect(await askEmbed("http://api", "live", "l1")).toMatchObject({
      state: "recording",
      thing: { page: "/watch/v1" },
    });
    api({ GetStream: ended, GetVideo: video({ visibility: "VISIBILITY_PRIVATE" }) });
    expect(await askEmbed("http://api", "live", "l1")).toMatchObject({
      state: "ended",
      thing: { page: "/live/l1" },
    });
  });

  it("does not take a server that is down for a thing that is gone", async () => {
    api({ GetVideo: 404 });
    expect(await askEmbed("http://api", "video", "v1")).toEqual(closed);
    for (const status of [429, 500, 503]) {
      api({ GetVideo: status });
      expect(await askEmbed("http://api", "video", "v1")).toEqual({ state: "unreachable" });
    }
  });
});

describe("the embed page of a page", () => {
  it("exists for a video, a short and a stream", () => {
    const at = (path: string) => {
      const named = embedKindAt(path);
      return named && embedPath(named);
    };
    expect(at("/watch/v1")).toBe("/embed/watch/v1");
    expect(at("/shorts/s1")).toBe("/embed/shorts/s1");
    expect(at("/live/l1")).toBe("/embed/live/l1");
    expect(at("/clip/c1")).toBeUndefined();
    expect(at("/watch")).toBeUndefined();
  });
});
