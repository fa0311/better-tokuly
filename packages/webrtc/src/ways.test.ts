import { describe, expect, it } from "vitest";
import {
  CONNECTS_WITHIN_MS,
  hlsHeldBackMs,
  nextWays,
  openWays,
  PICTURE_WITHIN_MS,
  shownWay,
  type WayEvent,
  webrtcMayShow,
} from "./ways";

/** What is on the stage after each event, and which ways are open at the end. */
function play(webrtc: boolean, ...events: WayEvent[]) {
  let ways = openWays(webrtc);
  const shown = events.map((event) => {
    ways = nextWays(ways, event);
    return shownWay(ways);
  });
  return {
    shown,
    open: (["webrtc", "hls"] as const).filter((way) => ways[way] !== "off"),
  };
}

describe("the ways of a stream", () => {
  it("leaves HLS alone where WebRTC has a picture in time", () => {
    expect(play(true, "webrtc-connected", "webrtc-picture", "held-back")).toEqual({
      shown: [null, "webrtc", "webrtc"],
      open: ["webrtc"],
    });
  });

  it("holds HLS back for a connection, and once that is up for its picture", () => {
    const opening = openWays(true);
    expect(hlsHeldBackMs(opening)).toBe(CONNECTS_WITHIN_MS);
    const connected = nextWays(opening, "webrtc-connected");
    expect(hlsHeldBackMs(connected)).toBe(PICTURE_WITHIN_MS);
    expect(nextWays(connected, "held-back")).toMatchObject({
      webrtc: "connected",
      hls: "opening",
    });
    expect(hlsHeldBackMs(nextWays(connected, "webrtc-picture"))).toBeNull();
    expect(hlsHeldBackMs(nextWays(opening, "held-back"))).toBeNull();
    expect(hlsHeldBackMs(openWays(false))).toBeNull();
  });

  it("goes on with HLS that has started when the connection comes up after all", () => {
    expect(
      play(true, "held-back", "webrtc-connected", "hls-picture", "webrtc-picture").shown,
    ).toEqual([null, null, "hls", "webrtc"]);
  });

  it("shows the picture of HLS while WebRTC has none, and WebRTC's from its first on", () => {
    expect(play(true, "held-back", "hls-picture", "webrtc-picture")).toEqual({
      shown: [null, "hls", "webrtc"],
      open: ["webrtc"],
    });
  });

  it("does not go back to HLS when its picture comes second", () => {
    expect(play(true, "held-back", "webrtc-picture", "hls-picture").shown.at(-1)).toBe("webrtc");
  });

  it("keeps the picture of HLS when WebRTC is given up", () => {
    expect(play(true, "held-back", "hls-picture", "webrtc-over")).toEqual({
      shown: [null, "hls", "hls"],
      open: ["hls"],
    });
  });

  it("opens HLS at once when WebRTC finds no way, or does not keep up later", () => {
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
    expect(play(true, "held-back", "hls-picture", "hls-lost", "webrtc-picture").shown).toEqual([
      null,
      "hls",
      null,
      "webrtc",
    ]);
  });

  it("shows no picture without the sound the stream has: HLS stays, and WebRTC is let go", () => {
    expect(play(true, "webrtc-mute", "webrtc-connected", "webrtc-picture")).toEqual({
      shown: [null, null, null],
      open: ["webrtc", "hls"],
    });
    expect(
      play(
        true,
        "webrtc-mute",
        "webrtc-connected",
        "hls-with-sound",
        "webrtc-picture",
        "hls-picture",
      ),
    ).toEqual({ shown: [null, null, null, null, "hls"], open: ["hls"] });
  });

  it("takes WebRTC for a stream that has no sound at all", () => {
    const silent = play(true, "webrtc-mute", "hls-without-sound", "webrtc-picture");
    expect(silent).toEqual({ shown: [null, null, "webrtc"], open: ["webrtc"] });
    // HLS, opened to be asked, is held back again, and once it is started for its picture it stays.
    const asked = play(true, "webrtc-mute", "hls-without-sound");
    expect(asked.open).toEqual(["webrtc"]);
    const late = ["held-back", "hls-without-sound", "hls-picture"] as const;
    expect(play(true, "webrtc-mute", "hls-without-sound", ...late).shown.at(-1)).toBe("hls");
  });

  it("lets go of WebRTC, asked for later, at once when what plays is known to have the sound", () => {
    expect(play(false, "hls-with-sound", "hls-picture", "webrtc-wanted", "webrtc-mute")).toEqual({
      shown: [null, "hls", "hls", "hls"],
      open: ["hls"],
    });
  });

  it("asks nothing of HLS where WebRTC has the sound", () => {
    expect(webrtcMayShow(openWays(true))).toBe(true);
    expect(
      play(true, "held-back", "hls-with-sound", "hls-picture", "webrtc-picture").shown.at(-1),
    ).toBe("webrtc");
  });
});
