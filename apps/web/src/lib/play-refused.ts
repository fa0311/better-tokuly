/**
 * Whether a `play()` failed because the browser does not let the page start by itself. It also fails when it is
 * cut short, by a pause or by a new source: that says nothing about the sound, and whoever did it goes on from there.
 */
export function playRefused(error: unknown): boolean {
  return error instanceof DOMException && error.name === "NotAllowedError";
}
