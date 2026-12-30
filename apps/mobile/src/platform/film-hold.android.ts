import { requireOptionalNativeModule } from "expo";
import type { VideoPlayer } from "expo-video";

/** `modules/tokuly-film-title`; a build from before it says nothing there. */
const native = requireOptionalNativeModule<{
  hold?(player: VideoPlayer, reason: string | null): Promise<void>;
}>("TokulyFilmTitle");

/** `film-hold.ts` says what this is for. */
export function holdFilm(player: VideoPlayer, reason: string | null): void {
  void native?.hold?.(player, reason);
}
