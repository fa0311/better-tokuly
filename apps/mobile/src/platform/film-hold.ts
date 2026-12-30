import type { VideoPlayer } from "expo-video";

/**
 * Says in a film's full screen why it is not this person's to drive, in the place of its title, and takes the
 * controls away that would do nothing; `null` gives them back. Android only (`film-hold.android.ts`).
 */
export const holdFilm = (_player: VideoPlayer, _reason: string | null): void => {};
