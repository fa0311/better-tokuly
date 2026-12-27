/**
 * The address a player opens a stream at. `secret` is the player's own: random, made once for as long as
 * the player is there, and the same each time it opens the stream again. The server then knows that the
 * session before is over, and somebody not signed in stays one viewer. It is not to be shown or passed on.
 */
export function asPlayer(url: string, secret: string): string {
  return url && `${url}${url.includes("?") ? "&" : "?"}player=${encodeURIComponent(secret)}`;
}
