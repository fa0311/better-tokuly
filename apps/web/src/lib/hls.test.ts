// @vitest-environment jsdom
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
  attachMedia() {}
  destroy() {
    this.destroyed = true;
  }
}
vi.mock("hls.js", () => ({ default: FakeHls }));

const { attachVideo } = await import("./hls");

const urls = { hlsUrl: "https://media.test/master.m3u8", mp4Url: "https://media.test/clip.mp4" };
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
    expect(element.src).toBe(urls.mp4Url);
    expect(onFail).not.toHaveBeenCalled();
    element.dispatchEvent(new Event("error"));
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it("plays the MP4 where hls.js cannot, and nothing once detached", async () => {
    FakeHls.supported = false;
    attachVideo(element, urls);
    await settled();
    expect(element.src).toBe(urls.mp4Url);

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
