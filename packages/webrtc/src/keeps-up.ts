/** What a WebRTC session had received at one moment. */
export interface Received {
  framesDecoded: number;
}

/** Looks at the session kept, one a second. */
export const WATCHED_SECONDS = 12;
/** So many of them without a new picture are too many. */
const STILL_SECONDS = 5;

/**
 * Whether WebRTC still brings the picture. It has the stream's own quality
 * only: on a connection too slow for it the picture stands still again and
 * again, while the connection counts as open.
 */
export function keepsUp(looks: readonly Received[]): boolean {
  let still = 0;
  for (let i = 1; i < looks.length; i++)
    if (looks[i]?.framesDecoded === looks[i - 1]?.framesDecoded) still += 1;
  return still < STILL_SECONDS;
}

/** What the picture of a session has received; `undefined` before it has one. */
export function receivedOf(stats: RTCStatsReport): Received | undefined {
  let received: Received | undefined;
  stats.forEach((entry: { type: string; kind?: string; framesDecoded?: number }) => {
    if (entry.type === "inbound-rtp" && entry.kind === "video")
      received = { framesDecoded: entry.framesDecoded ?? 0 };
  });
  return received;
}
