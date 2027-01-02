import { useEventListener } from "expo";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import type { VideoPlayer } from "expo-video";
import { useContext, useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";

/**
 * One film is heard at a time: the one whose page was in front last. A page without one (a profile, a talk)
 * silences nothing, so a film plays on under it. The pages of the app stay under each other, each with its
 * player, and the phone mixes what players of one app play.
 *
 * The films there are, by when their pages were in front; the last is heard. Of one page, the one that came
 * last is: it lies over the others, and once it is gone the one under it is heard again.
 */
let films: readonly { film: string; page: string }[] = [];
const listeners = new Set<() => void>();

function order(next: typeof films): void {
  films = next;
  for (const tell of [...listeners]) tell();
}
const listen = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const heardFilm = () => films.at(-1)?.film;

/**
 * For whatever draws a film: whether it is the one to be heard. `has`: there is a film, and it has a sound.
 * One that comes while its page lies under others takes the sound from none of them.
 */
export function useFilmHeard(has = true): boolean {
  const film = useId();
  const page = useContext(NavigationRouteContext)?.key ?? film;
  const navigation = useContext(NavigationContext);
  // Before anything is drawn, and by the navigator's own word: what a render knows of it is from before.
  useLayoutEffect(() => {
    if (!has) return;
    const ofPage = (each: { page: string }) => each.page === page;
    const toFront = () =>
      order([...films.filter((each) => !ofPage(each)), ...films.filter(ofPage)]);
    const at = [...films];
    at.splice(films.findLastIndex(ofPage) + 1, 0, { film, page });
    order(at);
    if (!navigation || navigation.isFocused()) toFront();
    const off = navigation?.addListener("focus", toFront);
    return () => {
      off?.();
      order(films.filter((each) => each.film !== film));
    };
  }, [film, page, navigation, has]);
  return useSyncExternalStore(listen, heardFilm) === film;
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

/**
 * A film of the person's own waits where it was while another is heard, and goes on from there if it was playing.
 * `muted`: the person wants it so.
 */
export function useOwnFilm(player: VideoPlayer, has: boolean, muted = false): void {
  const heard = useFilmHeard(has && !muted);
  const goesOn = heard || muted;
  const waits = useRef(false);
  const hold = () => {
    waits.current = true;
    player.pause();
  };
  useEffect(() => {
    player.muted = !heard;
    if (!goesOn) {
      if (player.playing) hold();
    } else if (waits.current) {
      waits.current = false;
      player.play();
    }
  }, [player, heard, goesOn]);
  // It had still been loading, or was given another file meanwhile.
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (isPlaying && !goesOn) hold();
  });
}
