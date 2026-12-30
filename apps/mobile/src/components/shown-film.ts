import { useEvent, useEventListener } from "expo";
import { useVideoPlayer, type VideoPlayer } from "expo-video";
import { useEffect, useRef } from "react";
import { useShowing } from "#/components/viewer-failed";

/**
 * `useShowing` for a film: the player it plays in, which starts by itself. One that does not come, or breaks off, has
 * `failed`, and another try goes on from where it was.
 */
export function useShownFilm(
  source: string,
  {
    setup,
    onReady,
  }: {
    setup?(player: VideoPlayer): void;
    /** It has loaded and starts. */
    onReady?(): void;
  } = {},
) {
  const { onShown, onFailed, ...film } = useShowing();
  const seen = useRef(0);
  const player = useVideoPlayer(source, (created) => {
    setup?.(created);
    created.play();
  });
  const { status } = useEvent(player, "statusChange", { status: player.status });
  useEventListener(player, "statusChange", ({ status: now }) => {
    if (now === "error") {
      seen.current = player.currentTime || seen.current;
      onFailed();
    } else if (now === "readyToPlay") {
      if (film.trying && seen.current > 0) player.currentTime = seen.current;
      onShown();
      onReady?.();
    }
  });
  useEffect(() => {
    if (film.tries === 0) return;
    void player.replaceAsync(source).then(() => player.play(), onFailed);
  }, [film.tries]);
  return { ...film, player, status };
}
