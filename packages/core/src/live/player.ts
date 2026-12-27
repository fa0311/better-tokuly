/**
 * The address a player opens a stream at. `secret` is the player's own: random, made once for as long as
 * the player is there, and the same each time it opens the stream again. The server then knows that the
 * session before is over, and somebody not signed in stays one viewer. It is not to be shown or passed on.
 */
export function asPlayer(url: string, secret: string): string {
  return url && withQuery(url, `player=${encodeURIComponent(secret)}`);
}

/** The recording of a stream on air (`Playback.dvr_url`), as HLS: `seconds` of it from `fromMs` (epoch milliseconds) on. */
export function recordingUrl(dvrUrl: string, fromMs: number, seconds: number): string {
  const from = encodeURIComponent(new Date(fromMs).toISOString());
  return withQuery(dvrUrl, `start=${from}&duration=${seconds}`);
}

const withQuery = (url: string, query: string) => `${url}${url.includes("?") ? "&" : "?"}${query}`;
