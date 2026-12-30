/**
 * The two ways a stream on air reaches a player, and which one is on the stage. WebRTC has next to no
 * delay and does not get through every network; HLS always does. That WebRTC does not get through is known
 * for certain only after seconds, so HLS is not kept waiting for that: it starts beside it when the
 * connection is not up in time, as an address of the other family does in RFC 8305, or when it is up and
 * brings no picture. The first picture is shown, whichever way it came. That of WebRTC takes its place
 * when it comes, and HLS ends with it.
 *
 * No picture is shown without the sound its stream has. The media server sends Opus over both ways, and
 * AAC, which most encoders make, over HLS alone: its WebRTC answer then looks as that of a stream without
 * any sound. The playlist of HLS tells the two apart, so HLS starts at once and WebRTC waits for it.
 */

/** `opening` has no picture yet, `ready` has one; WebRTC is `connected` between the two. */
export type WayStage = "off" | "opening" | "ready";

export interface Ways {
  webrtc: WayStage | "connected";
  hls: WayStage;
  /** WebRTC's answer names no sound that is sure to be the stream's. */
  webrtcMute: boolean;
  /** Whether the playlist of HLS names a sound; `null` until it was read. */
  hlsSound: boolean | null;
}

export type WayEvent =
  /** The stream is opened anew, the same ways as before. */
  | "open"
  /** `hlsHeldBackMs` have passed. */
  | "held-back"
  | "webrtc-connected"
  | "webrtc-mute"
  | "webrtc-picture"
  | "hls-picture"
  | "hls-with-sound"
  | "hls-without-sound"
  /** The picture of HLS broke: it is opened again. */
  | "hls-lost"
  /** Next to no delay is asked for. What plays goes on until it is there. */
  | "webrtc-wanted"
  /** WebRTC finds no way, does not keep up or is not wanted. */
  | "webrtc-over";

/**
 * How long WebRTC has to connect before HLS starts beside it. Of 20 connections each that came up beside
 * their media server, the slowest took 0.62 s to a browser that publishes, and 1.11 s to an encoder on a
 * machine under load.
 */
export const CONNECTS_WITHIN_MS = 1200;

/**
 * How long a connection that is up has to bring its picture. It waits for the publisher's next key frame:
 * at most 1.98 s in the same 40 tries, with a key frame every two seconds. Some encoders send one every
 * eight.
 */
export const PICTURE_WITHIN_MS = 2500;

export const openWays = (webrtc: boolean): Ways => ({
  webrtc: webrtc ? "opening" : "off",
  hls: webrtc ? "off" : "opening",
  webrtcMute: false,
  hlsSound: null,
});

/** The way whose picture is on the stage; `null` while there is none. */
export function shownWay({ webrtc, hls }: Ways): keyof Pick<Ways, "webrtc" | "hls"> | null {
  if (webrtc === "ready") return "webrtc";
  return hls === "ready" ? "hls" : null;
}

/** Whether WebRTC's picture may be shown when it comes: not while a sound may be missing from it. */
export const webrtcMayShow = ({ webrtcMute, hlsSound }: Ways): boolean =>
  !webrtcMute || hlsSound === false;

/** How long HLS is still held back, from when the ways came to be as they are; `null` when it is not. */
export function hlsHeldBackMs({ webrtc, hls }: Ways): number | null {
  if (hls !== "off") return null;
  if (webrtc === "opening") return CONNECTS_WITHIN_MS;
  return webrtc === "connected" ? PICTURE_WITHIN_MS : null;
}

const withoutWebrtc = (ways: Ways): Ways => ({
  ...ways,
  webrtc: "off",
  webrtcMute: false,
  hls: ways.hls === "off" ? "opening" : ways.hls,
});

export function nextWays(ways: Ways, event: WayEvent): Ways {
  const { webrtc, hls } = ways;
  switch (event) {
    case "open":
      return openWays(webrtc !== "off");
    case "held-back":
      return hlsHeldBackMs(ways) === null ? ways : { ...ways, hls: "opening" };
    case "webrtc-connected":
      return webrtc === "opening" ? { ...ways, webrtc: "connected" } : ways;
    case "webrtc-mute":
      if (webrtc === "off") return ways;
      if (ways.hlsSound) return withoutWebrtc(ways);
      return { ...ways, webrtcMute: true, hls: hls === "off" ? "opening" : hls };
    case "webrtc-picture":
      if (webrtc === "off" || !webrtcMayShow(ways)) return ways;
      return { ...ways, webrtc: "ready", hls: "off" };
    case "hls-picture":
      return hls === "opening" ? { ...ways, hls: "ready" } : ways;
    case "hls-with-sound":
      return ways.webrtcMute
        ? withoutWebrtc({ ...ways, hlsSound: true })
        : { ...ways, hlsSound: true };
    case "hls-without-sound": {
      // It was opened to be asked: from here on it is held back as beside any other WebRTC.
      const asked = ways.webrtcMute && ways.hlsSound === null && hls === "opening";
      return { ...ways, hlsSound: false, hls: asked ? "off" : hls };
    }
    case "hls-lost":
      return hls === "ready" ? { ...ways, hls: "opening" } : ways;
    case "webrtc-wanted":
      return webrtc === "off" ? { ...ways, webrtc: "opening" } : ways;
    case "webrtc-over":
      return webrtc === "off" ? ways : withoutWebrtc(ways);
  }
}
