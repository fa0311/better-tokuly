/**
 * The two ways a stream on air reaches a player, and which one is on the stage. WebRTC has next to no
 * delay and does not get through every network; HLS always does. That WebRTC does not get through is known
 * for certain only after seconds, so HLS is not kept waiting for that: it starts beside it when the
 * connection is not up in time, as an address of the other family does in RFC 8305, or when it is up and
 * brings no picture. The first picture is shown, whichever way it came. That of WebRTC takes its place
 * when it comes, and HLS ends with it.
 */

/** `opening` has no picture yet, `ready` has one; WebRTC is `connected` between the two. */
export type WayStage = "off" | "opening" | "ready";

export interface Ways {
  webrtc: WayStage | "connected";
  hls: WayStage;
}

export type WayEvent =
  /** The stream is opened anew, the same ways as before. */
  | "open"
  /** `hlsHeldBackMs` have passed. */
  | "held-back"
  | "webrtc-connected"
  | "webrtc-picture"
  | "hls-picture"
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

export const openWays = (webrtc: boolean): Ways =>
  webrtc ? { webrtc: "opening", hls: "off" } : { webrtc: "off", hls: "opening" };

/** The way whose picture is on the stage; `null` while there is none. */
export function shownWay({ webrtc, hls }: Ways): keyof Ways | null {
  if (webrtc === "ready") return "webrtc";
  return hls === "ready" ? "hls" : null;
}

/** How long HLS is still held back, from when the ways came to be as they are; `null` when it is not. */
export function hlsHeldBackMs({ webrtc, hls }: Ways): number | null {
  if (hls !== "off") return null;
  if (webrtc === "opening") return CONNECTS_WITHIN_MS;
  return webrtc === "connected" ? PICTURE_WITHIN_MS : null;
}

export function nextWays(ways: Ways, event: WayEvent): Ways {
  const { webrtc, hls } = ways;
  switch (event) {
    case "open":
      return openWays(webrtc !== "off");
    case "held-back":
      return hlsHeldBackMs(ways) === null ? ways : { webrtc, hls: "opening" };
    case "webrtc-connected":
      return webrtc === "opening" ? { webrtc: "connected", hls } : ways;
    case "webrtc-picture":
      return webrtc === "off" ? ways : { webrtc: "ready", hls: "off" };
    case "hls-picture":
      return hls === "opening" ? { webrtc, hls: "ready" } : ways;
    case "hls-lost":
      return hls === "ready" ? { webrtc, hls: "opening" } : ways;
    case "webrtc-wanted":
      return webrtc === "off" ? { webrtc: "opening", hls } : ways;
    case "webrtc-over":
      return webrtc === "off" ? ways : { webrtc: "off", hls: hls === "off" ? "opening" : hls };
  }
}
