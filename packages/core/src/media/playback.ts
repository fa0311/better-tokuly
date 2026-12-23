/**
 * Which quality a video starts in, the same rule in every app: what the screen can show and
 * what the connection loads faster than it plays. The players adapt from there on their own.
 */

/** What is known about the connection when a video opens; every part may be missing. */
export interface Connection {
  /** Over the mobile network. */
  cellular?: boolean;
  /** The person asked for less data. */
  saving?: boolean;
  /** What the platform estimates, in megabits a second. */
  downlinkMbps?: number;
  /** What earlier videos measured, in bits a second. */
  measuredBps?: number;
}

/** Browsers never report more than this: from here on `downlinkMbps` says nothing. */
const DOWNLINK_CEILING_MBPS = 10;
/** Part of a measured throughput a start may count on: connections vary. */
const SAFE_SHARE = 0.8;
/** Assumed where nothing is known: enough for most 1080p videos at home, 720p on the move. */
const UNKNOWN_BPS = 6_000_000;
const UNKNOWN_CELLULAR_BPS = 3_500_000;
const SAVING_BPS = 1_000_000;

/** Bits a second to choose the first segment by. */
export function startBandwidth(connection: Connection): number {
  const { cellular, saving, downlinkMbps, measuredBps } = connection;
  const measured = measuredBps && measuredBps > 0 ? measuredBps * SAFE_SHARE : undefined;
  const reported =
    downlinkMbps && downlinkMbps > 0 && downlinkMbps < DOWNLINK_CEILING_MBPS
      ? downlinkMbps * 1_000_000 * SAFE_SHARE
      : undefined;
  // What videos measured wins: a browser that has loaded little reports 1 or 2 Mbit/s on a fast
  // line. On the move the measurement may be of the network at home, so there the lower counts.
  const estimate =
    measured && reported && cellular
      ? Math.min(measured, reported)
      : (measured ?? reported ?? (cellular ? UNKNOWN_CELLULAR_BPS : UNKNOWN_BPS));
  return Math.round(saving ? Math.min(estimate, SAVING_BPS) : estimate);
}

export interface PixelSize {
  width: number;
  height: number;
}

/** Short sides of the renditions the server makes. */
const RUNGS = [240, 360, 480, 720, 1080, 1440, 2160];
/** Above this a phone's mobile data buys nothing anyone sees. */
const CELLULAR_RUNG = 1080;
const SAVING_RUNG = 480;

/**
 * The largest rendition of a `video` worth loading for a `box` of device pixels it is fitted
 * into: the first that covers it. For players that take a largest size and measure the
 * connection themselves (the app's). `undefined` when a size is not known: no limit then.
 */
export function largestRendition(
  video: PixelSize,
  box: PixelSize,
  connection: Connection,
): PixelSize | undefined {
  const short = Math.min(video.width, video.height);
  if (!(short > 0 && box.width > 0 && box.height > 0)) return undefined;
  const shown = short * Math.min(box.width / video.width, box.height / video.height);
  const covering = RUNGS.find((rung) => rung >= shown) ?? RUNGS[RUNGS.length - 1]!;
  const allowed = connection.saving
    ? SAVING_RUNG
    : connection.cellular
      ? CELLULAR_RUNG
      : Number.POSITIVE_INFINITY;
  // A little more than the exact size: renditions are rounded to even sides.
  const scale = Math.min(covering, allowed) / short;
  return { width: Math.ceil(video.width * scale) + 2, height: Math.ceil(video.height * scale) + 2 };
}
