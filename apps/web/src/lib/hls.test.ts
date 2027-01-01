// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** What was asked of the stand-in for hls.js. */
const created: FakeHls[] = [];
class FakeHls {
  static Events = { FRAG_BUFFERED: "fragBuffered", ERROR: "error" };
  static supported = true;
  static isSupported = () => FakeHls.supported;
  bandwidthEstimate = 9_000_000;
  loaded = "";
  destroyed = false;
  private listeners = new Map<string, (event: string, data: unknown) => void>();
  constructor(readonly config: Record<string, unknown>) {
    created.push(this);
  }
  on(event: string, listener: (event: string, data: unknown) => void) {
    this.listeners.set(event, listener);
  }
  emit(event: string, data?: unknown) {
    this.listeners.get(event)?.(event, data);
  }
  loadSource(url: string) {
    this.loaded = url;
  }
  media: HTMLVideoElement | null = null;
  attachMedia(element: HTMLVideoElement) {
    this.media = element;
  }
  recoverMediaError() {
    this.media?.removeAttribute("src");
    this.attachMedia(this.media!);
  }
  destroy() {
    this.destroyed = true;
  }
}
vi.mock("hls.js", () => ({ default: FakeHls }));

const { attachVideo, useVideoSource } = await import("./hls");

const mp4Url = "https://media.test/clip.mp4";
const urls = { hlsUrl: "https://media.test/master.m3u8", mp4Url: () => mp4Url };
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
let element: HTMLVideoElement;

beforeEach(() => {
  created.length = 0;
  FakeHls.supported = true;
  window.localStorage.clear();
  vi.stubGlobal("MediaSource", class {});
  element = document.createElement("video");
});
afterEach(() => vi.unstubAllGlobals());

describe("attachVideo", () => {
  it("starts in the quality the connection is known to carry, not the lowest", async () => {
    attachVideo(element, urls);
    await settled();
    expect(created[0]?.loaded).toBe(urls.hlsUrl);
    expect(created[0]?.config).toMatchObject({
      startLevel: -1,
      testBandwidth: false,
      capLevelToPlayerSize: true,
    });
    const first = created[0]?.config.abrEwmaDefaultEstimate as number;

    // Sound says nothing: its small files leave the estimate where it started.
    created[0]!.emit("fragBuffered", { frag: { type: "audio" } });
    attachVideo(element, urls);
    await settled();
    expect(created[1]?.config.abrEwmaDefaultEstimate).toBe(first);

    created[0]!.bandwidthEstimate = 40_000_000;
    created[0]!.emit("fragBuffered", { frag: { type: "main" } });
    attachVideo(element, urls);
    await settled();
    expect(created[2]?.config.abrEwmaDefaultEstimate).toBeGreaterThan(first);
  });

  it("falls back to the MP4, and says so only when that fails too", async () => {
    const onFail = vi.fn();
    attachVideo(element, urls, { onFail });
    await settled();
    created[0]!.emit("error", { fatal: false });
    expect(created[0]!.destroyed).toBe(false);
    created[0]!.emit("error", { fatal: true });
    expect(created[0]!.destroyed).toBe(true);
    expect(element.src).toBe(mp4Url);
    expect(onFail).not.toHaveBeenCalled();
    element.dispatchEvent(new Event("error"));
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it("goes on in the MP4 where the stream broke off", async () => {
    // As a browser does: a new source, or none, starts over and is paused.
    let [time, paused] = [0, true];
    const play = vi.fn(async () => {
      paused = false;
    });
    const startOver = () => {
      [time, paused] = [0, true];
    };
    Object.defineProperties(element, {
      currentTime: {
        get: () => time,
        set: (to: number) => {
          time = to;
        },
      },
      paused: { get: () => paused },
      play: { value: play },
      src: { get: () => mp4Url, set: startOver },
    });
    const breakOff = async () => {
      attachVideo(element, urls);
      await settled();
      const player = created.at(-1)!;
      player.destroy = startOver;
      return () => player.emit("error", { fatal: true });
    };

    let fail = await breakOff();
    [time, paused] = [42, false];
    element.playbackRate = 1.5;
    fail();
    expect(time).toBe(42);
    expect(element.playbackRate).toBe(1.5);
    expect(play).toHaveBeenCalledTimes(1);

    fail = await breakOff();
    [time, paused] = [7, true];
    fail();
    expect(time).toBe(7);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it.each(["stream", "file"])("plays on what was to play as its %s comes", async (kind) => {
    // As a browser does: the source that is set ends the play() from before, or lets it be.
    let paused = false;
    const play = vi.fn(async () => {
      paused = false;
    });
    let ends = true;
    const set = () => {
      paused ||= ends;
    };
    Object.defineProperties(element, {
      paused: { get: () => paused },
      play: { value: play },
      src: { set },
    });
    const attachMedia = vi.spyOn(FakeHls.prototype, "attachMedia").mockImplementation(set);
    const attach = async () => {
      attachVideo(element, kind === "stream" ? urls : { ...urls, hlsUrl: "" });
      await settled();
    };
    await attach();
    expect(paused).toBe(false);
    expect(play).toHaveBeenCalledTimes(1);

    // One that plays on by itself is not asked again, and one that stood still stands.
    ends = false;
    await attach();
    ends = true;
    paused = true;
    await attach();
    expect(paused).toBe(true);
    expect(play).toHaveBeenCalledTimes(1);
    attachMedia.mockRestore();
  });

  it.each([true, false])("plays on when hls.js renews its source: %s", async (plays) => {
    let paused = true;
    const play = vi.fn(async () => {
      paused = false;
    });
    Object.defineProperties(element, { paused: { get: () => paused }, play: { value: play } });
    // As a browser does: an element whose source is taken away is paused.
    vi.spyOn(element, "removeAttribute").mockImplementation(() => {
      paused = true;
    });
    attachVideo(element, urls);
    await settled();
    paused = !plays;
    // hls.js calls it by itself, when the browser closed the media source.
    created[0]!.recoverMediaError();
    expect(paused).toBe(!plays);
    expect(play).toHaveBeenCalledTimes(plays ? 1 : 0);
  });

  it("plays the MP4 where hls.js cannot, and nothing once detached", async () => {
    FakeHls.supported = false;
    attachVideo(element, urls);
    await settled();
    expect(element.src).toBe(mp4Url);

    const other = document.createElement("video");
    attachVideo(other, urls)();
    await settled();
    expect(other.src).toBe("");
    expect(created).toHaveLength(0);
  });

  it("leaves a stream to a browser that has only its own player", () => {
    vi.unstubAllGlobals();
    element.canPlayType = () => "maybe";
    attachVideo(element, urls);
    expect(element.src).toBe(urls.hlsUrl);
  });
});

describe("useVideoSource", () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  type Video = Parameters<typeof useVideoSource>[0];

  /** What the hook gives a component that is shown these videos one after the other. */
  function sources(...videos: Video[]) {
    const given: ReturnType<typeof useVideoSource>[] = [];
    function Player({ video }: { video: Video }) {
      given.push(useVideoSource(video));
      return null;
    }
    const root = createRoot(document.createElement("div"));
    for (const video of videos) act(() => root.render(createElement(Player, { video })));
    act(() => root.unmount());
    return given;
  }

  it("stays the same when the MP4 joins the stream, and has it from then on", () => {
    const { hlsUrl } = urls;
    const [before, after] = sources({ hlsUrl, mp4Url: "" }, { hlsUrl, mp4Url });
    expect(before).toBeDefined();
    expect(after).toBe(before);
    expect(after?.mp4Url()).toBe(mp4Url);
  });

  it("is another one for another address, and none without any", () => {
    const [none, file] = sources({ hlsUrl: "", mp4Url: "" }, { hlsUrl: "", mp4Url });
    expect(none).toBeUndefined();
    expect(file?.mp4Url()).toBe(mp4Url);
  });
});
