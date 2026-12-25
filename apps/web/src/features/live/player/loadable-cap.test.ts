// @vitest-environment jsdom
import Hls, { type ErrorData, type HlsConfig } from "hls.js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { loadableCap } from "./loadable-cap";

const MASTER = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=300000,RESOLUTION=640x360,CODECS="avc1.42e01e"
low.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=900000,RESOLUTION=1280x720,CODECS="avc1.42e01f"
mid.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=1920x1080,CODECS="avc1.42e028"
high.m3u8`;
/** The playlist of a quality now: the last three pieces, a new one every two seconds. */
function mediaOf(name: string) {
  const first = Math.floor(performance.now() / 2000) + 1;
  const pieces = [0, 1, 2].map((later) => `#EXTINF:2,\n${name}-${first + later}.ts`);
  return ["#EXTM3U", "#EXT-X-TARGETDURATION:2", `#EXT-X-MEDIA-SEQUENCE:${first}`, ...pieces].join(
    "\n",
  );
}
const PENALTY_MS = 30_000;

/** What is away: it answers 404, or nothing at all. */
let away: { names: string[]; how: "404" | "silent" };

/** Answers for the server, in place of the loader that asks one. */
class Server {
  context: unknown = null;
  stats = {
    ...{ aborted: false, loaded: 0, retry: 0, total: 0, chunkCount: 0, bwEstimate: 0 },
    ...{ loading: { start: 0, first: 0, end: 0 }, parsing: { start: 0, end: 0 } },
    buffering: { start: 0, first: 0, end: 0 },
  };
  private timer: ReturnType<typeof setTimeout> | undefined;

  load(
    context: { url: string },
    config: { loadPolicy: { maxTimeToFirstByteMs: number; maxLoadTimeMs: number } },
    // biome-ignore lint/suspicious/noExplicitAny: the callbacks of any of the loaders
    callbacks: any,
  ) {
    this.context = context;
    this.stats.loading.start = performance.now();
    const missing = away.names.some((name) => context.url.includes(name));
    if (missing && away.how === "silent") {
      const { maxTimeToFirstByteMs, maxLoadTimeMs } = config.loadPolicy;
      this.timer = setTimeout(
        () => callbacks.onTimeout(this.stats, context, null),
        Math.min(maxTimeToFirstByteMs, maxLoadTimeMs),
      );
      return;
    }
    this.timer = setTimeout(() => {
      this.stats.loading.first = this.stats.loading.end = performance.now();
      if (missing) callbacks.onError({ code: 404, text: "" }, context, null, this.stats);
      // jsdom plays no picture: one that is there never arrives in full.
      else if (!context.url.endsWith(".ts")) {
        const name = /(\w+)\.m3u8/.exec(context.url)?.[1] ?? "";
        const data = name === "master" ? MASTER : mediaOf(name);
        callbacks.onSuccess({ url: context.url, data, code: 200 }, this.stats, context, null);
      }
    }, 10);
  }
  abort() {
    clearTimeout(this.timer);
  }
  destroy() {
    this.abort();
  }
}

let player: Hls;
let seen: string[];
let size: { width: number; height: number };

/** A player 320 pixels wide, which only the lowest quality fits. */
function play(config: Partial<HlsConfig> = { capLevelController: loadableCap(Hls) }) {
  player = new Hls({
    ...{ capLevelToPlayerSize: true, startLevel: -1, testBandwidth: false, enableWorker: false },
    // Without a MediaSource behind the element the controller of interstitials takes it from the player.
    ...{ errorPenaltyExpireMs: PENALTY_MS, bufferController: undefined },
    interstitialsController: undefined,
    loader: Server as unknown as HlsConfig["loader"],
    ...config,
  });
  seen = [];
  player.on(Hls.Events.LEVEL_LOADED, (_event, { level }) => seen.push(`loaded ${level}`));
  player.on(Hls.Events.ERROR, (_event, { fatal, details }) => {
    if (fatal) seen.push(`fatal ${details}`);
  });
  const media = document.createElement("video");
  media.getBoundingClientRect = () => size as DOMRect;
  player.trigger(Hls.Events.MEDIA_ATTACHING, { media });
  player.loadSource("https://live.example/master.m3u8");
}

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom plays nothing; hls.js leaves out what the browser says it cannot play.
  vi.stubGlobal("MediaSource", { isTypeSupported: () => true });
  away = { names: [], how: "404" };
  size = { width: 320, height: 180 };
});
afterEach(() => {
  player.destroy();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("a small player keeps to the lowest quality while it is there", () => {
  play();
  vi.advanceTimersByTime(20_000);
  expect(new Set(seen)).toEqual(new Set(["loaded 0"]));
});

test("hls.js itself stops when the only quality that fits is away", () => {
  away.names = ["low"];
  play({});
  vi.advanceTimersByTime(60_000);
  expect(seen).toEqual(["fatal levelLoadError"]);
});

describe.each(["404", "silent"] as const)("a playlist that is away (%s)", (how) => {
  test("the next larger quality plays, without a fatal error", () => {
    away = { names: ["low"], how };
    play();
    // hls.js waits 20 seconds for a silent server, three times.
    vi.advanceTimersByTime(90_000);
    expect(new Set(seen)).toEqual(new Set(["loaded 1"]));
  });

  test("the one after it, when that one is away too", () => {
    away = { names: ["low", "mid"], how };
    play();
    vi.advanceTimersByTime(90_000);
    expect(new Set(seen)).toEqual(new Set(["loaded 2"]));
  });
});

test.each([
  ["404", 5000],
  // hls.js waits 10 seconds for a silent server, five times.
  ["silent", 55_000],
] as const)(
  "pictures that are away while their playlist is there (%s): the next larger quality plays",
  async (how, wait) => {
    // Measured once and when the size changes, as in a browser: no later measurement helps out.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly tell: (entries: { contentRect: typeof size }[]) => void) {}
        observe() {
          this.tell([{ contentRect: size }]);
        }
        disconnect() {}
      },
    );
    away = { names: ["low-"], how };
    // The first piece is asked for without a picture that is attached, which jsdom has not.
    play({ capLevelController: loadableCap(Hls), startFragPrefetch: true });
    await vi.advanceTimersByTimeAsync(wait);
    expect(player.autoLevelCapping).toBe(1);
    expect(seen.at(-1)).toBe("loaded 1");
    expect(seen.filter((event) => event.startsWith("fatal"))).toEqual([]);
  },
);

test("sound that is away changes nothing about the picture's quality: all have the same", () => {
  play();
  vi.advanceTimersByTime(1000);
  player.trigger(Hls.Events.ERROR, {
    type: Hls.ErrorTypes.NETWORK_ERROR,
    details: Hls.ErrorDetails.FRAG_LOAD_ERROR,
    fatal: false,
    error: new Error("404"),
    response: { code: 404, text: "", url: "" },
    frag: { type: "audio", level: 0 },
  } as unknown as ErrorData);
  expect(player.autoLevelCapping).toBe(0);
});

test("with nothing to play the error is fatal", () => {
  away.names = ["low", "mid", "high"];
  play();
  vi.advanceTimersByTime(60_000);
  expect(seen).toEqual(["fatal levelLoadError"]);
});

test("a measurement of the size does not bring back the quality that failed, the end of its penalty does", () => {
  away.names = ["low"];
  play();
  // jsdom has no ResizeObserver: the size is measured every second.
  vi.advanceTimersByTime(15_000);
  expect(player.autoLevelCapping).toBe(1);
  away.names = [];
  vi.advanceTimersByTime(PENALTY_MS + 5000);
  expect(player.autoLevelCapping).toBe(0);
});

test("a later error of the quality that failed puts its return off, and does not end it", () => {
  away.names = ["low"];
  play();
  vi.advanceTimersByTime(15_000);
  const [low] = player.levels;
  // A part of it that was still on its way fails as well.
  if (low) low.loadErrorTime = performance.now();
  away.names = [];
  vi.advanceTimersByTime(PENALTY_MS - 1000);
  expect(player.autoLevelCapping).toBe(1);
  vi.advanceTimersByTime(2000);
  expect(player.autoLevelCapping).toBe(0);
});

test("a player that is not on screen measures nothing until it is again", () => {
  away.names = ["low"];
  play();
  vi.advanceTimersByTime(15_000);
  away.names = [];
  size = { width: 0, height: 0 };
  vi.advanceTimersByTime(PENALTY_MS);
  expect(player.autoLevelCapping).toBe(1);
  // hls.js's own measurement every second, and nothing beside it that runs in circles.
  expect(vi.getTimerCount()).toBeLessThan(10);
  size = { width: 320, height: 180 };
  vi.advanceTimersByTime(2000);
  expect(player.autoLevelCapping).toBe(0);
});
