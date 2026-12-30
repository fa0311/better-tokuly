import { type RefObject, useEffect, useEffectEvent, useRef } from "react";
import { useShowing } from "#/components/viewer-failed";
import { attachVideo, type VideoSource } from "#/lib/hls";

/**
 * `useShowing` for a film: attaches it to its `<video>` (`attachVideo`), which takes `heard`. One that does not come,
 * or breaks off, has `failed`, and another try goes on from where it was seen.
 */
export function useShownFilm(
  element: RefObject<HTMLVideoElement | null>,
  /** Nothing while it is not to be fetched yet. */
  source: VideoSource | undefined,
) {
  const { onShown, onFailed, ...film } = useShowing();
  const seen = useRef(0);
  const failed = useEffectEvent(onFailed);
  useEffect(() => {
    if (element.current && source)
      return attachVideo(element.current, source, { onFail: () => failed() });
  }, [element, source, film.tries]);
  return {
    ...film,
    heard: {
      onLoadedData: ({ currentTarget }: { currentTarget: HTMLVideoElement }) => {
        if (film.trying && seen.current > 0) currentTarget.currentTime = seen.current;
        onShown();
      },
      onTimeUpdate: ({ currentTarget }: { currentTarget: HTMLVideoElement }) => {
        if (!film.failed) seen.current = currentTarget.currentTime;
      },
    },
  };
}
