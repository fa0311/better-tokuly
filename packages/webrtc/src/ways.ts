/**
 * The two ways a stream on air reaches a player, and which one is on the stage. WebRTC has next to no
 * delay and does not get through every network; HLS always does. Whether WebRTC gets through is known
 * only after seconds, so HLS is not kept waiting for that: it starts beside it after a head start, as an
 * address of the other family does in RFC 8305. The first picture is shown, whichever way it came. That
 * of WebRTC takes its place when it comes, and HLS ends with it.
 */

/** `opening` has no picture yet, `ready` has one. */
export type WayStage = "off" | "opening" | "ready";

export interface Ways {
  webrtc: WayStage;
  hls: WayStage;
}

export type WayEvent =
  /** The stream is opened anew, the same ways as before. */
  | "open"
  /** WebRTC had `WEBRTC_HEAD_START_MS` for itself. */
  | "head-start-over"
  | "webrtc-picture"
  | "hls-picture"
  /** The picture of HLS broke: it is opened again. */
  | "hls-lost"
  /** Next to no delay is asked for. What plays goes on until it is there. */
  | "webrtc-wanted"
  /** WebRTC finds no way, does not keep up or is not wanted. */
  | "webrtc-over";

/**
 * How long WebRTC is on its own: what a connection that succeeds needs to come up. Nine of ten were up
 * after 0.49 s, the slowest after 0.62 s (20 tries of a browser beside its media server). Its picture
 * then waits for the publisher's next key frame, up to seconds, which HLS need not.
 */
export const WEBRTC_HEAD_START_MS = 500;

export const openWays = (webrtc: boolean): Ways =>
  webrtc ? { webrtc: "opening", hls: "off" } : { webrtc: "off", hls: "opening" };

/** The way whose picture is on the stage; `null` while there is none. */
export function shownWay({ webrtc, hls }: Ways): keyof Ways | null {
  if (webrtc === "ready") return "webrtc";
  return hls === "ready" ? "hls" : null;
}

export function nextWays(ways: Ways, event: WayEvent): Ways {
  const { webrtc, hls } = ways;
  switch (event) {
    case "open":
      return openWays(webrtc !== "off");
    case "head-start-over":
      return webrtc === "opening" && hls === "off" ? { webrtc, hls: "opening" } : ways;
    case "webrtc-picture":
      return webrtc === "opening" ? { webrtc: "ready", hls: "off" } : ways;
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
