/**
 * The server takes the phone's last position as it creates the post. One that
 * waited longer than this for the network or its file was posted from
 * somewhere else, and says nothing rather than where its author has gone since.
 */
const PLACE_KEEPS_MS = 10 * 60_000;

/** What to send as `on_map` for something its author chose to post at `askedAt`. */
export function stillThere(onMap: boolean | undefined, askedAt: number): boolean {
  return onMap === true && Date.now() - askedAt < PLACE_KEEPS_MS;
}
