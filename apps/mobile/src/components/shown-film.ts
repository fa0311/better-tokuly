import { useEvent, useEventListener } from "expo";
import { useVideoPlayer, type VideoPlayer } from "expo-video";
import { useEffect, useRef, useState } from "react";
import { useShowing } from "#/components/viewer-failed";
import { useOwnFilm } from "#/lib/film-heard";

/**
 * `useShowing` for a film: the player it plays in, a new one for each `source`. One that does not come, or breaks off,
 * has `failed`, and another try goes on from where it was. It is the one film heard while it is over the others.
 */
export function useShownFilm(
  /** Nothing while no film is up. */
  source: string | undefined,
  {
    setup,
    plays = true,
    has = Boolean(source),
    muted = false,
    onReady,
    onFailed: onLost,
  }: {
    setup?(player: VideoPlayer): void;
    /** It starts by itself; otherwise whoever draws it starts it. */
    plays?: boolean;
    /** There is a film to be heard; where several are shown one after the other by themselves, in any of them. */
    has?: boolean;
    /** The person wants it without a sound. */
    muted?: boolean;
    /** It has loaded, for the first time or at another try. */
    onReady?(): void;
    onFailed?(): void;
  } = {},
) {
  const { onShown, onFailed, anew, ...film } = useShowing();
  const seen = useRef(0);
  const [of, setOf] = useState(source);
  if (of !== source) {
    setOf(source);
    anew();
  }
  const player = useVideoPlayer(source ?? null, (created) => {
    setup?.(created);
    if (source && plays) created.play();
  });
  useOwnFilm(player, has, muted);
  useEffect(() => {
    seen.current = 0;
  }, [player]);
  const { status } = useEvent(player, "statusChange", { status: player.status });
  const lost = () => {
    onFailed();
    onLost?.();
  };
  useEventListener(player, "statusChange", ({ status: now }) => {
    if (now === "error") {
      seen.current = player.currentTime || seen.current;
      lost();
    } else if (now === "readyToPlay") {
      if (film.trying && seen.current > 0) player.currentTime = seen.current;
      onShown();
      onReady?.();
    }
  });
  useEffect(() => {
    if (film.tries === 0 || !source) return;
    let over = false;
    void player.replaceAsync(source).then(
      () => !over && plays && player.play(),
      () => !over && lost(),
    );
    return () => {
      over = true;
    };
  }, [film.tries]);
  return { ...film, player, status };
}
