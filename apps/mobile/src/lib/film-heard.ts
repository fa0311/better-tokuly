import { useEventListener } from "expo";
import { NavigationRouteContext } from "expo-router/react-navigation";
import type { VideoPlayer } from "expo-video";
import { useContext, useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useScreenInFront } from "./screen-in-front";

/**
 * One film is heard at a time: the one whose page was in front last. A page without one (a profile, a talk)
 * silences nothing, so a film plays on under it. The pages of the app stay under each other, each with its
 * player, and the phone mixes what players of one app play.
 */
let holder: string | undefined;
/** The pages that have a film now, and how many each draws. */
const films = new Map<string, number>();
const listeners = new Set<() => void>();

function take(page: string): void {
  if (holder === page) return;
  holder = page;
  for (const tell of [...listeners]) tell();
}
const listen = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/**
 * For whatever draws a page's film: whether it is the one to be heard. It is from when its page is in front
 * until another film's is, and at once when there is no other. `has`: there is a film, and it has a sound.
 */
export function useFilmHeard(has = true): boolean {
  const alone = useId();
  const page = useContext(NavigationRouteContext)?.key ?? alone;
  const inFront = useScreenInFront();
  useLayoutEffect(() => {
    if (!has) return;
    films.set(page, (films.get(page) ?? 0) + 1);
    return () => {
      const left = (films.get(page) ?? 1) - 1;
      if (left > 0) films.set(page, left);
      else films.delete(page);
    };
  }, [page, has]);
  useLayoutEffect(() => {
    if (!has) return;
    if (inFront || holder === undefined || !films.has(holder)) take(page);
  }, [page, inFront, has]);
  return useSyncExternalStore(listen, () => holder === page);
}

/**
 * A film that others are at too (a watch party, a stream on air) goes on without a sound while it is not the
 * one heard: it is in step when it is again, and nobody else is told of anything. `muted`: the person wants it so.
 */
export function useSharedFilm(player: VideoPlayer, muted = false): boolean {
  const heard = useFilmHeard(!muted) && !muted;
  useEffect(() => {
    player.muted = !heard;
  }, [player, heard]);
  return heard;
}

/** A film of the person's own waits where it was while another is heard, and goes on from there if it was playing. */
export function useOwnFilm(player: VideoPlayer, has: boolean): void {
  const heard = useFilmHeard(has);
  const waits = useRef(false);
  const hold = () => {
    waits.current = true;
    player.pause();
  };
  useEffect(() => {
    player.muted = !heard;
    if (!heard) {
      if (player.playing) hold();
    } else if (waits.current) {
      waits.current = false;
      player.play();
    }
  }, [player, heard]);
  // It had still been loading, or was given another file meanwhile.
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (isPlaying && !heard) hold();
  });
}
