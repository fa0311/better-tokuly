import { describe, expect, it } from "vitest";
import { nextWays, openWays, shownWay, type WayEvent } from "./ways";

/** What is on the stage after each event, and which ways are open at the end. */
function play(webrtc: boolean, ...events: WayEvent[]) {
  let ways = openWays(webrtc);
  const shown = events.map((event) => {
    ways = nextWays(ways, event);
    return shownWay(ways);
  });
  return {
    shown,
    open: Object.entries(ways).flatMap(([way, stage]) => (stage === "off" ? [] : way)),
  };
}

describe("the ways of a stream", () => {
  it("leaves HLS alone where WebRTC has a picture in its head start", () => {
    expect(play(true, "webrtc-picture", "head-start-over")).toEqual({
      shown: ["webrtc", "webrtc"],
      open: ["webrtc"],
    });
  });

  it("shows the picture of HLS while WebRTC has none, and WebRTC's from its first on", () => {
    expect(play(true, "head-start-over", "hls-picture", "webrtc-picture")).toEqual({
      shown: [null, "hls", "webrtc"],
      open: ["webrtc"],
    });
  });

  it("does not go back to HLS when its picture comes second", () => {
    expect(play(true, "head-start-over", "webrtc-picture", "hls-picture").shown.at(-1)).toBe(
      "webrtc",
    );
  });

  it("keeps the picture of HLS when WebRTC is given up", () => {
    expect(play(true, "head-start-over", "hls-picture", "webrtc-over")).toEqual({
      shown: [null, "hls", "hls"],
      open: ["hls"],
    });
  });

  it("opens HLS at once when WebRTC finds no way in its head start, or does not keep up later", () => {
    expect(play(true, "webrtc-over").open).toEqual(["hls"]);
    expect(play(true, "webrtc-picture", "webrtc-over").open).toEqual(["hls"]);
  });

  it("keeps the picture of HLS until WebRTC, asked for later, has one", () => {
    expect(play(false, "hls-picture", "webrtc-wanted", "webrtc-picture").shown).toEqual([
      "hls",
      "hls",
      "webrtc",
    ]);
  });

  it("opens again what was asked for, with no picture of before", () => {
    expect(play(true, "webrtc-picture", "open")).toEqual({
      shown: ["webrtc", null],
      open: ["webrtc"],
    });
    expect(play(false, "hls-picture", "open").open).toEqual(["hls"]);
  });

  it("goes on with WebRTC when HLS breaks beside it", () => {
    expect(
      play(true, "head-start-over", "hls-picture", "hls-lost", "webrtc-picture").shown,
    ).toEqual([null, "hls", null, "webrtc"]);
  });
});
